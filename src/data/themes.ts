// Site themes. Each theme sits on top of the light or dark base, so every
// `dark:` utility and `.dark` rule keeps working; the theme only retargets
// the colour tokens (see src/styles/themes.css). Add a theme by adding an
// entry here and a matching `html[data-theme='<id>']` block in themes.css.

export type ThemeBase = 'light' | 'dark';

export interface SiteTheme {
    id: string;
    label: string;
    base: ThemeBase;
    /** One line shown under the name in the picker. */
    tagline: string;
    /** Preview swatch: page background, text, accent. CSS colours. */
    swatch: { bg: string; fg: string; accent: string };
}

export const SITE_THEMES: SiteTheme[] = [
    {
        id: 'light',
        label: 'Daylight',
        base: 'light',
        tagline: 'The usual. Pastels and violet.',
        swatch: { bg: '#fffcf5', fg: '#212121', accent: '#8b5cf6' },
    },
    {
        id: 'dark',
        label: 'Night',
        base: 'dark',
        tagline: 'The usual, after dark. Neon yellow.',
        swatch: { bg: '#231e1c', fg: '#fffaf0', accent: '#ecff00' },
    },
    {
        id: 'washi',
        label: 'Washi',
        base: 'light',
        tagline: 'Sumi ink on paper, a vermilion seal. For the haiku.',
        swatch: { bg: '#f6f1e4', fg: '#1c1a17', accent: '#c13a24' },
    },
    {
        id: 'library',
        label: 'Library',
        base: 'light',
        tagline: 'Foxed pages and green leather. For the bookshelf.',
        swatch: { bg: '#ecdfc3', fg: '#2b1f16', accent: '#1f5e48' },
    },
    {
        id: 'aurora',
        label: 'Aurora',
        base: 'dark',
        tagline: 'Polar night over Finland. For the Nordletter.',
        swatch: { bg: '#080e1c', fg: '#e2ecf5', accent: '#5ef0aa' },
    },
    {
        id: 'marquee',
        label: 'Marquee',
        base: 'dark',
        tagline: 'Velvet seats, film grain, the lights going down.',
        swatch: { bg: '#140c0c', fg: '#f5ecdc', accent: '#f5b841' },
    },
    {
        id: 'phosphor',
        label: 'Phosphor',
        base: 'dark',
        tagline: 'A green CRT, humming. For the gameshelf.',
        swatch: { bg: '#060e08', fg: '#afffbe', accent: '#33ff66' },
    },
];

/** Theme id → base, for the inline script that runs before first paint. */
export const THEME_BASES: Record<string, ThemeBase> = Object.fromEntries(
    SITE_THEMES.map((theme) => [theme.id, theme.base])
);
