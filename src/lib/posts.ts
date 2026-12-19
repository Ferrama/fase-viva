import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, type CategoryId } from '../config/site';

export type Post = CollectionEntry<'blog'>;

export function asStableNoon(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 15, 0, 0));
}

export function dateStamp(date: Date) {
  const stable = asStableNoon(date);
  const year = stable.getUTCFullYear();
  const month = String(stable.getUTCMonth() + 1).padStart(2, '0');
  const day = String(stable.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isoDateTime(date: Date) {
  return `${dateStamp(date)}T12:00:00-03:00`;
}

const longDate = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Argentina/Buenos_Aires',
});

export function formatDate(date: Date) {
  return longDate.format(asStableNoon(date));
}

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isPublicPost(post: Post) {
  if (post.id.startsWith('_')) return false;
  if (import.meta.env.PROD && post.data.draft) return false;
  return true;
}

export async function getPublishedPosts() {
  const posts = await getCollection('blog');
  return posts
    .filter(isPublicPost)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export function categoryOf(id: string) {
  if (!(id in categories)) {
    throw new Error(`La categoría «${id}» no está definida en src/config/site.ts.`);
  }
  return categories[id as CategoryId];
}

export function postPath(id: string) {
  return `/blog/${id}/`;
}

export function resumenItems(post: Post) {
  const raw = post.data.resumen ?? post.data.summary;
  if (Array.isArray(raw)) {
    return raw.map((item) => item.trim()).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const lines = raw
      .split(/\n+/)
      .map((line) => line.replace(/^[-*•]\s*/, '').trim())
      .filter(Boolean);
    return lines.length ? lines : [raw.trim()];
  }
  return [post.data.description];
}

export function readingMinutes(post: Post) {
  const faq = (post.data.faq ?? []).map((item) => `${item.q} ${item.a}`).join(' ');
  const resumen = resumenItems(post).join(' ');
  const source = `${post.body ?? ''} ${faq} ${resumen}`
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/[#>*_~`|]/g, ' ');
  const words = source.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function relatedPosts(current: Post, all: Post[], limit = 3) {
  return all
    .filter((post) => post.id !== current.id)
    .map((post) => {
      const shared = post.data.tags.filter((tag) =>
        current.data.tags.some((item) => slugify(item) === slugify(tag)),
      ).length;
      const score = (post.data.category === current.data.category ? 3 : 0) + shared;
      return { post, score };
    })
    .sort(
      (a, b) => b.score - a.score || b.post.data.pubDate.getTime() - a.post.data.pubDate.getTime(),
    )
    .slice(0, limit)
    .map((item) => item.post);
}

export function tagIndex(posts: Post[]) {
  const map = new Map<string, string>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = slugify(tag);
      if (slug && !map.has(slug)) map.set(slug, tag);
    }
  }
  return [...map.entries()]
    .map(([slug, label]) => ({ slug, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'es'));
}

export function postsWithTag(posts: Post[], slug: string) {
  return posts.filter((post) => post.data.tags.some((tag) => slugify(tag) === slug));
}
