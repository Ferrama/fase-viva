import { readFileSync } from 'node:fs';

const fallback = 'https://faseviva.com';

function readDotEnv() {
  try {
    const text = readFileSync(new URL('../.env', import.meta.url), 'utf8');
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      if (key !== 'SITE_URL' || process.env.SITE_URL) continue;
      const value = trimmed
        .slice(eq + 1)
        .trim()
        .replace(/^['"]|['"]$/g, '');
      if (value) process.env.SITE_URL = value;
    }
  } catch {
    // No hay .env: se usa la variable de entorno o el dominio por defecto.
  }
}

export function resolveSiteUrl() {
  readDotEnv();
  const raw = (process.env.SITE_URL || fallback).trim();
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(
      `SITE_URL tiene que ser una URL absoluta (por ejemplo ${fallback}). Recibí: ${raw}`,
    );
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`SITE_URL tiene que empezar con http:// o https://. Recibí: ${raw}`);
  }
  return url.origin;
}
