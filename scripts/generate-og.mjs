import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { parse } from 'yaml';
import { resolveSiteUrl } from './site-url.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const host = new URL(resolveSiteUrl()).host;

const categories = {
  instalacion: 'Instalación',
  seguridad: 'Seguridad',
  tableros: 'Tableros',
  domotica: 'Domótica',
  normativa: 'Normativa',
};

function el(style, children, type = 'div') {
  const props = { style: { display: 'flex', ...style } };
  if (children !== undefined && children !== null && !(Array.isArray(children) && children.length === 0)) {
    props.children = children;
  }
  return { type, props };
}

function titleSize(title) {
  if (title.length > 90) return 46;
  if (title.length > 70) return 52;
  if (title.length > 52) return 58;
  return 64;
}

function card(title, eyebrow) {
  return el(
    {
      width: 1200,
      height: 630,
      background: '#FEFAF1',
      flexDirection: 'column',
      color: '#1B423C',
    },
    [
      el({ height: 16, width: 1200, background: '#1B423C' }, ''),
      el({ height: 6, width: 1200, background: '#C3A063' }, ''),
      el(
        {
          flexDirection: 'column',
          flexGrow: 1,
          paddingTop: 56,
          paddingBottom: 56,
          paddingLeft: 72,
          paddingRight: 72,
          justifyContent: 'space-between',
        },
        [
          el({ alignItems: 'baseline', fontFamily: 'Outfit', fontSize: 30, letterSpacing: 6, fontWeight: 400 }, [
            el({ color: '#1B423C' }, 'FASE', 'span'),
            el({ color: '#C3A063', marginLeft: 18 }, 'VIVA', 'span'),
          ]),
          el(
            {
              width: 1056,
              fontFamily: 'Outfit',
              fontWeight: 300,
              fontSize: titleSize(title),
              lineHeight: 1.12,
              color: '#1B423C',
            },
            title,
          ),
          el({ justifyContent: 'space-between', alignItems: 'flex-end', width: 1056 }, [
            el(
              {
                fontFamily: 'Outfit',
                fontSize: 22,
                letterSpacing: 3,
                fontWeight: 400,
              },
              eyebrow.toUpperCase(),
            ),
            el({ fontFamily: 'Outfit', fontSize: 22, fontWeight: 300 }, host),
          ]),
        ],
      ),
    ],
  );
}

const light = await readFile(join(root, 'node_modules/@fontsource/outfit/files/outfit-latin-300-normal.woff'));
const regular = await readFile(join(root, 'node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff'));

async function renderCard(relativePath, title, eyebrow) {
  const svg = await satori(card(title, eyebrow), {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Outfit', data: light, weight: 300, style: 'normal' },
      { name: 'Outfit', data: regular, weight: 400, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  const file = join(root, 'public/og', relativePath);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, png);
}

const pages = [
  ['home.png', 'Electricidad y domótica en fase', 'El blog'],
  ['blog.png', 'Notas para cuidar la instalación de tu casa', 'El blog'],
  ['sobre.png', 'Sobre Fase Viva', 'Quiénes somos'],
  ['servicios.png', 'Servicios, más adelante', 'Próximamente'],
  ['contacto.png', 'Escribinos', 'Contacto'],
  ['newsletter.png', 'Las próximas notas, en tu mail', 'Newsletter'],
];

for (const [file, title, eyebrow] of pages) {
  await renderCard(file, title, eyebrow);
}

for (const [id, label] of Object.entries(categories)) {
  await renderCard(`categoria-${id}.png`, label, 'Categoría');
}

const blogDir = join(root, 'src/content/blog');
for (const name of await readdir(blogDir)) {
  if (!/\.mdx?$/i.test(name) || name.startsWith('_')) continue;
  const raw = await readFile(join(blogDir, name), 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`Sin frontmatter: ${name}`);
  const data = parse(match[1]);
  if (data.draft === true) continue;
  if (!data.title || !data.category) throw new Error(`Faltan title o category en ${name}`);
  const id = name.replace(/\.mdx?$/i, '');
  const eyebrow = categories[data.category] ?? String(data.category);
  await renderCard(join('posts', `${id}.png`), String(data.title), eyebrow);
}

const avatar = await readFile(join(root, 'public/brand/avatar.svg'));
await mkdir(join(root, 'public/icons'), { recursive: true });
for (const [name, size] of [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icon-512.png', 512],
]) {
  const png = new Resvg(avatar, { fitTo: { mode: 'width', value: size } }).render().asPng();
  await writeFile(join(root, 'public/icons', name), png);
}

console.log('Imágenes OG e íconos listos.');
