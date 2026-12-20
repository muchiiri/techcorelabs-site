// Story timing and composition data. See docs/storyboard.md.
// Times are in seconds on the story clock (0 → TOTAL), which maps to scroll.
import type { ChapterId } from '@/content';

export type Mode = 'desk' | 'mob';

/** Mobile composition when width < 700 px or aspect ratio < 0.8. Keep in sync with the `mob` variant in globals.css. */
export const MOBILE_QUERY = '(max-width: 699.98px), (max-aspect-ratio: 4/5)';

export const STAGE = {
  desk: { w: 1440, h: 810 },
  mob: { w: 390, h: 844 },
} as const;

export const TOTAL = 48.5;
/** Scroll length per story second, in vh (matches the prototype). */
export const VH_PER_SECOND = 30;
/** The intro (arcs swing in, sphere closes) plays on load up to this time. */
export const INTRO_END = 1.8;
/** Chapter anchors land this far into each chapter, so its entrance has finished. */
export const ANCHOR_OFFSET = 1.0;

export type ChapterTiming = {
  id: ChapterId;
  start: number;
  dur: number;
  bg: string;
  dark: boolean;
  /** Index into site.nav of the link highlighted for this chapter. */
  nav: number;
};

// Light chapters follow the theme (CSS variables in globals.css); dark chapters stay navy.
const GROUND = 'var(--c-ground)';
const NAVY = '#0F2251';
const CLOUD = 'var(--c-cloud)';

export const TIMINGS: ChapterTiming[] = [
  { id: 'overview', start: 0, dur: 4.5, bg: GROUND, dark: false, nav: 0 },
  { id: 'who-we-are', start: 4.5, dur: 4.5, bg: GROUND, dark: false, nav: 0 },
  { id: 'consulting', start: 9.0, dur: 3.5, bg: GROUND, dark: false, nav: 1 },
  { id: 'digital-engineering', start: 12.5, dur: 4.5, bg: GROUND, dark: false, nav: 1 },
  { id: 'data-intelligence', start: 17.0, dur: 4.5, bg: GROUND, dark: false, nav: 1 },
  { id: 'ai-automation', start: 21.5, dur: 4.5, bg: NAVY, dark: true, nav: 1 },
  { id: 'cloud-infrastructure', start: 26.0, dur: 4.0, bg: CLOUD, dark: false, nav: 1 },
  { id: 'approach', start: 30.0, dur: 5.0, bg: GROUND, dark: false, nav: 2 },
  { id: 'industries', start: 35.0, dur: 4.0, bg: GROUND, dark: false, nav: 3 },
  { id: 'values', start: 39.0, dur: 5.0, bg: NAVY, dark: true, nav: 0 },
  { id: 'contact', start: 44.0, dur: 4.5, bg: GROUND, dark: false, nav: 4 },
];

export const LAST = TIMINGS.length - 1;

/**
 * Mark keyframes: [time, centreX, centreY, size, opacity] in stage px.
 * Consecutive keyframes are eased in-out (0.7 s moves around each boundary).
 */
export type MarkKey = [t: number, x: number, y: number, size: number, opacity: number];

export const MARK_KEYS: Record<Mode, MarkKey[]> = {
  desk: [
    [0, 1035, 430, 520, 1],
    [4.2, 1035, 430, 520, 1],
    [4.9, 1010, 440, 420, 1],
    [8.7, 1010, 440, 420, 1],
    [9.4, 1010, 440, 170, 1],
    [12.2, 1010, 440, 170, 1],
    [12.9, 1325, 175, 110, 1],
    [29.7, 1325, 175, 110, 1],
    [30.4, 1010, 440, 330, 1],
    [34.7, 1010, 440, 330, 1],
    [35.4, 1010, 440, 190, 1],
    [38.7, 1010, 440, 190, 1],
    [39.4, 1030, 420, 470, 1],
    [43.7, 1030, 420, 470, 1],
    [44.4, 720, 205, 110, 1],
    [49.5, 720, 205, 110, 1],
  ],
  mob: [
    [0, 195, 430, 270, 1],
    [4.2, 195, 430, 270, 1],
    [4.9, 199.5, 439.5, 189, 1],
    [8.7, 199.5, 439.5, 189, 1],
    [9.4, 199.5, 439.5, 76.5, 1],
    [12.2, 199.5, 439.5, 76.5, 1],
    [12.9, 341.25, 320.25, 49.5, 1],
    [29.7, 341.25, 320.25, 49.5, 1],
    [30.4, 199.5, 439.5, 148.5, 1],
    [34.7, 199.5, 439.5, 148.5, 1],
    [35.4, 199.5, 439.5, 85.5, 1],
    [38.7, 199.5, 439.5, 85.5, 1],
    [39.4, 195, 470, 250, 1],
    [43.7, 195, 470, 250, 1],
    [44.4, 195, 190, 76, 1],
    [49.5, 195, 190, 76, 1],
  ],
};

/** The mark element is laid out at this size and scaled with transforms. */
export const MARK_BASE: Record<Mode, number> = { desk: 520, mob: 270 };

/** Scroll position (as a fraction of the scrollable length) of each chapter anchor. */
/** Contact lands later, once the email/phone line and wordmark have entered (timeline: s+1.6 → s+2.2). */
const CONTACT_ANCHOR_OFFSET = 2.3;

export const anchorTime = (i: number) =>
  TIMINGS[i].start + (i === 0 ? 0 : i === TIMINGS.length - 1 ? CONTACT_ANCHOR_OFFSET : ANCHOR_OFFSET);
