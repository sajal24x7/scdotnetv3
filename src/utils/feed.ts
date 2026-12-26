import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { Post } from './content';
import { parseMarkdown } from './markdown';
import { cleanNordletterTitle, extractEditionNumber } from './content';
import { getBookCoverImage } from './bookCovers';
import { getFilmCoverImage } from './filmCovers';
import { getTVCoverImage } from './tvCovers';
import { getGameCoverImage } from './gameCovers';
import { bookRatingLabels } from './bookRatings';
import { convertWikilinks } from './remarkWikilinks';
import { formatRelativeDate, SITE_TIMEZONE } from './dateFormat';
import { getPhotoImages } from './photos';
import { SHELF_CATEGORIES, SHELF_STATUS_FEED_VERBS, isQueuedShelfEntry, type ShelfCategory, type ShelfStatus } from './shelfStatus';
import { POST_GROUPS, POST_GROUP_CATEGORIES, getPostGroup, type PostGroup } from './postGroups';
import { getResponsiveImage } from './images';

export const FEED_PAGE_SIZE = 10;

// Groupings live in postGroups.ts so the feed, the section pages and the post
// layouts can never drift apart.
export const FEED_GROUPS = POST_GROUPS;

export type FeedGroup = PostGroup | 'all';

export const FEED_CATEGORIES: string[] = POST_GROUP_CATEGORIES;

const CATEGORY_LABELS: Record<string, string> = {
  blog: 'Blog',
  micro: 'Micro',
  photo: 'Photo',
  evergreen: 'Evergreen',
  til: 'TIL',
  bookshelf: 'Bookshelf',
  filmshelf: 'Filmshelf',
  tvshelf: 'TVshelf',
  gameshelf: 'Gameshelf',
  story: 'Story',
  poem: 'Poem',
  haiku: 'Haiku',
  now: 'Now',
  nordletter: 'Nordletter'
};

export interface FeedEntry {
  html: string;
  group: PostGroup;
  month: string; // e.g. "July 2026" — used to insert month headers
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function postDate(post: Post): Date {
  const created = post.data.created;
  return created instanceof Date ? created : new Date(created);
}

function toValidDate(value: Date | string | undefined): Date | null {
  if (!value) {
    return null;
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function updatedDate(post: Post): Date | null {
  return toValidDate(post.data.updated);
}


// Shelf entries sit in the timeline at the date the book/film/show/game was
// finished (or started, while still in progress) — not the note's created date,
// which for imported entries can be years off.
function shelfActivityDate(post: Post): Date | null {
  if (!SHELF_CATEGORIES.has(post.data.category)) {
    return null;
  }
  return toValidDate(post.data.finished) ?? toValidDate(post.data.started);
}

// The feed is ordered by last activity: the finished/started date for shelf
// entries, otherwise updated when present, created as the fallback
function effectiveDate(post: Post): Date {
  const shelfDate = shelfActivityDate(post);
  if (shelfDate) {
    return shelfDate;
  }
  const updated = updatedDate(post);
  const created = postDate(post);
  return updated && updated.getTime() > created.getTime() ? updated : created;
}

function monthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: SITE_TIMEZONE });
}

// Full date shown as the tooltip behind the relative-time label
function dayLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: SITE_TIMEZONE });
}

function postLink(post: Post): string {
  return `/${post.data.category}/${post.id}/`;
}

