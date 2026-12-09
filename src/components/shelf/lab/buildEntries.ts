// MOCKUP ONLY: shared data for the /shelf/lab/ design explorations.
// Mirrors the entry-building logic in src/pages/shelf/index.astro.
import type { ImageMetadata } from 'astro';
import { getAllPosts } from '../../../utils/content';
import { computeWatchNumbers } from '../../../utils/shelfUtils';
import { activityDate, groupTvShows, hasShelfNotes, repeatLabel } from '../../../utils/shelfWall';
import { getBookCoverImage } from '../../../utils/bookCovers';
import { getFilmCoverImage } from '../../../utils/filmCovers';
import { getTVCoverImage } from '../../../utils/tvCovers';
import { getGameCoverImage } from '../../../utils/gameCovers';
import type { BookRating } from '../../../utils/bookRatings';
import { SHELF_STATUS_LABELS, type ShelfStatus } from '../../../utils/shelfStatus';

export type EntryType = 'book' | 'film' | 'tv' | 'game';

export interface LabEntry {
    id: string;
    type: EntryType;
    date: Date;
    created: Date;
    year: number;
    title: string;
    href: string;
    cover: ImageMetadata | null;
    badge?: string | null;
    people: string[];
    personFilter: string;
    subtitle: string | null;
    series: string | null;
    seriesNumber: number | null;
    status: ShelfStatus;
    statusLabel: string;
    rating: BookRating | null;
    genre: string | null;
    repeat: string | null;
    repeatCount: number;
    notes: boolean;
    excerpt: string | null;
}

export const TYPE_LABEL: Record<EntryType, string> = { book: 'Book', film: 'Film', tv: 'TV', game: 'Game' };
export const TYPE_NOUN: Record<EntryType, [string, string]> = {
    book: ['book', 'books'], film: ['film', 'films'], tv: ['season', 'seasons'], game: ['game', 'games'],
};
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const CATEGORY_TYPE: Record<string, EntryType> = { bookshelf: 'book', filmshelf: 'film', gameshelf: 'game' };
const CATEGORY_OF: Record<EntryType, keyof typeof SHELF_STATUS_LABELS> = {
    book: 'bookshelf', film: 'filmshelf', tv: 'tvshelf', game: 'gameshelf',
};
const norm = (s?: string | null): ShelfStatus =>
    s === 'started' || s === 'paused' || s === 'todo' ? s : 'finished';
const asList = (v?: string | string[] | null): string[] => (!v ? [] : Array.isArray(v) ? v : [v]);

/** First real sentence or two of a body, stripped of markdown. */
function excerptOf(body?: string | null): string | null {
    if (!hasShelfNotes(body)) return null;
    const text = (body ?? '')
        .replace(/^#+.*$/gm, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2')
        .replace(/[*_>`]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    if (text.length < 25) return null;
    return text.length > 180 ? `${text.slice(0, 177).replace(/\s+\S*$/, '')}…` : text;
}

export async function buildLabEntries(includeTodo = false) {
    const allPosts = await getAllPosts();
    const cats = new Set(['bookshelf', 'filmshelf', 'tvshelf', 'gameshelf']);
    const shelfPosts = allPosts.filter((p) => cats.has(p.data.category ?? '') && (includeTodo || p.data.status !== 'todo'));

    const repeats = new Map<string, number>();
    for (const category of ['bookshelf', 'filmshelf', 'gameshelf']) {
        const posts = shelfPosts.filter((p) => p.data.category === category && p.data.status !== 'todo');
        const nums = computeWatchNumbers(posts.map((p) => ({
            title: p.data.title ?? '',
            date: p.data.finished ?? p.data.started ?? p.data.created,
        })));
        posts.forEach((p, i) => repeats.set(p.id, nums.get(i) ?? 1));
    }

    const entries: LabEntry[] = [];
    for (const post of shelfPosts) {
        const type = CATEGORY_TYPE[post.data.category ?? ''];
        if (!type) continue;
        const d = post.data as any;
        const date = activityDate(d);
        const status = norm(d.status);
        const n = repeats.get(post.id) ?? 1;
        const rawSeries = d.series && d.series !== 'none' ? d.series : null;
        const people = type === 'book' ? asList(d.author) : type === 'film' ? (d.director ?? []) : (d.developer ? [d.developer] : []);
        const cover = !d.cover ? null
            : type === 'book' ? getBookCoverImage(d.cover)
            : type === 'film' ? getFilmCoverImage(d.cover)
            : getGameCoverImage(d.cover);
        entries.push({
            id: post.id, type, date, created: new Date(d.created), year: date.getFullYear(),
            title: d.title ?? '',
            href: `/${post.data.category}/${post.id}/`,
            cover: cover ?? null,
            people,
            personFilter: type === 'book' ? 'author' : type === 'film' ? 'director' : 'developer',
            subtitle: type === 'game' && d.hoursPlayed ? `Game · ${d.hoursPlayed} hours` : TYPE_LABEL[type],
            series: type === 'book' ? rawSeries : null,
            seriesNumber: type === 'book' ? d.seriesNumber ?? null : null,
            status,
            statusLabel: SHELF_STATUS_LABELS[CATEGORY_OF[type]][status],
            rating: d.rating ?? null,
            genre: d.genre ?? null,
            repeat: n > 1 ? repeatLabel(n, type === 'book' ? 'read' : type === 'film' ? 'watch' : 'play') : null,
            repeatCount: n,
            notes: type !== 'book' && hasShelfNotes(post.body),
            excerpt: excerptOf(post.body),
        });
    }

    for (const show of groupTvShows(allPosts.filter((p) => p.data.category === 'tvshelf') as any)) {
        for (const watch of show.watches) {
            const d = watch.post.data as any;
            const status = norm(d.status);
            const cover = d.cover ?? show.watches.find((w: any) => w.post.data.cover)?.post.data.cover;
            entries.push({
                id: watch.post.id, type: 'tv', date: watch.date, created: new Date(d.created), year: watch.date.getFullYear(),
                title: show.showTitle, href: watch.path,
                cover: cover ? getTVCoverImage(cover) ?? null : null,
                badge: watch.season !== null ? `S${watch.season}` : null,
                people: d.creator ?? [], personFilter: 'creator', subtitle: 'TV',
                series: null, seriesNumber: null, status,
                statusLabel: SHELF_STATUS_LABELS.tvshelf[status],
                rating: d.rating ?? null, genre: d.genre ?? null,
                repeat: watch.watchNumber > 1 ? repeatLabel(watch.watchNumber, 'watch') : null,
                repeatCount: watch.watchNumber,
                notes: watch.notes,
                excerpt: excerptOf((watch.post as any).body),
            });
        }
    }

    entries.sort((a, b) => b.date.getTime() - a.date.getTime());
    return { entries, allPosts };
}

export function countLine(list: LabEntry[]) {
    return (['book', 'film', 'tv', 'game'] as EntryType[])
        .map((t) => {
            const c = list.filter((e) => e.type === t && e.status === 'finished').length;
            return c ? plural(c, ...TYPE_NOUN[t]) : null;
        })
        .filter(Boolean)
        .join(' · ');
}
