import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({
    base: './src/content/blog',
    pattern: '**/*.{md,mdx}',
    generateId: ({ entry }) => entry.replace(/\.(md|mdx)$/i, ''),
  }),
  schema: z.object({
    title: z.string().min(8),
    description: z.string().min(40).max(180),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(['instalacion', 'seguridad', 'tableros', 'domotica', 'normativa']),
    tags: z.array(z.string().min(2)).min(1).max(8),
    draft: z.boolean().default(false),
    resumen: z.union([z.string().min(20), z.array(z.string().min(8)).min(1).max(8)]).optional(),
    summary: z.union([z.string().min(20), z.array(z.string().min(8)).min(1).max(8)]).optional(),
    faq: z
      .array(
        z.object({
          q: z.string().min(8),
          a: z.string().min(20),
        }),
      )
      .optional(),
  }),
});

export const collections = { blog };
