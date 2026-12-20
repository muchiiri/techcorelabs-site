// The scroll engine: Lenis smooth scrolling + ScrollTrigger + the master timeline.
// Loaded with a dynamic import after hydration so GSAP/Lenis evaluation stays
// off the critical path; the CSS intro (globals.css) covers the first moments.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CHAPTER_IDS, chapterIndex } from '@/content';
import { INTRO_END, LAST, MOBILE_QUERY, TIMINGS, TOTAL } from './config';
import { chapterAt, clamp } from './math';
import { createStory, restTime, type Chrome, type StoryCtx } from './timeline';

type Story = ReturnType<typeof createStory>;

export type Engine = {
  /** Scroll to chapter i. */
  go: (i: number) => void;
  /** Stop/resume page scrolling while a modal is open. */
  lockScroll: (locked: boolean) => void;
  /** Re-render at once for the new theme (call inside the theme switch's DOM update). */
  setThemeDark: (dark: boolean) => void;
  destroy: () => void;
};

/** Class on <html> once the engine owns the animation (disables the CSS intro). */
const LIVE_CLASS = 'story-live';

export function startStory({
  track,
  stage,
  onChrome,
}: {
  track: HTMLElement;
  stage: HTMLElement;
  onChrome: (c: Chrome) => void;
}): Engine {
  gsap.registerPlugin(ScrollTrigger);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mq = matchMedia(MOBILE_QUERY);
  const ctx: StoryCtx = {
    mode: mq.matches ? 'mob' : 'desk',
    reduced,
    local: 0,
    themeDark: document.documentElement.classList.contains('dark'),
  };
  const anchors = CHAPTER_IDS.map((id) => document.getElementById(id));

  // Arriving on a chapter hash: start there.
  const hashIndex = chapterIndex(location.hash.slice(1));
  if (hashIndex > 0 && window.scrollY < 10) anchors[hashIndex]?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });

  // Smooth scrolling (skipped for reduced motion).
  let lenis: Lenis | null = null;
  const lenisRaf = (time: number) => lenis?.raf(time * 1000);
  if (!reduced) {
    lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);
  }

  // The story clock: scroll progress (scrubbed) or the on-load intro, whichever is further.
  const clock = { scroll: 0, intro: INTRO_END };
  const scrollTween = gsap.to(clock, {
    scroll: TOTAL,
    ease: 'none',
    scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: true },
  });
  let introTween: gsap.core.Tween | null = null;

  let story: Story | null = null;
  let lastT = -1;
  let lastLocal = -1;
  let dirty = true;
  const render = () => {
    if (!story) return;
    const ts = Math.max(clock.scroll, clock.intro);
    let t = ts;
    if (reduced) {
      // No scrubbing: hold each chapter at its rest state; cycling chapters step with scroll.
      const ci = chapterAt(ts);
      ctx.local = clamp((ts - TIMINGS[ci].start) / TIMINGS[ci].dur);
      t = restTime(ci);
    }
    if (t === lastT && ctx.local === lastLocal && !dirty) return;
    lastT = t;
    lastLocal = ctx.local;
    dirty = false;
    story.seek(t);
  };

  // The timeline is rebuilt when the composition changes (desktop ↔ mobile),
  // because each composition animates a different set of rendered elements.
  let buildId = 0;
  const build = async () => {
    const id = ++buildId;
    story?.revert();
    story = null;
    const next = createStory(stage, ctx, onChrome);
    await next.ready;
    if (id !== buildId || destroyed) {
      next.revert();
      return false;
    }
    story = next;
    dirty = true;
    return true;
  };

  let destroyed = false;
  gsap.ticker.add(render);
  build().then((ok) => {
    if (!ok) return;
    // Continue the intro from wherever the CSS animation has got to...
    const anim = stage.querySelector('[data-layer="outer"]')?.getAnimations?.()[0];
    const elapsed = anim && typeof anim.currentTime === 'number' ? anim.currentTime / 1000 : INTRO_END;
    clock.intro = reduced ? INTRO_END : Math.min(INTRO_END, elapsed);
    if (clock.intro < INTRO_END)
      introTween = gsap.to(clock, { intro: INTRO_END, duration: INTRO_END - clock.intro, ease: 'none' });
    // ...render that same frame, then hand over from CSS to the timeline.
    render();
    document.documentElement.classList.add(LIVE_CLASS);
  });

  const onMode = () => {
    ctx.mode = mq.matches ? 'mob' : 'desk';
    build().then((ok) => {
      if (!ok) return;
      render();
      ScrollTrigger.refresh();
    });
  };
  const onResize = () => {
    dirty = true;
    story?.refresh();
  };
  mq.addEventListener('change', onMode);
  window.addEventListener('resize', onResize);
  // Orbit chip widths depend on the web font: re-measure once it has loaded.
  document.fonts?.ready.then(() => {
    if (!destroyed) onResize();
  });

  return {
    go(i) {
      const target = clamp(i, 0, LAST);
      const el = anchors[target];
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (lenis) {
        lenis.start();
        const distance = Math.abs(chapterAt(clock.scroll) - target);
        lenis.scrollTo(top, { duration: Math.min(2.4, 0.9 + distance * 0.15) });
      } else {
        window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
      }
      history.replaceState(null, '', `#${CHAPTER_IDS[target]}`);
    },
    setThemeDark(dark) {
      ctx.themeDark = dark;
      dirty = true;
      render();
    },
    lockScroll(locked) {
      if (lenis) {
        if (locked) lenis.stop();
        else lenis.start();
      }
      document.documentElement.style.overflow = locked ? 'hidden' : '';
    },
    destroy() {
      destroyed = true;
      gsap.ticker.remove(render);
      gsap.ticker.remove(lenisRaf);
      mq.removeEventListener('change', onMode);
      window.removeEventListener('resize', onResize);
      scrollTween.scrollTrigger?.kill();
      scrollTween.kill();
      introTween?.kill();
      lenis?.destroy();
      story?.revert();
      // LIVE_CLASS stays: removing it would restart the CSS intro on a remount.
    },
  };
}
