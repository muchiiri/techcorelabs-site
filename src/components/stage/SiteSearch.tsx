'use client';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { chapterNumber, site } from '@/content';
import { search, type SearchResult } from '@/lib/search';
import { cn } from '@/lib/cn';
import { CloseIcon, SearchIcon } from '../icons';
import { useStoryActions } from '../story-actions';

/**
 * Header search. Opening it rolls the magnifier along the bar, unrolling a red line
 * behind it, then the field slides out over that line (CSS in globals.css,
 * `.site-search`). Results are chapters to jump to; arrow keys + Enter pick one.
 * Shortcuts: "/" or Ctrl/⌘ + K open it, Escape closes it.
 */
export function SiteSearch({ onDark }: { onDark: boolean }) {
  const s = site.search;
  const { go } = useStoryActions();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const listId = `search-results-${uid}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const results = useMemo<SearchResult[]>(() => (open ? search(query) : []), [open, query]);
  const showList = open && query.trim().length > 0;

  const openSearch = () => {
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };
  const close = (restoreFocus = true) => {
    setOpen(false);
    setQuery('');
    setActive(0);
    if (restoreFocus) triggerRef.current?.focus();
    else inputRef.current?.blur();
  };
  const choose = (r: SearchResult | undefined) => {
    if (!r) return;
    close(false);
    go(r.chapter);
  };

  // "/" and Ctrl/⌘+K open search from anywhere (not while typing elsewhere or in a dialog).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el?.closest('input, textarea, select, [contenteditable="true"]');
      const inDialog = document.querySelector('dialog[open]');
      const shortcut = (e.key === '/' && !e.metaKey && !e.ctrlKey) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey));
      if (!shortcut || typing || inDialog) return;
      e.preventDefault();
      openSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Clicking anywhere else closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active] ?? results[0]);
    }
  };

  return (
    <div ref={rootRef} className="site-search relative size-11 flex-none" data-open={open || undefined}>
      {/* The field: revealed right-to-left behind the rolling icon. */}
      <div
        aria-hidden="true"
        className="ss-panel pointer-events-none absolute right-0 top-0 h-11 w-[300px] rounded-full border border-ui-line2 bg-ui-surface shadow-[0_8px_24px_rgba(11,27,43,.12)] mob:w-[214px]"
      />
      {/* The line the icon unrolls as it rolls along the bar. */}
      <span
        aria-hidden="true"
        className="ss-line pointer-events-none absolute bottom-[7px] right-[22px] h-0.5 w-[256px] rounded-full bg-tcl-red mob:w-[170px]"
      />
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-label={s.label}
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[active] ? `${listId}-${active}` : undefined}
        placeholder={s.placeholder}
        autoComplete="off"
        spellCheck={false}
        tabIndex={open ? 0 : -1}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onInputKey}
        className="ss-input absolute right-11 top-0 h-11 w-[212px] bg-transparent text-sm font-medium text-ui-ink outline-none placeholder:font-normal placeholder:text-ui-placeholder focus-visible:outline-none mob:w-[126px] [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="button"
        aria-label={s.close}
        tabIndex={open ? 0 : -1}
        onClick={() => close()}
        className="ss-close absolute right-0 top-0 flex size-11 items-center justify-center rounded-full text-ui-muted hover:text-ui-ink"
      >
        <CloseIcon size={18} />
      </button>
      <button
        ref={triggerRef}
        type="button"
        aria-label={s.open}
        aria-expanded={open}
        tabIndex={open ? -1 : 0}
        onClick={() => (open ? inputRef.current?.focus() : openSearch())}
        className={cn(
          // No transition utilities here: .ss-trigger's CSS transition (globals.css) carries the roll.
          'ss-trigger absolute right-0 top-0 flex size-11 items-center justify-center rounded-full',
          open ? 'text-ui-ink' : onDark ? 'hover:bg-white/10' : 'hover:bg-ui-ink/5',
        )}
      >
        <SearchIcon />
      </button>

      {showList && (
        <div
          data-lenis-prevent
          className="absolute right-0 top-[54px] w-[400px] rounded-2xl border border-ui-line bg-ui-surface p-1.5 text-ui-ink shadow-float mob:-left-[170px] mob:right-auto mob:w-[350px]"
        >
          <p className="sr-only" aria-live="polite">
            {results.length ? `${results.length} results` : s.empty}
          </p>
          {results.length ? (
            <ul id={listId} role="listbox" aria-label={s.label} className="m-0 list-none p-0">
              {results.map((r, k) => (
                <li
                  key={`${r.chapter}-${r.title}`}
                  id={`${listId}-${k}`}
                  role="option"
                  aria-selected={k === active}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => choose(r)}
                  onPointerEnter={() => setActive(k)}
                  className="flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 aria-selected:bg-ui-sunken"
                >
                  <span className="mt-0.5 flex h-6 min-w-8 flex-none items-center justify-center rounded-md bg-ui-soft text-[11px] font-bold tabular-nums text-ui-ink">
                    {chapterNumber(r.chapter)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <b className="truncate text-sm font-semibold">{r.title}</b>
                      <small className="flex-none text-[11px] font-medium text-ui-muted">{r.where}</small>
                    </span>
                    {r.text && (
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-ui-muted">
                        {r.snippet.map((run, j) =>
                          run.hit ? (
                            <mark key={j} className="rounded-sm bg-ui-accent-bg px-px font-semibold text-tcl-red">
                              {run.text}
                            </mark>
                          ) : (
                            run.text
                          ),
                        )}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p id={listId} className="m-0 px-3 py-3 text-sm text-ui-muted">
              {s.empty}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