function stripMarkdown(text: string): string {
  return text
    .replace(/^-{3,}\s*$/gm, '') // thematic breaks
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[\[[^\]|]*\|([^\]]+)\]\]/g, '$1') // wikilinks with alias -> alias
    .replace(/\[\[(?:\d{8,}\s+)?([^\]]+)\]\]/g, '$1') // bare wikilinks -> target sans timestamp id
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links -> text
    .replace(/[#>*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function bodySnippet(post: Post, maxLength = 160): string {
  const plain = stripMarkdown(post.body || '');
  if (!plain) {
    return '';
  }
  if (plain.length <= maxLength) {
    return plain;
  }
  return `${plain.slice(0, maxLength).replace(/\s+\S*$/, '')}…`;
}

function poemVerse(post: Post): string {
  const lines = (post.body || '')
    .split('\n')
    .map((line) => stripMarkdown(line))
    .filter(Boolean)
    .slice(0, 2);
  return lines.map(escapeHtml).join('<br>');
}

// Entries touched well after publication label their date as an update
const UPDATED_LABEL_THRESHOLD_MS = 24 * 60 * 60 * 1000;

function metaHtml(post: Post, extra = ''): string {
  const category = post.data.category;
  const label = CATEGORY_LABELS[category] ?? category;
  const created = postDate(post);
  const date = effectiveDate(post);
  // Shelf entries are already dated by their finished/started date (and titled
  // with a status verb), so the "updated" treatment only applies elsewhere
  const isUpdate =
    !shelfActivityDate(post) && date.getTime() - created.getTime() > UPDATED_LABEL_THRESHOLD_MS;
  const tooltip = isUpdate
    ? `Published ${dayLabel(created)} · Updated ${dayLabel(date)}`
    : dayLabel(date);
  // Live relative timestamp: the <relative-time> element (shared with the
  // stream page) re-renders client-side, so the label stays current instead of
  // freezing at build time. The build-time string inside is the no-JS fallback.
  const dateHtml = `${isUpdate ? 'updated ' : ''}<relative-time datetime="${date.toISOString()}">${escapeHtml(formatRelativeDate(date))}</relative-time>`;
  // The date doubles as the permalink — the only link to the post for untitled entries like micro
  return `<div class="feed-entry__meta"><span class="card-chip">${escapeHtml(label)}</span><a class="card-chip feed-entry__date" title="${escapeHtml(tooltip)}" href="${postLink(post)}">${dateHtml}</a>${extra}</div>`;
}

function titleHtml(post: Post, title?: string): string {
  const text = title ?? post.data.title;
  if (!text) {
    return '';
  }
  return `<h3 class="feed-entry__title"><a href="${postLink(post)}">${escapeHtml(text)}</a></h3>`;
}

function excerptHtml(text: string): string {
  if (!text) {
    return '';
  }
  return `<p class="feed-entry__excerpt">${escapeHtml(text)}</p>`;
}

async function renderMicro(post: Post): Promise<string> {
  const source = post.body ? await convertWikilinks(post.body) : '';
  const body = source ? parseMarkdown(source) : '';
  return `${metaHtml(post)}<div class="feed-entry__body prose dark:prose-invert">${body}</div>`;
}

// Legacy photo posts embed a self-linked image in the body (`[![alt](url)](url)`,
// a WordPress-era "click to view full size" convention). The feed already offers
// the date chip as the entry's permalink, so unwrap these into plain <img> tags
// rather than carrying a second, redundant link around the photo.
function unwrapSelfLinkedImages(html: string): string {
  return html.replace(
    /<a\s+href="([^"]+)"[^>]*>\s*(<img\s+[^>]*>)\s*<\/a>/g,
    (match, href, img) => (img.includes(`src="${href}"`) ? img : match)
  );
}

function photoAlt(post: Post, index: number, total: number): string {
  const title = post.data.title ? String(post.data.title) : '';
  if (total <= 1) {
    return title;
  }
  return title ? `${title} — photo ${index + 1} of ${total}` : `Photo ${index + 1} of ${total}`;
}

