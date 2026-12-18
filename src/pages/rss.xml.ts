import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { asCordobaNoon, categoryOf, getPublishedPosts, postPath } from '../lib/posts';

export const GET: APIRoute = async (context) => {
  if (!context.site) {
    throw new Error('Falta la URL del sitio en la configuración de Astro.');
  }
  const posts = await getPublishedPosts();
  return rss({
    title: site.name,
    description: site.description,
    site: context.site,
    trailingSlash: true,
    customData: '<language>es-ar</language>',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: asCordobaNoon(post.data.pubDate),
      link: postPath(post.id),
      categories: [categoryOf(post.data.category).label, ...post.data.tags],
    })),
  });
};
