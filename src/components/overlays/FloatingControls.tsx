'use client';
import { site } from '@/content';
import { cn } from '@/lib/cn';
import { ArrowUp, ChatIcon } from '../icons';
import { useStoryActions } from '../story-actions';

/** Desktop only: back-to-top (after chapter 1) above the floating chat button, bottom right. */
export function FloatingControls({ ci, talkOpen }: { ci: number; talkOpen: boolean }) {
  const { go, toggleTalk } = useStoryActions();
  const showTop = ci > 0;
  return (
    <div className="above-footer fixed right-5 z-[90] flex flex-col items-end gap-3 mob:hidden">
      <button
        type="button"
        aria-label="Back to top"
        tabIndex={showTop ? undefined : -1}
        aria-hidden={showTop ? undefined : true}
        onClick={() => go(0)}
        className={cn(
          'mr-1 flex size-11 items-center justify-center rounded-full border border-ui-line2 bg-ui-surface text-ui-ink shadow-[0_6px_20px_rgba(0,0,0,.22)] transition duration-200',
          !showTop && 'pointer-events-none translate-y-2.5 opacity-0',
        )}
      >
        <ArrowUp />
      </button>
      <button
        type="button"
        aria-label={site.talk.title}
        aria-controls="talk-panel"
        aria-expanded={talkOpen}
        onClick={(e) => toggleTalk(e.currentTarget)}
        className="flex size-[52px] items-center justify-center rounded-full bg-ui-chat text-ui-on-chat shadow-[0_6px_20px_rgba(0,0,0,.22)] transition-transform hover:scale-105"
      >
        <ChatIcon />
      </button>
    </div>
  );
}