function photoGalleryHtml(images: string[], post: Post): string {
  if (images.length === 0) {
    return '';
  }
  if (images.length === 1) {
    return `<p><img src="${escapeHtml(images[0])}" alt="${escapeHtml(photoAlt(post, 0, 1))}" loading="lazy"></p>`;
  }
  const slides = images
    .map(
      (src, index) =>
        `<figure class="feed-carousel__slide"><img src="${escapeHtml(src)}" alt="${escapeHtml(photoAlt(post, index, images.length))}" loading="lazy" decoding="async"></figure>`
    )
    .join('');
  const dots = images
    .map((_, index) => `<span class="feed-carousel__dot${index === 0 ? ' feed-carousel__dot--active' : ''}"></span>`)
    .join('');
  return (
    `<div class="feed-carousel" data-feed-carousel>` +
    `<div class="feed-carousel__track" data-carousel-track tabindex="0" role="group" aria-label="Photo gallery, ${images.length} photos">${slides}</div>` +
    `<button class="feed-carousel__arrow feed-carousel__arrow--prev" type="button" data-carousel-prev aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` +
    `<button class="feed-carousel__arrow feed-carousel__arrow--next" type="button" data-carousel-next aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` +
    `<div class="feed-carousel__dots" data-carousel-dots aria-hidden="true">${dots}</div>` +
    `</div>`
  );
}

async function renderPhoto(post: Post): Promise<string> {
  const source = post.body ? await convertWikilinks(post.body) : '';
  const parsedBody = source ? parseMarkdown(source) : '';
  const body = parsedBody ? unwrapSelfLinkedImages(parsedBody) : '';
  // New-style photo posts keep their images in frontmatter, so the body is
  // caption-only — surface the full gallery above it. Legacy posts already
  // embed their (single) image in the body.
  const bodyHasImage = /!\[[^\]]*\]\(/.test(post.body || '');
  const galleryImages = bodyHasImage ? [] : getPhotoImages(post.data, null);
  const galleryHtml = photoGalleryHtml(galleryImages, post);
  // No title: the photo and caption speak for themselves, and the date chip
  // above already links to the post — matching the caption-only "micro" layout.
  return `${metaHtml(post)}<div class="feed-entry__body feed-entry__body--photo prose dark:prose-invert">${galleryHtml}${body}</div>`;
}

async function renderBlog(post: Post): Promise<string> {
  const excerpt = post.data.description || bodySnippet(post);
  return `${metaHtml(post)}${await withThumb(post, `${titleHtml(post)}${excerptHtml(excerpt)}`)}`;
}

async function renderTil(post: Post): Promise<string> {
  return `${metaHtml(post)}${await withThumb(post, titleHtml(post))}`;
}

async function renderEvergreen(post: Post): Promise<string> {
  const excerpt = post.data.description || bodySnippet(post);
  return `${metaHtml(post)}${await withThumb(post, `${titleHtml(post)}${excerptHtml(excerpt)}`)}`;
}

async function renderPoem(post: Post): Promise<string> {
  const verse = poemVerse(post);
  const verseHtml = verse ? `<p class="feed-entry__verse">${verse}</p>` : '';
  return `${metaHtml(post)}${await withThumb(post, `${titleHtml(post)}${verseHtml}`)}`;
}

async function renderStory(post: Post): Promise<string> {
  const excerpt = post.data.description || bodySnippet(post);
  return `${metaHtml(post)}${await withThumb(post, `${titleHtml(post)}${excerptHtml(excerpt)}`)}`;
}

// Shared row layout for all shelf categories: cover, "<verb>: <title>", credits · rating

function joinNames(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value.join(', ') : value || '';
}

// Covers render as 72×106 thumbnails. Referencing `coverMeta.src` directly would
// ship the full-size original (several MB for a 72px thumb) and make Astro emit
// every untouched original into the build; run them through the image pipeline at
// 2× the display size instead so the feed downloads a few KB of retina-ready webp.
async function shelfCoverHtml(coverMeta: ImageMetadata | undefined): Promise<string> {
  if (!coverMeta) {
    return '<div class="feed-entry__book-cover feed-entry__book-cover--placeholder" aria-hidden="true"></div>';
  }
  const optimized = await getImage({ src: coverMeta, width: 144, height: 212, format: 'webp', layout: 'none' });
  return `<img class="feed-entry__book-cover" src="${optimized.src}" alt="" loading="lazy" width="72" height="106">`;
}

