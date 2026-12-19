import { createHmac, timingSafeEqual, createHash } from 'node:crypto';

export const NEWSLETTER_FROM = 'Fase Viva <hablemos@faseviva.com>';
export const NEWSLETTER_SITE = 'https://faseviva.com';
export const NEWSLETTER_EMAIL = 'hablemos@faseviva.com';
export const NEWSLETTER_INSTAGRAM = 'https://instagram.com/faseviva.ok';
export const NEWSLETTER_YOUTUBE = 'https://youtube.com/@fasevivaok';

const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export function readEnv(name) {
  const meta = typeof import.meta !== 'undefined' ? import.meta.env : undefined;
  const fromMeta = meta && typeof meta[name] === 'string' ? meta[name] : '';
  const fromProcess = typeof process !== 'undefined' ? process.env?.[name] : '';
  return String(fromMeta || fromProcess || '').trim();
}

export function normalizeEmail(value) {
  return String(value || '')
    .trim()
    .toLowerCase();
}

export function isStrictEmail(value) {
  const email = normalizeEmail(value);
  if (!email || email.length > 320) return false;
  if (email.includes('..') || email.startsWith('.') || email.endsWith('.')) return false;
  return EMAIL_RE.test(email);
}

export function newsletterSecret() {
  const explicit = readEnv('NEWSLETTER_SECRET');
  if (explicit) return explicit;
  const apiKey = readEnv('RESEND_API_KEY');
  if (!apiKey) return '';
  return createHash('sha256').update(`faseviva-newsletter:${apiKey}`).digest('hex');
}

export function signUnsubscribeToken(email, secret = newsletterSecret()) {
  if (!secret) return '';
  return createHmac('sha256', secret).update(normalizeEmail(email)).digest('hex');
}

export function verifyUnsubscribeToken(email, token, secret = newsletterSecret()) {
  if (!secret || !token) return false;
  const expected = signUnsubscribeToken(email, secret);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(token), 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function publicSiteUrl(requestUrl) {
  const configured = readEnv('SITE_URL') || readEnv('SITE');
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // sigue con el origen del pedido o el dominio canónico
    }
  }
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      // usa el dominio canónico
    }
  }
  return NEWSLETTER_SITE;
}

