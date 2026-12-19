import { Resend } from 'resend';
import {
  isStrictEmail,
  missingConfigMessage,
  normalizeEmail,
  publicSiteUrl,
  readEnv,
  verifyUnsubscribeToken,
  welcomeEmail,
} from './newsletter-shared.mjs';

export type SubscribeInput = {
  email?: unknown;
  name?: unknown;
  source?: unknown;
  website?: unknown;
};

export type SubscribeResult = {
  status: number;
  body: Record<string, unknown>;
};

function jsonError(status: number, message: string, extra: Record<string, unknown> = {}): SubscribeResult {
  return { status, body: { ok: false, error: message, ...extra } };
}

function resendClient() {
  return new Resend(readEnv('RESEND_API_KEY'));
}

function errorText(error: { message?: string; name?: string } | null | undefined) {
  return `${error?.name || ''} ${error?.message || ''}`.toLowerCase();
}

function isAlreadyExists(error: { message?: string; name?: string } | null | undefined) {
  const text = errorText(error);
  return text.includes('already') || text.includes('exist');
}

async function ensureSegment(resend: Resend, email: string, audienceId: string) {
  const added = await resend.contacts.segments.add({ email, segmentId: audienceId });
  if (!added.error) return;
  const text = errorText(added.error);
  if (text.includes('already') || text.includes('exist') || text.includes('duplicate')) return;
}

async function getContact(resend: Resend, email: string, audienceId: string) {
  const current = await resend.contacts.get({ email });
  if (current.data) return current.data;
  const legacy = await resend.contacts.get({ email, audienceId });
  return legacy.data;
}

export async function parseSubscribeRequest(request: Request): Promise<SubscribeInput> {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = (await request.json()) as SubscribeInput;
    return data && typeof data === 'object' ? data : {};
  }
  const form = await request.formData();
  return {
    email: form.get('email'),
    name: form.get('name'),
    source: form.get('source'),
    website: form.get('website'),
  };
}