async function renderShelf(
  post: Post,
  coverMeta: ImageMetadata | undefined,
  category: ShelfCategory,
  credits: string,
  displayTitle?: string
): Promise<string> {
  const coverHtml = await shelfCoverHtml(coverMeta);

  const rating = post.data.rating ? bookRatingLabels[post.data.rating] : '';
  const details = [credits, rating].filter(Boolean).join(' · ');
  const detailsHtml = details ? `<p class="feed-entry__book-note">${escapeHtml(details)}</p>` : '';
  const status = post.data.status as ShelfStatus | undefined;
  const verb = (status && SHELF_STATUS_FEED_VERBS[category][status]) || SHELF_STATUS_FEED_VERBS[category].finished;
  const baseTitle = displayTitle ?? post.data.title;
  const title = baseTitle ? `${verb}: ${baseTitle}` : undefined;

  return `${metaHtml(post)}<div class="feed-entry__book">${coverHtml}<div>${titleHtml(post, title)}${detailsHtml}</div></div>`;
}

function renderBookshelf(post: Post): Promise<string> {
  const coverMeta = post.data.cover ? getBookCoverImage(post.data.cover as any) : undefined;
  return renderShelf(post, coverMeta, 'bookshelf', joinNames(post.data.author));
}

function renderFilmshelf(post: Post): Promise<string> {
  const coverMeta = post.data.cover ? getFilmCoverImage(post.data.cover as any) : undefined;
  return renderShelf(post, coverMeta, 'filmshelf', joinNames(post.data.director));
}

function renderTvshelf(post: Post): Promise<string> {
  const coverMeta = post.data.cover ? getTVCoverImage(post.data.cover as any) : undefined;
  const title = post.data.title
    ? `${post.data.title}${post.data.season ? ` · Season ${post.data.season}` : ''}`
    : undefined;
  return renderShelf(post, coverMeta, 'tvshelf', joinNames(post.data.creator), title);
}

function renderGameshelf(post: Post): Promise<string> {
  const coverMeta = post.data.cover ? getGameCoverImage(post.data.cover as any) : undefined;
  const credits = [post.data.developer, ...(post.data.platform ?? [])].filter(Boolean).join(' · ');
  return renderShelf(post, coverMeta, 'gameshelf', credits);
}

function renderNow(post: Post): string {
  const excerpt = post.data.description || bodySnippet(post);
  return `${metaHtml(post)}${titleHtml(post)}${excerptHtml(excerpt)}`;
}

// Nordletter editions open with a recurring subscribe/reach-out preamble followed by a
// thematic break; the excerpt should come from the actual content after that break.
function nordletterContent(post: Post): string {
  const body = post.body || '';
  const breakMatch = body.match(/^---\s*$/m);
  if (breakMatch && typeof breakMatch.index === 'number') {
    const intro = body.slice(0, breakMatch.index);
    if (/this is nord\s*letter/i.test(intro)) {
      return body.slice(breakMatch.index + breakMatch[0].length);
    }
  }
  return body;
}

// Featured images render as a 4:3 thumbnail to the left of the entry text
// (11rem wide from 30rem up). Below 30rem Nordletter cards stack the image on
// top at full width, while other posts keep a small 6rem thumbnail.
const THUMB_SIZES = '(max-width: 30rem) 6rem, 11rem';
const NORDLETTER_THUMB_SIZES = '(max-width: 30rem) 100vw, 11rem';

async function featuredThumbHtml(post: Post, { stackOnMobile = false } = {}): Promise<string> {
  const src = post.data.image?.trim();
  if (!src) {
    return '';
  }
  const image = await getResponsiveImage(src, {
    sizes: stackOnMobile ? NORDLETTER_THUMB_SIZES : THUMB_SIZES,
    // twice the widest rendered size: 11rem thumbnail, or a full phone width
    maxWidth: stackOnMobile ? 800 : 400
  });
  if (!image) {
    return `<img class="feed-entry__thumb" src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async">`;
  }
  return `<img class="feed-entry__thumb" src="${escapeHtml(image.src)}" srcset="${escapeHtml(image.srcset)}" sizes="${escapeHtml(image.sizes)}" width="${image.width}" height="${image.height}" alt="" loading="lazy" decoding="async">`;
}

