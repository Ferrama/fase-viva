export const prerender = false;

import type { APIRoute } from 'astro';
import { parseSubscribeRequest, subscribeContact } from '../../../lib/newsletter';

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const input = await parseSubscribeRequest(request);
    const result = await subscribeContact(input, request.url);
    return json(result.status, result.body);
  } catch {
    return json(400, {
      ok: false,
      error: 'No pudimos leer el formulario. Probá de nuevo.',
    });
  }
};

export const GET: APIRoute = async () =>
  json(405, { ok: false, error: 'Usá POST para suscribirte al newsletter.' });