export async function subscribeContact(input: SubscribeInput, requestUrl: string): Promise<SubscribeResult> {
  const honeypot = String(input.website || '').trim();
  if (honeypot) {
    return {
      status: 200,
      body: { ok: true, already: false, message: 'Listo. Ya estás en el newsletter.' },
    };
  }

  const email = normalizeEmail(input.email);
  if (!isStrictEmail(email)) {
    return jsonError(400, 'Revisá el correo: no parece una dirección válida.');
  }

  const missing = missingConfigMessage();
  if (missing) return jsonError(503, missing);

  const audienceId = readEnv('RESEND_AUDIENCE_ID');
  const name = String(input.name || '')
    .trim()
    .slice(0, 80);
  const resend = resendClient();

  try {
    const existing = await getContact(resend, email, audienceId);
    if (existing) {
      if (!existing.unsubscribed) {
        await ensureSegment(resend, email, audienceId);
        return {
          status: 200,
          body: {
            ok: true,
            already: true,
            message: 'Ese mail ya forma parte del newsletter. Gracias por seguir acá.',
          },
        };
      }

      const updated = await resend.contacts.update({
        email,
        unsubscribed: false,
        ...(name ? { firstName: name } : {}),
      });
      if (updated.error) {
        const legacy = await resend.contacts.update({
          email,
          audienceId,
          unsubscribed: false,
          ...(name ? { firstName: name } : {}),
        });
        if (legacy.error) {
          return jsonError(502, 'No pudimos reactivar tu suscripción. Probá de nuevo en un rato.');
        }
      }
      await ensureSegment(resend, email, audienceId);
    } else {
      const created = await resend.contacts.create({
        email,
        firstName: name || undefined,
        unsubscribed: false,
        segments: [{ id: audienceId }],
      });

      if (created.error) {
        if (isAlreadyExists(created.error)) {
          const again = await getContact(resend, email, audienceId);
          if (again && !again.unsubscribed) {
            return {
              status: 200,
              body: {
                ok: true,
                already: true,
                message: 'Ese mail ya forma parte del newsletter. Gracias por seguir acá.',
              },
            };
          }
        } else {
          const legacy = await resend.contacts.create({
            audienceId,
            email,
            firstName: name || undefined,
            unsubscribed: false,
          });
          if (legacy.error && !isAlreadyExists(legacy.error)) {
            return jsonError(502, 'No pudimos guardar tu correo. Probá de nuevo en un rato.');
          }
          if (legacy.error && isAlreadyExists(legacy.error)) {
            return {
              status: 200,
              body: {
                ok: true,
                already: true,
                message: 'Ese mail ya forma parte del newsletter. Gracias por seguir acá.',
              },
            };
          }
        }
      }
    }

    const origin = publicSiteUrl(requestUrl);
    const welcome = welcomeEmail({ email, name, origin });
    const sent = await resend.emails.send(welcome);
    if (sent.error) {
      return {
        status: 200,
        body: {
          ok: true,
          already: false,
          welcome: false,
          message: 'Listo. Te damos la bienvenida al newsletter. Si no ves el correo, revisá spam.',
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        already: false,
        welcome: true,
        message: 'Listo. Te damos la bienvenida al newsletter. Revisá tu correo: te mandamos el mensaje de inicio.',
      },
    };
  } catch {
    return jsonError(500, 'No pudimos completar la suscripción. Probá de nuevo en un rato.');
  }
}

export async function unsubscribeContact(emailValue: unknown, tokenValue: unknown) {
  const email = normalizeEmail(emailValue);
  const token = String(tokenValue || '').trim();
  if (!isStrictEmail(email) || !token) {
    return { ok: false, status: 400, message: 'Ese enlace de baja no es válido.' };
  }

  if (!verifyUnsubscribeToken(email, token)) {
    return { ok: false, status: 400, message: 'Ese enlace de baja no es válido.' };
  }

  const missing = missingConfigMessage();
  if (missing) return { ok: false, status: 503, message: missing };

  const audienceId = readEnv('RESEND_AUDIENCE_ID');
  const resend = resendClient();

  try {
    const updated = await resend.contacts.update({ email, unsubscribed: true });
    if (updated.error) {
      const legacy = await resend.contacts.update({ email, audienceId, unsubscribed: true });
      if (legacy.error) {
        return {
          ok: false,
          status: 502,
          message: 'No pudimos completar la baja. Escribinos a hablemos@faseviva.com y lo resolvemos.',
        };
      }
    }
    return {
      ok: true,
      status: 200,
      message: 'Listo, te dimos de baja. No vas a recibir más el newsletter de Fase Viva.',
    };
  } catch {
    return {
      ok: false,
      status: 500,
      message: 'No pudimos completar la baja. Escribinos a hablemos@faseviva.com y lo resolvemos.',
    };
  }
}

export function unsubscribePage(options: { ok: boolean; message: string }) {
  const title = options.ok ? 'Baja confirmada' : 'No pudimos darte de baja';
  return `<!doctype html>
<html lang="es-AR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, follow" />
    <title>${title} · Fase Viva</title>
    <style>
      body { margin: 0; background: #FFFFFF; color: #17332F; font-family: Inter, Arial, Helvetica, sans-serif; }
      main { width: min(100% - 2.5rem, 42rem); margin: 0 auto; padding: 4rem 0; }
      p.kicker { font-size: 0.78rem; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600; color: #5B6F69; }
      .rule { display: block; width: 2.5rem; height: 1px; background: #C3A063; margin: 0.75rem 0 1.25rem; }
      h1 { font-weight: 700; font-size: 2.25rem; letter-spacing: -0.02em; color: #1B423C; }
      p { font-size: 1.0625rem; line-height: 1.75; color: #2E4742; }
      a { color: #1B423C; font-weight: 600; text-decoration-color: #C3A063; text-underline-offset: 0.18em; }
      .card { border: 1px solid #E7E2D6; border-radius: 16px; padding: 1.5rem; background: #FEFAF1; }
    </style>
  </head>
  <body>
    <main>
      <div class="card">
        <p class="kicker">Newsletter</p>
        <span class="rule" aria-hidden="true"></span>
        <h1>${title}</h1>
        <p>${options.message}</p>
        <p><a href="/">Volver al inicio</a> · <a href="/newsletter/">Newsletter</a></p>
      </div>
    </main>
  </body>
</html>`;
}
