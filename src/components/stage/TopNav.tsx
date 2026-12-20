'use client';
import { site } from '@/content';
import { TIMINGS } from '@/story/config';
import { cn } from '@/lib/cn';
import { ChapterLink } from '../ChapterLink';
import { ChatIcon, MenuIcon } from '../icons';
import { useStoryActions } from '../story-actions';
import { Dot, btn } from './primitives';

export function TopNav({ ci, dark, talkOpen }: { ci: number; dark: boolean; talkOpen: boolean }) {
  const { toggleTalk, openMenu } = useStoryActions();
  const active = TIMINGS[ci].nav;
  return (
    <header
      className={cn(
        'absolute inset-x-0 top-0 z-[60] flex h-20 items-center justify-between px-12 transition-colors duration-300',
        'mob:h-[68px] mob:pl-5 mob:pr-3',
        dark ? 'text-white' : 'text-tcl-navy',
      )}
    >
      <ChapterLink to="overview" aria-label="Tech Core Labs — back to start" className="flex items-center rounded-lg">
        <img
          src="/img/logo/logo-horizontal-600.webp"
          width={600}
          height={130}
          alt=""
          className={cn('h-10 w-auto mob:h-8', dark ? 'hidden' : 'block')}
        />
        <img
          src="/img/logo/logo-horizontal-white-600.webp"
          width={600}
          height={130}
          alt=""
          className={cn('h-10 w-auto mob:h-8', dark ? 'block' : 'hidden')}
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

      <ChapterLink
        to="contact"
        className={cn(
          btn.base,
          btn.small,
          dark ? 'bg-white text-tcl-navy hover:bg-tcl-mist' : btn.primary,
          'mob:hidden',
        )}
      >
        {site.navCta}
      </ChapterLink>

      <div className="hidden gap-1 mob:flex">
        <button
          type="button"
          aria-label={site.talk.title}
          aria-controls="talk-panel"
          aria-expanded={talkOpen}
          onClick={(e) => toggleTalk(e.currentTarget)}
          className="flex size-11 items-center justify-center rounded-lg"
        >
          <ChatIcon size={22} />
        </button>
        <button
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={(e) => openMenu(e.currentTarget)}
          className="flex size-11 items-center justify-center rounded-lg"
        >
          <MenuIcon />
        </button>
      </div>
    </header>
  );
}
