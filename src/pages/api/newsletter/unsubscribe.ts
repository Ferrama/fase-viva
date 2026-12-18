export const prerender = false;

import type { APIRoute } from 'astro';
import { unsubscribeContact, unsubscribePage } from '../../../lib/newsletter';

export const GET: APIRoute = async ({ url }) => {
  const result = await unsubscribeContact(url.searchParams.get('email'), url.searchParams.get('token'));
  return new Response(unsubscribePage({ ok: result.ok, message: result.message }), {
    status: result.status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
};
