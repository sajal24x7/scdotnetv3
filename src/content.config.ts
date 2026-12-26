import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Define a custom date schema that accepts both Date objects and ISO date strings
const dateSchema = z.union([
  z.date(),
  z.string().transform((str) => new Date(str))
]);

// Derive a URL-safe id from the file entry path (used as fallback when no slug in frontmatter)
function slugFromEntry(entry: string): string {
  return entry
    .replace(/\.mdx?$/, '')
    .split('/')
    .pop()!
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Shared glob loader factory — uses frontmatter slug as the entry id so URLs are
// stable and human-readable regardless of the underlying filename convention.
const postsLoader = (category: string) =>
  glob({
    pattern: '**/*.{md,mdx}',
    base: `./src/content/${category}`,
    generateId: ({ entry, data }) => {
      // String() guards against numeric-looking slugs (e.g. 202607091101)
      // that YAML parses as numbers when unquoted.
      const slug = (data as Record<string, unknown>).slug;
      return slug != null && slug !== '' ? String(slug) : slugFromEntry(entry);
    },
  });

// Shared post schema (all 15 content categories use this)
const postsSchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    created: dateSchema,
    updated: dateSchema.optional(),
    category: z.enum(['evergreen', 'blog', 'micro', 'photo', 'nordletter', 'story', 'poem', 'haiku', 'bookshelf', 'filmshelf', 'tvshelf', 'gameshelf', 'now', 'til', 'colophon']),
    // Unified status — shared by `now` posts (todo/started/paused/finished a life focus)
    // and shelf posts (todo/started/paused/finished a book/film/show/game)
    status: z.enum(['todo', 'started', 'paused', 'finished']).optional().default('started'),
    tags: z.array(z.string()).optional(),
    image: z.string().optional(),
    // Photo posts: gallery images live in frontmatter (not the body) so the
    // photos grid and post-page carousel can render them natively.
    images: z.array(z.string()).optional(),
    edition: z.number().optional(),
    // Haiku: place in the practice ("No. 12"), set by scripts/number_haiku.py
    number: z.number().int().positive().optional(),
    format: z.string().optional(),
    genre: z.string().optional(),
    layout: z.object({
      span: z.union([
        z.literal(3),
        z.literal(4),
        z.literal(6),
        z.literal(8),
        z.literal(12)
      ]).optional()
    }).optional(),
    // Book-specific metadata
    author: z.union([z.string(), z.array(z.string())]).optional(),
    series: z.string().optional().default('none'),
    seriesNumber: z.number().optional(),
    // Unified shelf date fields (books: started/finished, film: finished only, TV/games: started/finished)
    started: dateSchema.optional(),
    finished: dateSchema.optional(),
    readingProgress: z.number().min(0).max(100).optional(),
    // Unified rating for all shelf types
    rating: z.enum(['like', 'love', 'nope']).optional(),
    // Release year (film, TV, games)
    year: z.number().optional(),
    // Film-specific metadata
    director: z.array(z.string()).optional(),
    // TV-specific metadata
    creator: z.array(z.string()).optional(),
    showTitle: z.string().optional(),
    season: z.number().optional(),
    // Games-specific metadata
    developer: z.string().optional(),
    // Where it was read/watched/played (all shelves). Books list several values
    // (`helmet`, `borrow`); a single string is accepted and becomes a one-item list.
    platform: z.union([
      z.array(z.string()),
      z.string().transform((value) => [value])
    ]).optional(),
    hoursPlayed: z.number().int().optional(),
    // Shared cover image (books, films, TV, games)
    cover: z.string().optional(),
    // POSSE syndication metadata
    syndicationUrls: z.array(z.string()).optional(),
  });

// Inbox collection — relaxed schema for notes arriving from Shortcuts/Obsidian.
// The GitHub Action moves them to the correct category folder after sorting.
const inboxCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/inbox' }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    created: dateSchema.optional(),
    updated: dateSchema.optional(),
    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    image: z.string().optional(),
  }).passthrough(),
});

// All known content categories — each maps to a folder under src/content/
export const CONTENT_CATEGORIES = [
  'til',
  'blog',
  'micro',
  'photo',
  'nordletter',
  'story',
  'poem',
  'haiku',
  'bookshelf',
  'filmshelf',
  'tvshelf',
  'gameshelf',
  'now',
  'colophon',
  'evergreen',
] as const;

export type ContentCategory = typeof CONTENT_CATEGORIES[number];

// Convenience: build a collection for a named category
const postsCollection = (category: string) =>
  defineCollection({ loader: postsLoader(category), schema: postsSchema });

export const collections = {
  // Inbox — staging area for new notes
  'inbox': inboxCollection,

  // Content categories — one collection per folder
  'til':        postsCollection('til'),
  'blog':       postsCollection('blog'),
  'micro':      postsCollection('micro'),
  'photo':      postsCollection('photo'),
  'nordletter': postsCollection('nordletter'),
  'story':      postsCollection('story'),
  'poem':       postsCollection('poem'),
  'haiku':      postsCollection('haiku'),
  'bookshelf':  postsCollection('bookshelf'),
  'filmshelf':  postsCollection('filmshelf'),
  'tvshelf':    postsCollection('tvshelf'),
  'gameshelf':  postsCollection('gameshelf'),
  'now':        postsCollection('now'),
  'colophon':   postsCollection('colophon'),
  'evergreen':  postsCollection('evergreen'),
};
