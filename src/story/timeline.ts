// The master story timeline.
//
// One paused GSAP timeline spans the whole story clock (0 → TOTAL seconds).
// Story.tsx maps scroll (ScrollTrigger, scrub) plus the on-load intro onto that
// clock and calls `seek(t)`.
//
// - Declarative entrances/exits (headlines, cards, checklists, illustrations)
//   are GSAP tweens placed at chapter-relative times from docs/storyboard.md.
// - Effects that are a function of several chapters at once (the 4-layer mark,
//   cycling cards, the industries orbit, blinking LEDs) are computed per frame
//   in `update(t)` from the same clock.
//
// Elements are found by `data-scene` / `data-a="name"` hooks set in the scene
// components, so the timeline is independent of markup and styling.
import gsap from 'gsap';
import { chapters } from '@/content';
import { LAST, MARK_BASE, MARK_KEYS, TIMINGS, TOTAL, type Mode } from './config';
import { chapterAt, chapterWindow, clamp, darkAt, easeInOut, easeOut, interpKeys, seg } from './math';

export type StoryCtx = {
  mode: Mode;
  /** prefers-reduced-motion: show rest states; cycling chapters step with scroll. */
  reduced: boolean;
  /** Reduced motion only: 0→1 scroll progress through the current chapter. */
  local: number;
  /** Dark theme: the mark uses its dark layers and the chrome is dark on every chapter. */
  themeDark: boolean;
};

export type Chrome = { ci: number; dark: boolean };

const OUT = 'power2.out';
const IN_OUT = 'power2.inOut';

const LED_ON = '#4ADE80';
const LED_OFF = '#2C4180';

