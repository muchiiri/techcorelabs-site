'use client';
import { site } from '@/content';
import { TIMINGS } from '@/story/config';
import { cn } from '@/lib/cn';
import { ChapterLink } from '../ChapterLink';
import { ChatIcon, MenuIcon } from '../icons';
import { useStoryActions } from '../story-actions';
import { Dot, btn } from './primitives';
import { SiteSearch } from './SiteSearch';
import { ThemeToggle } from './ThemeToggle';

/**
 * Top bar. `dark` is true on dark chapters and in the dark theme (white text);
 * the `dark:` classes cover the dark theme before the story engine has loaded.
 */
export function TopNav({
  ci,
  dark,
  talkOpen,
  themeDark,
}: {
  ci: number;
  dark: boolean;
  talkOpen: boolean;
  themeDark: boolean;
}) {
  const { toggleTalk, openMenu, toggleTheme } = useStoryActions();
  const active = TIMINGS[ci].nav;
  return (
    <header
      className={cn(
        'absolute inset-x-0 top-0 z-[60] flex h-20 items-center justify-between px-12 transition-colors duration-300',
        'mob:h-[68px] mob:pl-5 mob:pr-3',
        dark ? 'text-white' : 'text-ui-ink dark:text-white',
      )}
    >
      <ChapterLink to="overview" aria-label="Tech Core Labs — back to start" className="flex items-center rounded-lg">
        <img
          src="/img/logo/logo-horizontal-600.webp"
          width={600}
          height={130}
          alt=""
          className={cn('h-10 w-auto mob:h-8', dark ? 'hidden' : 'block dark:hidden')}
        />
        <img
          src="/img/logo/logo-horizontal-white-600.webp"
          width={600}
          height={130}
          alt=""
          className={cn('h-10 w-auto mob:h-8', dark ? 'block' : 'hidden dark:block')}
        />
      </ChapterLink>

      <nav aria-label="Main" className="flex gap-7 mob:hidden">
        {site.nav.map((item, k) => (
          <ChapterLink
            key={item.label}
            to={item.chapter}
            aria-current={k === active ? 'location' : undefined}
            className={cn(
              'flex min-h-11 items-center gap-1.5 text-sm font-medium transition-opacity',
              k === active ? 'opacity-100' : 'opacity-75 hover:opacity-100',
            )}
          >
            {k === active && <Dot />}
            {item.label}
          </ChapterLink>
        ))}
      </nav>

      <div className="flex items-center gap-2 mob:gap-1">
        <SiteSearch onDark={dark} />
        <ThemeToggle dark={themeDark} onDark={dark} onToggle={toggleTheme} />
        <ChapterLink
          to="contact"
          className={cn(
            btn.base,
            btn.small,
            'ml-2',
            dark ? 'bg-white text-tcl-navy hover:bg-tcl-mist' : btn.primary,
            'mob:hidden',
          )}
        >
          {site.navCta}
        </ChapterLink>
        <button
          type="button"
          aria-label={site.talk.title}
          aria-controls="talk-panel"
          aria-expanded={talkOpen}
          onClick={(e) => toggleTalk(e.currentTarget)}
          className="hidden size-11 items-center justify-center rounded-lg mob:flex"
        >
          <ChatIcon size={22} />
        </button>
        <button
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={(e) => openMenu(e.currentTarget)}
          className="hidden size-11 items-center justify-center rounded-lg mob:flex"
        >
          <MenuIcon />
        </button>
      </div>
    </header>
  );
}
