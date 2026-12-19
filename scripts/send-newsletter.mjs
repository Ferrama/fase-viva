#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { marked } from 'marked';
import { Resend } from 'resend';
import {
  NEWSLETTER_FROM,
  NEWSLETTER_SITE,
  isStrictEmail,
  normalizeEmail,
  publicSiteUrl,
  unsubscribeUrl,
  wrapEmailHtml,
} from '../src/lib/newsletter-shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const FREE_DAILY_LIMIT = 100;
const BATCH_SIZE = 50;
const BATCH_PAUSE_MS = 1200;

async function loadDotEnv() {
  return readFile(resolve(root, '.env'), 'utf8')
    .then((text) => {
      for (const line of text.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        if (process.env[key]) continue;
        process.env[key] = trimmed
          .slice(eq + 1)
          .trim()
          .replace(/^['"]|['"]$/g, '');
      }
    })
    .catch(() => {});
}

function parseArgs(argv) {
  const args = { file: '', dryRun: false, testEmail: '', send: false };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--file') args.file = argv[++i] || '';
    else if (token === '--dry-run') args.dryRun = true;
    else if (token === '--test-email') args.testEmail = argv[++i] || '';
    else if (token === '--send') args.send = true;
    else if (token === '--help' || token === '-h') args.help = true;
    else throw new Error(`No reconozco la opción ${token}`);
  }
  return args;
}

function usage() {
  return `Uso:
  npm run newsletter:send -- --file src/content/newsletter/edicion-01.md --dry-run
  npm run newsletter:send -- --file src/content/newsletter/edicion-01.md --test-email hablemos@faseviva.com
  npm run newsletter:send -- --file src/content/newsletter/edicion-01.md --send`;
}

function parseEdition(raw, file) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`Falta el frontmatter en ${file}`);
  const data = parseYaml(match[1]) || {};
  const subject = String(data.subject || '').trim();
  const previewText = String(data.previewText || '').trim();
  if (!subject) throw new Error(`Falta subject en ${file}`);
  return {
    subject,
    previewText,
    date: data.date ? String(data.date) : '',
    markdown: match[2].trim(),
  };
}

function markdownToHtml(markdown) {
  const html = marked.parse(markdown, { async: false });
  return String(html)
    .replaceAll('<h2>', '<h2 style="margin:28px 0 10px;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:22px;line-height:1.3;color:#1B423C;">')
    .replaceAll('<h3>', '<h3 style="margin:22px 0 8px;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:18px;line-height:1.35;color:#1B423C;">')
    .replaceAll('<p>', '<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.75;color:#2E4742;">')
    .replaceAll('<ul>', '<ul style="margin:0 0 16px;padding-left:1.2rem;font-family:Arial,Helvetica,sans-serif;color:#2E4742;">')
    .replaceAll('<ol>', '<ol style="margin:0 0 16px;padding-left:1.2rem;font-family:Arial,Helvetica,sans-serif;color:#2E4742;">')
    .replaceAll('<strong>', '<strong style="font-weight:700;color:#17332F;">')
    .replaceAll('<a ', '<a style="color:#1B423C;font-weight:600;text-decoration:underline;text-decoration-color:#C3A063;text-decoration-thickness:2px;" ')
    .replaceAll(
      '<blockquote>',
      '<blockquote style="margin:0 0 18px;padding:14px 16px;border-left:4px solid #C3A063;background:#FEFAF1;border-radius:0 12px 12px 0;font-family:Arial,Helvetica,sans-serif;">',
    );
}

function editionHtml(edition, email) {
  const origin = publicSiteUrl() || NEWSLETTER_SITE;
  const baja = email ? unsubscribeUrl(email, origin) : `${origin}/newsletter/`;
  return wrapEmailHtml({
    previewText: edition.previewText || edition.subject,
    bodyHtml: markdownToHtml(edition.markdown),
    unsubscribeHref: email ? baja : undefined,
    greetingName: '',
  });
}

function editionText(edition, email) {
  const origin = publicSiteUrl() || NEWSLETTER_SITE;
  const baja = email ? unsubscribeUrl(email, origin) : `${origin}/newsletter/`;
  return `${edition.markdown}\n\n---\nFase Viva · ${NEWSLETTER_SITE}\nBaja: ${baja}\n`;
}

function requireSendConfig() {
  const missing = [];
  if (!process.env.RESEND_API_KEY) missing.push('RESEND_API_KEY');
  if (!process.env.RESEND_AUDIENCE_ID) missing.push('RESEND_AUDIENCE_ID');
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}.`);
  }
}

async function listActiveContacts(resend, audienceId) {
  const contacts = [];
  let after;
  for (;;) {
    const page = await resend.contacts.list({
      segmentId: audienceId,
      limit: 100,
      ...(after ? { after } : {}),
    });
    let data = page.data;
    if (page.error) {
      const legacy = await resend.contacts.list({
        audienceId,
        limit: 100,
        ...(after ? { after } : {}),
      });
      if (legacy.error) {
        throw new Error(legacy.error.message || page.error.message || 'No se pudieron listar los contactos.');
      }
      data = legacy.data;
    }
    const rows = data?.data || [];
    contacts.push(...rows);
    if (!data?.has_more || rows.length === 0) break;
    after = rows[rows.length - 1]?.id;
    if (!after) break;
  }
  return contacts.filter((contact) => contact?.email && !contact.unsubscribed);
}

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

async function sendBatch(resend, edition, emails) {
  const payload = emails.map((email) => ({
    from: NEWSLETTER_FROM,
    to: [email],
    subject: edition.subject,
    html: editionHtml(edition, email),
    text: editionText(edition, email),
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl(email, publicSiteUrl() || NEWSLETTER_SITE)}>`,
    },
  }));
  return resend.batch.send(payload);
}

