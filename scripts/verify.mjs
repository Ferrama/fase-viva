import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const distRoot = join(root, 'dist');
const distClient = join(distRoot, 'client');
const dist = (await readdir(distClient).catch(() => null)) ? distClient : distRoot;
const origin = 'https://faseviva.com';
const slugs = [
  'senales-de-que-tu-instalacion-electrica-pide-revision',
  'que-es-un-disyuntor-diferencial',
  'como-elegir-el-tablero-electrico',
  'domotica-para-tu-casa-por-donde-empezar',
  'tormentas-de-verano-y-picos-de-tension',
  'certificado-de-instalacion-electrica',
  'novedades-domotica-diciembre-2026',
];
const categories = ['instalacion', 'seguridad', 'tableros', 'domotica', 'normativa'];
const errors = [];

function fail(message) {
  errors.push(message);
}

async function text(path) {
  try {
    return await readFile(join(dist, path), 'utf8');
  } catch {
    fail(`No está el archivo dist/${path}`);
    return '';
  }
}

function expectIncludes(haystack, needle, label) {
  if (!haystack.includes(needle)) fail(`${label} no contiene ${needle}`);
}

const home = await text('index.html');
expectIncludes(home, 'lang="es-AR"', 'inicio');
expectIncludes(home, '"@type":"Organization"', 'inicio');
expectIncludes(home, '"@type":"WebSite"', 'inicio');
expectIncludes(home, `rel="canonical" href="${origin}/"`, 'inicio');
expectIncludes(home, 'property="og:image"', 'inicio');
expectIncludes(home, 'Electricidad, seguridad y domótica', 'inicio');
expectIncludes(home, 'Servicios (próximamente)', 'inicio');
if (home.includes('"areaServed"') || home.includes('"@type":"City"') || home.includes('PostalAddress')) {
  fail('El inicio publica un área o una dirección local');
}
if (home.includes('tel:') || home.includes('wa.me')) fail('El inicio publica un teléfono o WhatsApp');
if (/"streetAddress"/.test(home)) fail('El inicio publica una calle');

for (const slug of slugs) {
  const html = await text(`blog/${slug}/index.html`);
  expectIncludes(html, 'lang="es-AR"', slug);
  expectIncludes(html, '"@type":"Article"', slug);
  expectIncludes(html, `rel="canonical" href="${origin}/blog/${slug}/"`, slug);
  expectIncludes(html, `${origin}/og/posts/${slug}.png`, slug);
  expectIncludes(html, 'name="description"', slug);
  expectIncludes(html, 'property="og:title"', slug);
  if (html.includes('tel:') || html.includes('wa.me')) fail(`${slug} publica un teléfono o WhatsApp`);
  const png = await readFile(join(dist, `og/posts/${slug}.png`)).catch(() => null);
  if (!png || png.length < 1000 || png[0] !== 0x89) fail(`OG inválida para ${slug}`);
}

const blog = await text('blog/index.html');
expectIncludes(blog, '"@type":"Blog"', 'blog');
for (const category of categories) {
  const html = await text(`blog/categoria/${category}/index.html`);
  expectIncludes(html, 'rel="canonical"', category);
}

const tags = await readdir(join(dist, 'blog/etiqueta')).catch(() => []);
if (tags.length < 8) fail(`Se esperaban varias etiquetas y hay ${tags.length}`);

const rss = await text('rss.xml');
const items = rss.match(/<item>/g) ?? [];
if (items.length !== slugs.length) fail(`RSS tiene ${items.length} ítems, se esperaban ${slugs.length}`);
expectIncludes(rss, '<language>es-ar</language>', 'rss');
for (const slug of slugs) expectIncludes(rss, `/blog/${slug}/`, 'rss');

const robots = await text('robots.txt');
expectIncludes(robots, `Sitemap: ${origin}/sitemap-index.xml`, 'robots');

const sitemap = await text('sitemap-index.xml');
const sitemapBody = sitemap.includes('sitemap-0.xml') ? await text('sitemap-0.xml') : sitemap;
for (const slug of slugs) expectIncludes(sitemapBody, `/blog/${slug}/`, 'sitemap');
expectIncludes(sitemapBody, `${origin}/blog/`, 'sitemap');
if (sitemapBody.includes('/404')) fail('El sitemap incluye la página 404');

const missing = await text('404.html');
expectIncludes(missing, 'noindex', '404');