/** Gives the browser a chance to paint and handle input between work slices. */
function yieldToMain(): Promise<void> {
  const sched = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (sched?.yield) return sched.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** Time inside chapter i at which everything has entered (used for reduced motion). */
export const restTime = (i: number) => TIMINGS[i].start + Math.min(3.4, TIMINGS[i].dur - 0.6);

export function createStory(root: HTMLElement, ctx: StoryCtx, onChrome: (c: Chrome) => void) {
  const all = (scope: ParentNode, name: string) =>
    Array.from(scope.querySelectorAll<HTMLElement>(`[data-a~="${name}"]`));
  const one = (scope: ParentNode, name: string) => all(scope, name)[0];

  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]'));
  const idx = (id: string) => TIMINGS.findIndex((c) => c.id === id);
  const sceneOf = (id: string) => scenes[idx(id)];

  // Read phase ----------------------------------------------------------------
  // Every element the tweens need is looked up and measured before GSAP writes a
  // single style, so building ~150 tweens costs one layout instead of one per
  // tween. Elements not rendered in the current composition (display:none, such
  // as the tech chips on mobile) are skipped; the engine rebuilds the timeline
  // when the composition changes.
  const hooks = scenes.map((sc) => {
    const map = new Map<string, HTMLElement[]>();
    sc.querySelectorAll<HTMLElement>('[data-a]').forEach((el) => {
      if (el.getClientRects().length === 0) return;
      for (const name of (el.dataset.a ?? '').split(' ')) {
        const list = map.get(name);
        if (list) list.push(el);
        else map.set(name, [el]);
      }
    });
    return map;
  });
  const $ = (chapter: number | string, name: string) =>
    hooks[typeof chapter === 'number' ? chapter : idx(chapter)]?.get(name) ?? [];
  // Prime GSAP's transform cache (reads only) for every hooked HTML element.
  hooks.forEach((map) =>
    map.forEach((els) =>
      els.forEach((el) => {
        if (!(el instanceof SVGElement) || el instanceof SVGSVGElement) gsap.getProperty(el, 'x');
      }),
    ),
  );

  // Write phase: the master timeline --------------------------------------------
  // Tween creation is queued and flushed in short time slices (see `ready`), so
  // building the timeline never blocks the main thread for long. The CSS intro
  // keeps playing meanwhile.
  const tl = gsap.timeline({ paused: true, defaults: { ease: OUT } });
  const queue: Array<() => void> = [];
  const T = {
    fromTo: (targets: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars, at: number) =>
      void queue.push(() => tl.fromTo(targets, from, to, at)),
    set: (targets: gsap.TweenTarget, vars: gsap.TweenVars, at: number) => void queue.push(() => tl.set(targets, vars, at)),
  };
  const fromTo = (els: Element[], from: gsap.TweenVars, to: gsap.TweenVars, at: number) => {
    if (els.length) T.fromTo(els, from, to, at);
  };

  // Helpers mirroring the storyboard's motion vocabulary
  const rise = (els: Element[], at: number, dist = 24, dur = 0.5) =>
    fromTo(els, { opacity: 0, y: dist }, { opacity: 1, y: 0, duration: dur }, at);
  const stagger = (els: Element[], at: number, step: number, from: gsap.TweenVars, to: gsap.TweenVars) =>
    fromTo(els, from, { ...to, duration: 0.45, stagger: step }, at);
  const fadeStagger = (els: Element[], at: number, step: number) =>
    stagger(els, at, step, { opacity: 0 }, { opacity: 1 });

  // Generic per-chapter choreography
  TIMINGS.forEach((c, i) => {
    const el = scenes[i];
    if (!el) return;
    const s = c.start;
    const d = c.dur;
    const first = i === 0;
    const last = i === LAST;

    // Scenes crossfade 0.7 s around each boundary; the previous one is cut once covered.
    if (!first) T.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: 'none' }, s - 0.35);
    if (!last) T.set(el, { autoAlpha: 0 }, s + d + 0.35);

    // Headline block: enter from x+40 with 8 px blur, leave to x−40 with blur.
    // (The hero's entrance is part of the CSS intro; here it only needs its exit.)
    const copy = $(i, 'copy');
    if (!first)
      fromTo(
        copy,
        { opacity: 0, x: 40, filter: 'blur(8px)' },
        { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.7 },
        s + 0.1,
      );
    if (!last && copy.length)
      T.fromTo(
        copy,
        { opacity: 1, x: 0, filter: 'blur(0px)' },
        { opacity: 0, x: -40, filter: 'blur(8px)', duration: 0.65, ease: 'none', immediateRender: false },
        s + d - 0.55,
      );

    // Cards rise from y+24 at 0.5 s; checklist rows tick in 0.2 s apart from 0.9 s.
    rise($(i, 'card'), s + 0.5);
    rise($(i, 'fadein'), s + 0.7, 10);
    fromTo($(i, 'tick'), { opacity: 0.15, x: -10 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.2 }, s + 0.9);
  });

  // Chapter-specific illustrations
  const at = (id: string) => TIMINGS[idx(id)].start;
  {
    const s = at('who-we-are');
    stagger($('who-we-are', 'label'), s + 1.1, 0.22, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 });
  }
  {
    const id = 'consulting';
    const s = at(id);
    fromTo($(id, 'line'), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.1, ease: IN_OUT }, s + 0.5);
    fadeStagger($(id, 'node'), s + 1.0, 0.15);
    stagger($(id, 'node-label'), s + 1.1, 0.15, { opacity: 0, y: 8 }, { opacity: 1, y: 0 });
  }
  {
    const id = 'digital-engineering';
    const s = at(id);
    fromTo($(id, 'browser'), { y: 40 }, { y: 0, duration: 0.8 }, s);
    stagger($(id, 'block'), s + 0.6, 0.14, { opacity: 0, y: 14 }, { opacity: 1, y: 0 });
    fadeStagger($(id, 'chip'), s + 1.6, 0.1);
  }
  {
    const id = 'data-intelligence';
    const s = at(id);
    fromTo($(id, 'dash'), { y: 40 }, { y: 0, duration: 0.8 }, s);
    fadeStagger($(id, 'kpi'), s + 0.5, 0.15);
    stagger($(id, 'bar'), s + 0.8, 0.12, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1 });
    fromTo($(id, 'donut'), { strokeDashoffset: 100 }, { strokeDashoffset: 32, duration: 1.6, ease: IN_OUT }, s + 1.0);
    fromTo($(id, 'trend'), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.6, ease: IN_OUT }, s + 1.4);
    fadeStagger($(id, 'chip'), s + 1.6, 0.1);
  }
  {
    const id = 'ai-automation';
    const s = at(id);
    rise($(id, 'msg-user'), s + 0.7, 12);
    // Typing dots show from 1.3 s to 2.3 s, then the reply appears in their place.
    const typing = one(sceneOf(id), 'typing');
    if (typing) {
      T.set(typing, { display: 'flex' }, s + 1.3);
      T.set(typing, { display: 'none' }, s + 2.3);
    }
    rise($(id, 'msg-reply'), s + 2.3, 12);
    fromTo($(id, 'flow'), { opacity: 0.25 }, { opacity: 1, duration: 0.4, stagger: 0.5 }, s + 1.2);
    $(id, 'flow-num').forEach((n, k) => T.set(n, { backgroundColor: '#CE3824' }, s + 2.4 + k * 0.5));
    fadeStagger($(id, 'chip'), s + 1.8, 0.1);
  }
  {
    const id = 'cloud-infrastructure';
    const s = at(id);
    stagger($(id, 'unit'), s + 0.5, 0.18, { opacity: 0, x: -40 }, { opacity: 1, x: 0 });
    fromTo(
      $(id, 'shield'),
      { opacity: 0, scale: 0.6, transformOrigin: '50% 50%' },
      { opacity: 1, scale: 1, duration: 0.6 },
      s + 1.4,
    );
    fadeStagger($(id, 'chip'), s + 1.8, 0.1);
  }
  fromTo($('approach', 'ring'), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 3.6, ease: IN_OUT }, at('approach') + 0.6);
  fromTo($('industries', 'orbit'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.08 }, at('industries') + 0.3);
  {
    const id = 'contact';
    const s = at(id);
    fromTo($(id, 'wordmark'), { opacity: 0, y: 160 }, { opacity: 1, y: 0, duration: 1.2 }, s + 1.0);
    fromTo($(id, 'contact-line'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, s + 1.6);
  }

  let killed = false;
  const ready = (async () => {
    let slice = performance.now();
    for (const job of queue) {
      if (killed) return;
      job();
      if (performance.now() - slice > 8) {
        await yieldToMain();
        slice = performance.now();
      }
    }
    // Make sure the timeline spans the whole clock.
    tl.set({}, {}, TOTAL);
  })();

  // Per-frame style writes skip values that have not changed.
  const written = new WeakMap<HTMLElement, Record<string, string>>();
  const put = (el: HTMLElement, prop: string, value: string) => {
    let rec = written.get(el);
    if (!rec) written.set(el, (rec = {}));
    if (rec[prop] === value) return;
    rec[prop] = value;
    el.style.setProperty(prop, value);
  };

  // Per-frame effects ----------------------------------------------------------
  const mark = root.querySelector<HTMLElement>('[data-mark]')!;
  const layer = (n: string) => mark.querySelector<HTMLElement>(`[data-layer="${n}"]`)!;
  const Lo = layer('outer');
  const La = layer('arc');
  const Lu = layer('upper');
  const Ll = layer('lower');
  const darkImgs = Array.from(mark.querySelectorAll<HTMLElement>('[data-dark]'));

  const timing = (id: string) => TIMINGS[idx(id)];
  const S1 = timing('who-we-are').start;
  const D1 = timing('who-we-are').dur;
  const S7 = timing('approach').start;
  const D7 = timing('approach').dur;
  const S9 = timing('values').start;

  const stages = chapters.find((c) => c.id === 'approach')?.stages ?? [];
  const industries = chapters.find((c) => c.id === 'industries')?.industries ?? [];
  const values = chapters.find((c) => c.id === 'values')?.values ?? [];

  /** In reduced motion, cycling chapters step through items with scroll instead of time. */
  const pick = (n: number, timed: number, i: number) =>
    ctx.reduced && chapterAt(clockT) === i ? clamp(Math.floor(ctx.local * n), 0, n - 1) : timed;

  let clockT = 0;
  const widths = new Map<HTMLElement, number>();

  const ai = sceneOf('ai-automation');
  const dots = all(ai, 'typing-dot');
  const cloud = sceneOf('cloud-infrastructure');
  const leds = all(cloud, 'led');
  const ap = sceneOf('approach');
  const apRing = one(ap, 'ring');
  const apNodes = all(ap, 'stage-node');
  const apLabels = all(ap, 'stage-label');
  const apTitle = one(ap, 'stage-title');
  const apText = one(ap, 'stage-text');
  const ind = sceneOf('industries');
  const orbit = all(ind, 'orbit');
  const indTitle = one(ind, 'industry-title');
  const indCount = one(ind, 'industry-count');
  const indText = one(ind, 'industry-text');
  const val = sceneOf('values');
  const valItems = all(val, 'value');
  const valLabel = one(val, 'value-label');
  const valSegs = all(val, 'value-seg');

  let apK = -1;
  let indK = -1;
  let valK = -1;

  const special: Record<number, (lt: number) => void> = {
    5: (lt) => {
      dots.forEach((d, k) => put(d, 'opacity', (0.4 + 0.6 * Math.abs(Math.sin(lt * 6 - k * 0.8))).toFixed(3)));
    },
    6: (lt) => {
      leds.forEach((l, k) => {
        const on = lt > 1.2 + (k % 3) * 0.15;
        const blinkOff = k % 3 === 2 && Math.sin(lt * 9 + k) > 0.3;
        put(l, 'background-color', on && !blinkOff ? LED_ON : LED_OFF);
      });
    },
    7: (lt) => {
      const p = easeInOut(seg(lt, 0.6, 4.2));
      const k = pick(6, clamp(Math.floor(p * 6 - 0.0001), 0, 5), 7);
      if (ctx.reduced) put(apRing, 'stroke-dashoffset', String(100 * (1 - (k + 1) / 6)));
      apNodes.forEach((n, j) => n.toggleAttribute('data-on', j <= k));
      apLabels.forEach((n, j) => n.toggleAttribute('data-on', j === k));
      if (k !== apK && stages[k]) {
        apK = k;
        apTitle.textContent = `Stage ${String(k + 1).padStart(2, '0')} — ${stages[k].name}`;
        apText.textContent = stages[k].text;
      }
    },
    8: (lt) => {
      const rot = ctx.reduced ? 0 : lt * 9;
      const k = pick(10, clamp(Math.floor((lt - 0.6) / 0.34), 0, 9), 8);
      orbit.forEach((o, j) => {
        const a = ((-90 + j * 36 + rot) * Math.PI) / 180;
        const x = 390 + 245 * Math.cos(a);
        const y = 310 + 245 * Math.sin(a);
        const left = Math.cos(a) < 0;
        let w = widths.get(o);
        if (w === undefined) {
          w = o.offsetWidth || 14;
          widths.set(o, w);
        }
        put(o, 'flex-direction', left ? 'row-reverse' : 'row');
        put(o, 'transform', `translate(${(left ? x - w + 7 : x - 7).toFixed(1)}px, ${(y - 14).toFixed(1)}px)`);
        o.toggleAttribute('data-on', j === k);
      });
      if (k !== indK && industries[k]) {
        indK = k;
        indTitle.textContent = industries[k].name;
        indCount.textContent = `${k + 1} of ${industries.length}`;
        indText.textContent = industries[k].text;
      }
    },
    9: (lt) => {
      const k = pick(6, clamp(Math.floor((lt - 0.8) / 0.68), 0, 5), 9);
      valItems.forEach((v, j) => {
        const f = j === k ? (ctx.reduced ? 1 : easeOut(seg(lt - 0.8 - k * 0.68, 0, 0.3))) : 0;
        put(v, 'opacity', f.toFixed(3));
        put(v, 'transform', `translateY(${((1 - f) * 18).toFixed(2)}px)`);
      });
      valSegs.forEach((sgm, j) => sgm.toggleAttribute('data-on', j === k));
      if (k !== valK) {
        valK = k;
        valLabel.textContent = `Core value ${k + 1} of ${values.length}`;
      }
    },
  };

  let lastChrome = '';

  function update(t: number) {
    clockT = t;
    const mode = ctx.mode;

    // Mark position and size --------------------------------------------------
    const [x, y, size, op] = interpKeys(MARK_KEYS[mode], t);
    const base = MARK_BASE[mode];
    const scale = size / base;
    put(mark, 'transform', `translate(${(x - size / 2).toFixed(2)}px, ${(y - size / 2).toFixed(2)}px) scale(${scale.toFixed(4)})`);
    put(mark, 'opacity', String(op));

    // Mark layers ---------------------------------------------------------------
    // Intro: arcs swing in from ±140°, sphere halves slide together.
    const a1 = ctx.reduced ? 1 : easeOut(seg(t, 0.1, 1.3));
    const a2 = ctx.reduced ? 1 : easeOut(seg(t, 0.3, 1.5));
    const a3 = ctx.reduced ? 1 : easeOut(seg(t, 0.5, 1.6));
    // Who we are: the layers separate.
    const sep = easeInOut(seg(t, S1 + 0.2, S1 + 1.2)) * (1 - easeInOut(seg(t, S1 + D1 - 0.5, S1 + D1 + 0.3)));
    // Approach: outer arc −90°, red arc +180° over the chapter.
    const rot7 = easeInOut(seg(t, S7, S7 + D7));
    // Values: arcs drift slowly in opposite directions.
    const v9 = chapterWindow(t, 9) * Math.max(0, t - S9);
    // Division chapters: the division's layer stays, the others dim to 18 %.
    const dim = (i: number, keep: boolean) => 1 - 0.82 * chapterWindow(t, i) * (keep ? 0 : 1);
    const oOuter = a1 * dim(3, false) * dim(4, false) * dim(5, false) * dim(6, true);
    const oArc = a2 * dim(3, true) * dim(4, false) * dim(5, false) * dim(6, false);
    const oUpper = a3 * dim(3, false) * dim(4, false) * dim(5, true) * dim(6, false);
    const oLower = a3 * dim(3, false) * dim(4, true) * dim(5, false) * dim(6, false);
    const pulse = 1 + 0.04 * Math.sin(t * 6) * chapterWindow(t, 5);

    const n = (v: number, d = 3) => v.toFixed(d);
    put(Lo, 'transform', `translate(${n(-5.9 * sep)}%, ${n(4.9 * sep)}%) rotate(${n(-140 * (1 - a1) - 90 * rot7 + v9 * 22, 2)}deg)`);
    put(Lo, 'opacity', n(oOuter));
    put(La, 'transform', `translate(${n(-2.9 * sep)}%, 0%) rotate(${n(140 * (1 - a2) + 180 * rot7 - v9 * 16, 2)}deg)`);
    put(La, 'opacity', n(oArc));
    put(Lu, 'transform', `translate(${n(14 * (1 - a3) + 4.9 * sep)}%, ${n(-12 * (1 - a3) - 3.9 * sep)}%) scale(${n(pulse, 4)})`);
    put(Lu, 'opacity', n(oUpper));
    put(Ll, 'transform', `translate(${n(-12 * (1 - a3) - 1 * sep)}%, ${n(12 * (1 - a3) + 2.9 * sep)}%)`);
    put(Ll, 'opacity', n(oLower));

    // Dark chapters (or the dark theme) crossfade to the dark-* layers.
    const dk = ctx.themeDark ? 1 : darkAt(t);
    darkImgs.forEach((im) => put(im, 'opacity', n(dk)));

    // Soft red glow: peaks as the sphere closes, and on DE / AI / Values.
    const g =
      14 * a3 * (1 - seg(t, S1, S1 + 0.6)) +
      22 * chapterWindow(t, 5) +
      12 * chapterWindow(t, 9) +
      8 * chapterWindow(t, 3);
    put(mark, 'filter', g > 0.5 ? `drop-shadow(0 0 ${(g / scale).toFixed(1)}px rgba(206,56,36,.45))` : 'none');

    // Chapter specials (only while the scene is on screen) --------------------
    TIMINGS.forEach((c, i) => {
      const fn = special[i];
      if (!fn) return;
      if (t < c.start - 0.35 || (i !== LAST && t > c.start + c.dur + 0.35)) return;
      fn(t - c.start);
    });

    // Chrome (nav, footer, background) -----------------------------------------
    const ci = chapterAt(t);
    const dark = dk > 0.5;
    const key = `${ci}|${dark}`;
    if (key !== lastChrome) {
      lastChrome = key;
      onChrome({ ci, dark });
    }
  }

  return {
    timeline: tl,
    /** Resolves once every tween has been added (built in short slices). */
    ready,
    /** Render the story at clock time t. */
    seek(t: number) {
      tl.time(t, false);
      update(t);
    },
    /** Re-measure after resize, font load or a composition (desktop/mobile) change. */
    refresh() {
      widths.clear();
      update(clockT);
    },
    /** Undo everything the timeline wrote and stop building. */
    revert() {
      killed = true;
      tl.revert();
    },
  };
}
