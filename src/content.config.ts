import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const topic = z.enum(['philosophy', 'history', 'politics', 'economics', 'literature', 'religion']);

const heroFields = {
  src: z.string(), // original source URL (kept for the record)
  alt: z.string(),
  credit: z.string(), // e.g. "Thomas Cole / New-York Historical Society"
  licence: z.string(), // e.g. "Public domain"
  position: z.string().optional(), // CSS object-position for the crop
  positionPhone: z.string().optional(), // crop focus on the phone cover (homepage lead), e.g. "80% 50%"
};

const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/books' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    authorDates: z.string().optional(),
    written: z.coerce.string(), // when the work was written / first published
    language: z.string(),
    translator: z.string().optional(),
    edition: z.string(), // the edition we quote from
    topic,
    region: z.string(),
    century: z.string(),
    colour: z.string(), // cover colour — also tints the article header
    ink: z.string().default('#F5F0E7'), // text colour on the cover
    cover: z.string().optional(), // real cover image, if licensed
    quotes: z.array(z.object({ text: z.string(), where: z.string().optional() })).default([]),
    sample: z.boolean().default(false),
  }),
});

const essays = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/essays' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    dek: z.string(),
    writer: reference('writers'),
    book: reference('books'),
    topic,
    issue: reference('issues'),
    pubDate: z.coerce.date(),
    // `file` is our self-hosted copy (added by scripts/fetch-images.mjs); falls back to `src` until then.
    hero: z.object({ ...heroFields, file: image().optional() }),
    order: z.number().default(99), // position in the issue
    further: z.array(z.object({ title: z.string(), author: z.string(), note: z.string().optional() })).default([]),
    corrections: z.array(z.object({ date: z.coerce.date(), text: z.string() })).default([]),
    draft: z.boolean().default(false),
    sample: z.boolean().default(false),
  }),
});

const writers = defineCollection({
  loader: file('./src/data/writers.json'),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string(),
    photo: z.string().optional(),
  }),
});

const issues = defineCollection({
  loader: file('./src/data/issues.json'),
  schema: z.object({
    number: z.number(),
    month: z.string(), // "December 2026"
    date: z.coerce.date(),
    theme: z.string(),
    colour: z.string(),
    note: z.string(), // editor's note
  }),
});

export const collections = { books, essays, writers, issues };