for (const page of ['sobre/index.html', 'servicios/index.html', 'contacto/index.html', 'newsletter/index.html']) {
  const html = await text(page);
  expectIncludes(html, 'rel="canonical"', page);
  expectIncludes(html, 'lang="es-AR"', page);
}
expectIncludes(home, 'data-newsletter-form', 'inicio');
expectIncludes(home, '/newsletter/', 'inicio');
const newsletterPage = await text('newsletter/index.html');
expectIncludes(newsletterPage, 'data-newsletter-form', 'newsletter');
expectIncludes(newsletterPage, `rel="canonical" href="${origin}/newsletter/"`, 'newsletter');
expectIncludes(sitemapBody, `${origin}/newsletter/`, 'sitemap');
if (sitemapBody.includes('/api/')) fail('El sitemap incluye una ruta de API');
const samplePost = await text(`blog/${slugs[0]}/index.html`);
expectIncludes(samplePost, 'data-newsletter-form', slugs[0]);
const contacto = await text('contacto/index.html');
expectIncludes(contacto, 'mailto:hablemos@faseviva.com', 'contacto');
expectIncludes(contacto, 'https://instagram.com/faseviva.ok', 'contacto');
expectIncludes(contacto, 'https://youtube.com/@fasevivaok', 'contacto');
expectIncludes(home, 'hablemos@faseviva.com', 'inicio');
expectIncludes(home, 'https://instagram.com/faseviva.ok', 'inicio');
if (contacto.includes('tel:') || contacto.includes('wa.me')) fail('El contacto publica un teléfono o WhatsApp');
if (contacto.includes('<form')) fail('La página de contacto tiene un formulario');
const servicios = await text('servicios/index.html');
expectIncludes(servicios, 'Próximamente', 'servicios');
if (servicios.includes('<form')) fail('La página de servicios tiene un formulario');

if (home.includes('localhost') || blog.includes('http://localhost')) {
  fail('Hay un canonical apuntando a localhost');
}

const forbidden = [
  'Villa Belgrano',
  'Cerro de las Rosas',
  'Argüello',
  'Arguello',
  'Villa Warcalde',
  'La Carolina',
  'Valle Escondido',
  'Lomas de la Carolina',
  'Las Delicias',
  'El Bosque',
  'Mendiolaza',
  'Villa Allende',
  'noroeste',
  'Noroeste',
  'northwest',
  'zona norte',
  'Urca',
  'faseviva.com.ar',
  'matriculado',
  'habilitado',
  'de desarrollador a electricista',
  'Felipe',
  'felipe',
  'Machado',
  'machado',
  '"@type":"Person"',
  "'@type': 'Person'",
];

const localAnchor = new RegExp(
  ['c[o\\u00f3]rdoba', 'cordob[e\\u00e9]s', 'ers' + 'ep', 'ep' + 'ec', '\\bcba\\b'].join('|'),
  'i',
);

async function walk(dir, pattern) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(path, pattern)));
    else if (pattern.test(entry.name)) found.push(path);
  }
  return found;
}

for (const file of await walk(dist, /\.(html|xml|txt|json|webmanifest|js|css)$/i)) {
  const body = await readFile(file, 'utf8');
  const label = relative(dist, file);
  for (const name of forbidden) {
    if (body.includes(name)) fail(`${label} menciona «${name}»`);
  }
  if (localAnchor.test(body) || localAnchor.test(label)) {
    fail(`${label} menciona un ancla local`);
  }
}

const personalName = /felipe|machado/i;
const sourceRoots = ['src', 'public', 'scripts'];
for (const folder of sourceRoots) {
  for (const file of await walk(join(root, folder), /\.(astro|ts|mjs|md|mdx|json|webmanifest|css|svg)$/i)) {
    const body = await readFile(file, 'utf8');
    const label = relative(root, file);
    if (label === 'scripts/verify.mjs') continue;
    if (localAnchor.test(body) || localAnchor.test(label)) {
      fail(`${label} menciona un ancla local`);
    }
    if (personalName.test(body)) {
      fail(`${label} menciona un nombre personal`);
    }
  }
}

for (const extra of ['README.md', 'NEWSLETTER.md', 'astro.config.mjs', 'package.json']) {
  const body = await readFile(join(root, extra), 'utf8');
  if (localAnchor.test(body)) fail(`${extra} menciona un ancla local`);
  if (personalName.test(body)) fail(`${extra} menciona un nombre personal`);
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join('\n'));
  process.exit(1);
}

console.log(`OK: ${slugs.length} notas, sitemap, RSS, robots y páginas estáticas.`);