export function unsubscribeUrl(email, origin = NEWSLETTER_SITE) {
  const token = signUnsubscribeToken(email);
  const url = new URL('/api/newsletter/unsubscribe/', origin);
  url.searchParams.set('email', normalizeEmail(email));
  url.searchParams.set('token', token);
  return url.toString();
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function wrapEmailHtml({ previewText, bodyHtml, unsubscribeHref, greetingName }) {
  const preview = escapeHtml(previewText || 'Newsletter de Fase Viva');
  const greeting = greetingName
    ? `Hola ${escapeHtml(greetingName)},`
    : 'Hola,';
  const bajaHref = unsubscribeHref
    ? unsubscribeHref.includes('{{{')
      ? unsubscribeHref
      : escapeHtml(unsubscribeHref)
    : '';
  const baja = bajaHref
    ? `<p style="margin:16px 0 0;font-size:13px;line-height:1.55;color:#5B6F69;">Si no querés recibir más estos correos, <a href="${bajaHref}" style="color:#1B423C;font-weight:600;">date de baja acá</a>.</p>`
    : `<p style="margin:16px 0 0;font-size:13px;line-height:1.55;color:#5B6F69;">Si no querés recibir más estos correos, usá el enlace de baja de este mensaje.</p>`;

  return `<!doctype html>
<html lang="es-AR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Fase Viva</title>
  </head>
  <body style="margin:0;padding:0;background:#F7F5EF;color:#17332F;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preview}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F5EF;">
      <tr>
        <td align="center" style="padding:28px 14px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E7E2D6;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="height:12px;background:#1B423C;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="height:4px;background:#C3A063;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:28px 28px 10px;font-family:Arial,Helvetica,sans-serif;">
                <p style="margin:0;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;font-weight:700;color:#1B423C;">Fase Viva</p>
                <p style="margin:6px 0 0;font-size:13px;color:#9A7A3E;letter-spacing:0.08em;text-transform:uppercase;font-weight:600;">Newsletter</p>
                <p style="margin:22px 0 0;font-size:17px;line-height:1.6;color:#2E4742;">${greeting}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:6px 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.75;color:#2E4742;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:22px 28px 28px;border-top:1px solid #E7E2D6;background:#FEFAF1;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#5B6F69;">
                <p style="margin:0;font-weight:600;color:#1B423C;">Fase Viva</p>
                <p style="margin:6px 0 0;">Electricidad, seguridad eléctrica, domótica y Home Assistant.</p>
                <p style="margin:12px 0 0;">
                  <a href="${NEWSLETTER_SITE}" style="color:#1B423C;font-weight:600;text-decoration:underline;text-decoration-color:#C3A063;">faseviva.com</a>
                  ·
                  <a href="${NEWSLETTER_INSTAGRAM}" style="color:#1B423C;">Instagram @faseviva.ok</a>
                  ·
                  <a href="${NEWSLETTER_YOUTUBE}" style="color:#1B423C;">YouTube @fasevivaok</a>
                </p>
                ${baja}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function welcomeEmail({ email, name, origin }) {
  const firstName = String(name || '').trim();
  const baja = unsubscribeUrl(email, origin);
  const bodyHtml = `
    <p style="margin:0 0 16px;">¡Te damos la bienvenida al newsletter de Fase Viva!</p>
    <p style="margin:0 0 16px;">Vas a recibir guías prácticas de electricidad, seguridad eléctrica, domótica y Home Assistant. Textos claros, sin humo y sin spam.</p>
    <p style="margin:0 0 22px;">Mientras tanto, podés leer el blog, seguirnos en Instagram <a href="${NEWSLETTER_INSTAGRAM}" style="color:#1B423C;font-weight:600;text-decoration:underline;text-decoration-color:#C3A063;">@faseviva.ok</a> y en YouTube <a href="${NEWSLETTER_YOUTUBE}" style="color:#1B423C;font-weight:600;text-decoration:underline;text-decoration-color:#C3A063;">@fasevivaok</a>.</p>
    <p style="margin:0 0 8px;">
      <a href="${NEWSLETTER_SITE}/blog/" style="display:inline-block;background:#1B423C;color:#FEFAF1;text-decoration:none;font-weight:600;font-size:15px;padding:12px 18px;border-radius:10px;">Leer el blog</a>
    </p>
    <p style="margin:18px 0 0;font-size:14px;color:#5B6F69;">Si en algún momento no querés seguir, te das de baja en un clic.</p>
  `;
  const html = wrapEmailHtml({
    previewText: '¡Te damos la bienvenida al newsletter de Fase Viva!',
    bodyHtml,
    unsubscribeHref: baja,
    greetingName: firstName,
  });
  const text = [
    firstName ? `Hola ${firstName},` : 'Hola,',
    '',
    '¡Te damos la bienvenida al newsletter de Fase Viva!',
    'Vas a recibir guías prácticas de electricidad, seguridad eléctrica, domótica y Home Assistant. Textos claros, sin humo y sin spam.',
    '',
    `Blog: ${NEWSLETTER_SITE}/blog/`,
    `Instagram: ${NEWSLETTER_INSTAGRAM} (@faseviva.ok)`,
    `YouTube: ${NEWSLETTER_YOUTUBE} (@fasevivaok)`,
    '',
    `Para darte de baja: ${baja}`,
  ].join('\n');

  return {
    from: NEWSLETTER_FROM,
    to: normalizeEmail(email),
    subject: '¡Te damos la bienvenida al newsletter de Fase Viva!',
    html,
    text,
    headers: {
      'List-Unsubscribe': `<${baja}>`,
    },
  };
}

export function missingConfigMessage() {
  const missing = [];
  if (!readEnv('RESEND_API_KEY')) missing.push('RESEND_API_KEY');
  if (!readEnv('RESEND_AUDIENCE_ID')) missing.push('RESEND_AUDIENCE_ID');
  if (!missing.length) return '';
  return `El newsletter todavía no está configurado. Falta ${missing.join(' y ')}.`;
}
