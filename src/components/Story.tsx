'use client';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CHAPTER_IDS } from '@/content';
import { applyTheme, currentTheme, storeTheme, storedTheme, switchTheme, type Theme } from '@/lib/theme';
import { TIMINGS, TOTAL, VH_PER_SECOND, anchorTime } from '@/story/config';
import type { Engine } from '@/story/engine';
import type { Chrome } from '@/story/timeline';
import { StoryActionsContext, type StoryActions } from './story-actions';
import { Mark } from './stage/Mark';
import { TopNav } from './stage/TopNav';
import { Footer } from './stage/Footer';
import { Overview } from './stage/scenes/Overview';
import { WhoWeAre } from './stage/scenes/WhoWeAre';
import { Consulting } from './stage/scenes/Consulting';
import { DigitalEngineering } from './stage/scenes/DigitalEngineering';
import { DataIntelligence } from './stage/scenes/DataIntelligence';
import { AiAutomation } from './stage/scenes/AiAutomation';
import { CloudInfrastructure } from './stage/scenes/CloudInfrastructure';
import { Approach } from './stage/scenes/Approach';
import { Industries } from './stage/scenes/Industries';
import { Values } from './stage/scenes/Values';
import { Contact } from './stage/scenes/Contact';
import { FloatingControls } from './overlays/FloatingControls';
import { TalkPanel } from './overlays/TalkPanel';
import { MobileMenu } from './overlays/MobileMenu';
import { EnquiryDialog } from './overlays/EnquiryDialog';

/** Scenes never re-render: the timeline owns their animated styles. */
const Scenes = memo(function Scenes() {
  return (
    <>
      <Overview />
      <WhoWeAre />
      <Consulting />
      <DigitalEngineering />
      <DataIntelligence />
      <AiAutomation />
      <CloudInfrastructure />
      <Approach />
      <Industries />
      <Values />
      <Contact />
    </>
  );
});

/**
 * One pinned full-viewport stage. Scroll progress through the tall track maps to
 * the story clock t (0 → 48.5 s); the master timeline renders the stage at t.
 */
export function Story() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const [chrome, setChrome] = useState<Chrome>({ ci: 0, dark: false });
  const [talkOpen, setTalkOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  // The real theme is on <html> from the head script; synced after hydration.
  const [themeDark, setThemeDark] = useState(false);

  // --- Story engine (GSAP + ScrollTrigger + Lenis), loaded after hydration ------
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    let cancelled = false;
    let api: Engine | null = null;
    import('@/story/engine').then(({ startStory }) => {
      if (cancelled) return;
      api = startStory({ track, stage, onChrome: setChrome });
      engine.current = api;
    });
    return () => {
      cancelled = true;
      engine.current = null;
      api?.destroy();
    };
  }, []);

  // --- Theme: sync with the head script's choice, and follow the system setting
  // until the visitor picks one with the toggle ---------------------------------
  useEffect(() => {
    setThemeDark(currentTheme() === 'dark');
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onSystem = () => {
      if (storedTheme()) return;
      const next: Theme = mq.matches ? 'dark' : 'light';
      applyTheme(next);
      setThemeDark(next === 'dark');
      engine.current?.setThemeDark(next === 'dark');
    };
    mq.addEventListener('change', onSystem);
    return () => mq.removeEventListener('change', onSystem);
  }, []);

  // --- Fetch the dark mark layers once the page is idle (or a dark chapter shows):
  // html.dark-ready switches on their CSS backgrounds --------------------------
  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains('dark-ready')) return;
    const ready = () => root.classList.add('dark-ready');
    if (chrome.dark) return ready();
    const hasIdle = typeof window.requestIdleCallback === 'function';
    let id: number | undefined;
    const schedule = () => {
      id = hasIdle ? window.requestIdleCallback(ready, { timeout: 4000 }) : window.setTimeout(ready, 2000);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      if (id === undefined) return;
      if (hasIdle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [chrome.dark]);

  // --- Overlays -----------------------------------------------------------------
  const restoreFocus = () => {
    const el = opener.current;
    opener.current = null;
    if (el && document.contains(el)) requestAnimationFrame(() => el.focus());
  };

  const closeTalk = useCallback(() => {
    setTalkOpen(false);
    restoreFocus();
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    engine.current?.lockScroll(false);
  }, []);

  const closeEnquiry = useCallback(() => {
    setEnquiryOpen(false);
    engine.current?.lockScroll(false);
    restoreFocus();
  }, []);

  const actions = useMemo<StoryActions>(
    () => ({
      go: (i) => {
        // Before the engine has loaded, fall back to a native jump to the anchor.
        if (engine.current) engine.current.go(i);
        else document.getElementById(CHAPTER_IDS[i])?.scrollIntoView();
      },
      toggleTalk: (el) => {
        setTalkOpen((open) => {
          if (!open) opener.current = el ?? null;
          return !open;
        });
      },
      openMenu: (el) => {
        opener.current = el ?? null;
        engine.current?.lockScroll(true);
        setMenuOpen(true);
      },
      openEnquiry: (el) => {
        opener.current = el ?? opener.current;
        setTalkOpen(false);
        engine.current?.lockScroll(true);
        setEnquiryOpen(true);
      },
      toggleTheme: (from) => {
        const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
        storeTheme(next);
        // Everything must be in the DOM before the view transition snapshots it.
        switchTheme(from ?? null, () =>
          flushSync(() => {
            applyTheme(next);
            setThemeDark(next === 'dark');
            engine.current?.setThemeDark(next === 'dark');
          }),
        );
      },
    }),
    [],
  );

  // Escape closes the "Talk to us" panel (dialogs handle Escape natively).
  useEffect(() => {
    if (!talkOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTalk();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [talkOpen, closeTalk]);

  const { ci, dark } = chrome;

  return (
    <StoryActionsContext.Provider value={actions}>
      <main>
        <div ref={trackRef} className="relative" style={{ height: `${TOTAL * VH_PER_SECOND + 100}vh` }}>
          {/* Chapter anchors: each lands 1 s into its chapter, after the entrance. */}
          {CHAPTER_IDS.map((id, i) => (
            <div
              key={id}
              id={id}
              aria-hidden="true"
              className="absolute left-0 size-px"
              style={{ top: `${anchorTime(i) * VH_PER_SECOND}vh` }}
            />
          ))}
          <div
            className="sticky top-0 h-screen overflow-hidden transition-colors duration-[400ms] supports-[height:100dvh]:h-dvh"
            style={{ backgroundColor: TIMINGS[ci].bg }}
          >
            <div
              ref={stageRef}
              className="stage absolute left-0 top-0 h-[810px] w-[1440px] overflow-hidden mob:h-[844px] mob:w-[390px]"
            >
              {/* Nav first in the DOM so keyboard focus starts there; z-index keeps it on top. */}
              <TopNav ci={ci} dark={dark} talkOpen={talkOpen} themeDark={themeDark} />
              <Scenes />
              <Mark />
              <Footer ci={ci} dark={dark} />
            </div>
          </div>
        </div>
      </main>
      <FloatingControls ci={ci} talkOpen={talkOpen} />
      <TalkPanel open={talkOpen} onClose={closeTalk} onStartProject={() => actions.openEnquiry(opener.current)} />
      <MobileMenu open={menuOpen} onClose={closeMenu} ci={ci} />
      <EnquiryDialog open={enquiryOpen} onClose={closeEnquiry} />
    </StoryActionsContext.Provider>
  );
}
