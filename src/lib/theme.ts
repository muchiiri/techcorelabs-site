/**
 * Light / dark theme. The theme is a class on <html> (`dark`), set before first
 * paint by the head script in layout.tsx from localStorage or the system setting.
 * Switching reveals the new theme through an ink blot that spreads from the toggle.
 */
export type Theme = 'light' | 'dark';

export const THEME_KEY = 'tcl-theme';

/** Inline head script: applies the saved (or system) theme before first paint. */
export const themeScript = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';if(t==='dark')d.classList.add('dark');d.style.colorScheme=t})();`;

export const currentTheme = (): Theme =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

export function storeTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
}

export function storedTheme(): Theme | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ ink blot */

/**
 * An ink blot in a 200×200 box centred on (100,100): a wobbly body plus splatter
 * drops. Its body never comes closer to the centre than INK_MIN_RADIUS (in box
 * units), which sets how large the mask must grow to cover the screen.
 */
const INK_MIN_RADIUS = 55;

function inkSvg(): string {
  const pts: Array<[number, number]> = [];
  const N = 36;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    const r = 70 + 7 * Math.sin(5 * a + 0.4) + 5 * Math.sin(9 * a + 1.3) + 3 * Math.sin(14 * a + 2.1);
    pts.push([100 + r * Math.cos(a), 100 + r * Math.sin(a)]);
  }
  // Closed Catmull-Rom spline through the points, as cubic Béziers.
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let k = 0; k < N; k++) {
    const p0 = pts[(k - 1 + N) % N];
    const p1 = pts[k];
    const p2 = pts[(k + 1) % N];
    const p3 = pts[(k + 2) % N];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  // Splatter: [angle°, distance, radius].
  const drops: Array<[number, number, number]> = [
    [12, 86, 6],
    [48, 92, 3.5],
    [83, 84, 5],
    [131, 90, 7],
    [167, 95, 3],
    [205, 87, 5.5],
    [246, 93, 4],
    [288, 85, 6.5],
    [322, 94, 3.5],
  ];
  const circles = drops
    .map(([deg, dist, r]) => {
      const a = (deg * Math.PI) / 180;
      return `<circle cx="${f(100 + dist * Math.cos(a))}" cy="${f(100 + dist * Math.sin(a))}" r="${r}"/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="#000"><path d="${d}"/>${circles}</g></svg>`;
}

let inkUrl: string | null = null;
const getInkUrl = () => (inkUrl ??= `url("data:image/svg+xml,${encodeURIComponent(inkSvg())}")`);

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

/**
 * Switch theme. `commit` must apply every DOM change synchronously (flush React
 * updates inside it). With View Transitions, the new theme spreads from `from`
 * like ink; otherwise, or with reduced motion, it switches instantly.
 */
export function switchTheme(from: HTMLElement | null, commit: () => void) {
  const doc = document as ViewTransitionDoc;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!doc.startViewTransition || reduced || !from) {
    commit();
    return;
  }

  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const size = Math.ceil((reach / INK_MIN_RADIUS) * 100) + 40;

  const root = document.documentElement;
  root.style.setProperty('--ink-mask', getInkUrl());
  root.classList.add('ink-transition');

  const vt = doc.startViewTransition(commit);
  vt.ready
    .then(() => {
      root.animate(
        [
          { maskSize: '0px 0px', maskPosition: `${x}px ${y}px` },
          { maskSize: `${size * 0.05}px ${size * 0.05}px`, maskPosition: `${x - size * 0.025}px ${y - size * 0.025}px`, offset: 0.18 },
          { maskSize: `${size}px ${size}px`, maskPosition: `${x - size / 2}px ${y - size / 2}px` },
        ],
        {
          duration: 1100,
          easing: 'cubic-bezier(0.5, 0, 0.25, 1)',
          pseudoElement: '::view-transition-new(root)',
          fill: 'both',
        },
      );
    })
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove('ink-transition'));
}