// Wrap entry text with its featured image, if the post has one
async function withThumb(post: Post, textHtml: string): Promise<string> {
  const thumb = await featuredThumbHtml(post);
  return thumb ? `<div class="feed-entry__media">${thumb}<div class="feed-entry__media-text">${textHtml}</div></div>` : textHtml;
}

async function renderNordletter(post: Post): Promise<string> {
  const title = post.data.title ? cleanNordletterTitle(post.data.title) : '';
  const edition = post.data.edition ?? extractEditionNumber(post.data.title || '', post.id);
  const badge = edition ? `<span class="feed-entry__nl-badge">NL ${escapeHtml(String(edition))}</span>` : '';
  const imageHtml = await featuredThumbHtml(post, { stackOnMobile: true });
  const content = stripMarkdown(nordletterContent(post));
  const excerpt = content
    ? (content.length <= 220 ? content : `${content.slice(0, 220).replace(/\s+\S*$/, '')}…`)
    : post.data.description || '';

  return `${metaHtml(post)}<div class="feed-entry__nl-card${imageHtml ? ' feed-entry__nl-card--image' : ''}">${imageHtml}<div class="feed-entry__nl-body">${badge}${titleHtml(post, title)}${excerptHtml(excerpt)}</div></div>`;
}

const RENDERERS: Record<string, (post: Post) => string | Promise<string>> = {
  micro: renderMicro,
  photo: renderPhoto,
  blog: renderBlog,
  til: renderTil,
  evergreen: renderEvergreen,
  poem: renderPoem,
  // Haiku read like micro posts: the whole verse, no title
  haiku: renderMicro,
  story: renderStory,
  bookshelf: renderBookshelf,
  filmshelf: renderFilmshelf,
  tvshelf: renderTvshelf,
  gameshelf: renderGameshelf,
  now: renderNow,
  nordletter: renderNordletter
};

// Queue stubs (status: todo) haven't been started, so they have no
// finished/started date to place them in the timeline honestly — they'd
// otherwise surface dated by their stub's created date, appearing as if
// freshly read. Keep them off the feed entirely; started/paused/finished
// entries still show — see isQueuedShelfEntry in shelfStatus.ts.
export function getFeedPosts(posts: Post[]): Post[] {
  const categorySet = new Set(FEED_CATEGORIES);
  return posts
    .filter((post) => categorySet.has(post.data.category))
    .filter((post) => !isQueuedShelfEntry(post))
    .sort((a, b) => effectiveDate(b).getTime() - effectiveDate(a).getTime());
}

// Entries are rendered once per build and reused across the homepage and every
// /api/feed/ page, so memoize per post.
const entryCache = new Map<string, Promise<FeedEntry>>();

export function toFeedEntry(post: Post): Promise<FeedEntry> {
  const cacheKey = `${post.data.category}/${post.id}`;
  let cached = entryCache.get(cacheKey);
  if (!cached) {
    const render = RENDERERS[post.data.category] ?? renderBlog;
    cached = Promise.resolve(render(post)).then((html) => ({
      html,
      group: getPostGroup(post.data.category) as PostGroup,
      month: monthLabel(effectiveDate(post))
    }));
    entryCache.set(cacheKey, cached);
  }
  return cached;
}

export async function getFeedEntriesForGroup(posts: Post[], group: FeedGroup): Promise<FeedEntry[]> {
  const feedPosts = getFeedPosts(posts);
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const scoped = feedPosts
    .filter((post) => effectiveDate(post).getTime() >= oneYearAgo.getTime())
    .filter((post) => group === 'all' || getPostGroup(post.data.category) === group);
  return Promise.all(scoped.map(toFeedEntry));
}
