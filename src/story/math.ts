import { LAST, TIMINGS, type MarkKey } from './config';

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Linear 0→1 progress of t through [a, b]. */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** Cubic ease-out — tokens `ease-out` cubic-bezier(0.33,1,0.68,1); GSAP "power2.out". */
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
/** Cubic ease-in-out — tokens `ease-in-out`; GSAP "power2.inOut". */
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** 0→1→0 presence of chapter i, with soft 0.7 s edges around its boundaries. */
export function chapterWindow(t: number, i: number) {
  const { start: s, dur: d } = TIMINGS[i];
  const enter = seg(t, s - 0.3, s + 0.4);
  return enter * (i === LAST ? 1 : 1 - seg(t, s + d - 0.3, s + d + 0.4));
}

/** How "dark" the story is at t (AI & Automation and Values chapters). */
export function darkAt(t: number) {
  let d = 0;
  TIMINGS.forEach((c, i) => {
    if (c.dark) d = Math.max(d, chapterWindow(t, i));
  });
  return d;
}

/** Chapter index shown at t (switches 0.2 s before each chapter starts). */
export function chapterAt(t: number) {
  let ci = 0;
  for (let i = 0; i < TIMINGS.length; i++) if (t >= TIMINGS[i].start - 0.2) ci = i;
  return ci;
}

/** Interpolates mark keyframes with an in-out ease between neighbours. */
export function interpKeys(keys: MarkKey[], t: number): [number, number, number, number] {
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b[0]) {
      const p = easeInOut(seg(t, a[0], b[0]));
      return [1, 2, 3, 4].map((j) => a[j] + (b[j] - a[j]) * p) as [number, number, number, number];
    }
  }
  const last = keys[keys.length - 1];
  return [last[1], last[2], last[3], last[4]];
}
