import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import { resolveSiteUrl } from './scripts/site-url.mjs';
import { rehypeWrapTables } from './src/lib/rehype-wrap-tables.mjs';

const site = resolveSiteUrl();

export default defineConfig({
  site,
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'always',
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeWrapTables],
    }),
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/api/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    format: 'directory',
  },
  compressHTML: true,
});

