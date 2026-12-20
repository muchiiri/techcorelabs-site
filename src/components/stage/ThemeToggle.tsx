'use client';
import { useId } from 'react';
import { site } from '@/content';
import { cn } from '@/lib/cn';

const RAYS = Array.from({ length: 8 }, (_, k) => {
  const a = (k * Math.PI) / 4;
  const p = (r: number) => [12 + r * Math.cos(a), 12 + r * Math.sin(a)].map((v) => +v.toFixed(2));
  const [x1, y1] = p(7.4);
  const [x2, y2] = p(9.9);
  return { x1, y1, x2, y2 };
});

/**
 * Light/dark toggle. The icon is a moon in the light theme and a sun in the dark
 * theme; it morphs with CSS keyed on html.dark (globals.css, `.theme-icon`), so it
 * is right from first paint. The theme itself spreads from here like ink.
 */
export function ThemeToggle({
  dark,
  onDark,
  onToggle,
}: {
  dark: boolean;
  onDark: boolean;
  onToggle: (el: HTMLElement) => void;
}) {
  const mask = `moon-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <button
      type="button"
      aria-label={site.theme.toggle}
      aria-pressed={dark}
      onClick={(e) => onToggle(e.currentTarget)}
      className={cn(
        'flex size-11 flex-none items-center justify-center rounded-full transition-colors',
        onDark ? 'hover:bg-white/10' : 'hover:bg-ui-ink/5',
      )}
    >
      <svg className="theme-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <mask id={mask}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="ti-cut" cx="17" cy="7" r="7" fill="#000" />
        </mask>
        <circle className="ti-core" cx="12" cy="12" r="8.5" fill="currentColor" mask={`url(#${mask})`} />
        <g className="ti-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {RAYS.map((r, k) => (
            <line key={k} {...r} />
          ))}
        </g>
      </svg>
    </button>
  );
}
