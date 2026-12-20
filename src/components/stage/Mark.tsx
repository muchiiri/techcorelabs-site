import { memo } from 'react';

const LAYERS = ['outer', 'arc', 'upper', 'lower'] as const;
const SIZES = '(max-width: 699.98px) 300px, (max-aspect-ratio: 4/5) 300px, 600px';
const srcSet = (tone: 'light' | 'dark', layer: string) =>
  `/img/mark/${tone}-${layer}-512.webp 512w, /img/mark/${tone}-${layer}-1024.webp 1024w`;

/**
 * The animated hero mark: four aligned 1024×1024 layers (outer navy arc, red arc,
 * upper sphere, lower sphere) that rotate around (60.9%, 45.7%). Each layer holds
 * its light image and a `dark-*` twin that crossfades in on dark chapters.
 *
 * Position, scale and layer transforms are driven by the story timeline. The
 * initial transform matches the overview keyframe and the intro runs in CSS
 * (globals.css) until the engine takes over, so nothing jumps on hydrate.
 * Dark twins only get a `src` once the page is idle (`loadDark`).
 */
export const Mark = memo(function Mark({ loadDark }: { loadDark: boolean }) {
  return (
    <div
      data-mark
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-[8] size-[520px] origin-top-left [transform:translate(775px,170px)] mob:size-[270px] mob:[transform:translate(60px,295px)]"
    >
      {LAYERS.map((layer) => (
        <div key={layer} data-layer={layer} className="absolute inset-0">
          <img
            src={`/img/mark/light-${layer}-1024.webp`}
            srcSet={srcSet('light', layer)}
            sizes={SIZES}
            width={1024}
            height={1024}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 size-full"
          />
          <img
            data-dark
            src={loadDark ? `/img/mark/dark-${layer}-1024.webp` : undefined}
            srcSet={loadDark ? srcSet('dark', layer) : undefined}
            sizes={SIZES}
            width={1024}
            height={1024}
            alt=""
            decoding="async"
            className="absolute inset-0 size-full opacity-0"
          />
        </div>
      ))}
    </div>
  );
});
