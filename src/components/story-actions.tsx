'use client';
import { createContext, useContext } from 'react';

/** Actions shared by the stage, overlays and floating controls. Stable for the page's lifetime. */
export type StoryActions = {
  /** Scroll to chapter i (0-based). */
  go: (i: number) => void;
  toggleTalk: (opener?: HTMLElement | null) => void;
  openMenu: (opener?: HTMLElement | null) => void;
  openEnquiry: (opener?: HTMLElement | null) => void;
  /** Switch light/dark; the new theme spreads from `from` like ink. */
  toggleTheme: (from?: HTMLElement | null) => void;
};

const noop = () => {};
export const StoryActionsContext = createContext<StoryActions>({
  go: noop,
  toggleTalk: noop,
  openMenu: noop,
  openEnquiry: noop,
  toggleTheme: noop,
});

export const useStoryActions = () => useContext(StoryActionsContext);