async function tryBroadcast(resend, edition, audienceId) {
  const html = wrapEmailHtml({
    previewText: edition.previewText || edition.subject,
    bodyHtml: `${markdownToHtml(edition.markdown)}<p style="margin:16px 0 0;">Si preferís, también podés darte de baja desde el enlace de este correo.</p>`,
    unsubscribeHref: '{{{RESEND_UNSUBSCRIBE_URL}}}',
  });
  const created = await resend.broadcasts.create({
    segmentId: audienceId,
    from: NEWSLETTER_FROM,
    subject: edition.subject,
    html,
    text: editionText(edition, ''),
    previewText: edition.previewText || undefined,
    name: edition.subject,
    send: true,
  });
  if (!created.error) return created;
  return resend.broadcasts.create({
    audienceId,
    from: NEWSLETTER_FROM,
    subject: edition.subject,
    html,
    text: editionText(edition, ''),
    previewText: edition.previewText || undefined,
    name: edition.subject,
    send: true,
  });
}

async function main() {
  await loadDotEnv();
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.file) {
    console.log(usage());
    process.exit(args.help ? 0 : 1);
  }

  const modes = [args.dryRun, Boolean(args.testEmail), args.send].filter(Boolean).length;
  if (modes !== 1) {
    throw new Error('Elegí una sola acción: --dry-run, --test-email o --send.');
  }

  const file = resolve(root, args.file);
  const edition = parseEdition(await readFile(file, 'utf8'), args.file);

  if (args.dryRun) {
    if (!process.env.NEWSLETTER_SECRET && !process.env.RESEND_API_KEY) {
      process.env.NEWSLETTER_SECRET = 'vista-previa-local';
    }
    const previewPath = resolve(root, 'newsletter-preview.html');
    await mkdir(dirname(previewPath), { recursive: true });
    await writeFile(previewPath, editionHtml(edition, 'lector@ejemplo.com'), 'utf8');
    console.log(`Vista previa lista: ${previewPath}`);
    console.log(`Asunto: ${edition.subject}`);
    return;
  }

  requireSendConfig();
  const resend = new Resend(process.env.RESEND_API_KEY);

  if (args.testEmail) {
    const email = normalizeEmail(args.testEmail);
    if (!isStrictEmail(email)) throw new Error('El correo de prueba no es válido.');
    const sent = await resend.emails.send({
      from: NEWSLETTER_FROM,
      to: [email],
      subject: `[Prueba] ${edition.subject}`,
      html: editionHtml(edition, email),
      text: editionText(edition, email),
    });
    if (sent.error) throw new Error(sent.error.message || 'No se pudo enviar el correo de prueba.');
    console.log(`Correo de prueba enviado a ${email}.`);
    return;
  }

  const audienceId = process.env.RESEND_AUDIENCE_ID;
  const contacts = await listActiveContacts(resend, audienceId);
  console.log(`Contactos activos: ${contacts.length}`);
  if (!contacts.length) {
    console.log('No hay contactos activos para enviar.');
    return;
  }

  if (contacts.length > FREE_DAILY_LIMIT) {
    console.log(
      `Hay ${contacts.length} contactos. El plan gratuito limita el envío transaccional; se intenta primero un Broadcast de Resend.`,
    );
    const broadcast = await tryBroadcast(resend, edition, audienceId);
    if (!broadcast.error) {
      console.log(`Broadcast enviado. Id: ${broadcast.data?.id || 'sin id'}.`);
      console.log('Resumen: enviados por Broadcast, errores: 0.');
      return;
    }
    console.log(`El Broadcast no salió (${broadcast.error.message}). Sigo por lotes.`);
  }

  let sentCount = 0;
  let errorCount = 0;
  const emails = contacts.map((contact) => normalizeEmail(contact.email)).filter(isStrictEmail);

  for (let i = 0; i < emails.length; i += BATCH_SIZE) {
    const slice = emails.slice(i, i + BATCH_SIZE);
    const result = await sendBatch(resend, edition, slice);
    if (result.error) {
      const message = result.error.message || '';
      if (/daily_quota_exceeded|monthly_quota_exceeded|quota/i.test(message)) {
        errorCount += emails.length - sentCount;
        console.error(`Se alcanzó el límite del plan: ${message}`);
        break;
      }
      for (const email of slice) {
        const one = await resend.emails.send({
          from: NEWSLETTER_FROM,
          to: [email],
          subject: edition.subject,
          html: editionHtml(edition, email),
          text: editionText(edition, email),
        });
        if (one.error) {
          errorCount += 1;
          console.error(`Error con ${email}: ${one.error.message}`);
        } else {
          sentCount += 1;
        }
        await sleep(150);
      }
    } else {
      sentCount += slice.length;
    }
    if (i + BATCH_SIZE < emails.length) await sleep(BATCH_PAUSE_MS);
  }

  console.log(`Resumen: enviados ${sentCount}, errores ${errorCount}, activos ${emails.length}.`);
  if (errorCount) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
