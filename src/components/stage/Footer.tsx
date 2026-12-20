'use client';
import { chapterName, chapterNumber, chapters, site, type Chapter } from '@/content';
import { LAST } from '@/story/config';
import { cn } from '@/lib/cn';
import { ArrowDown, ArrowUp } from '../icons';
import { useStoryActions } from '../story-actions';

/** Chapter label, 11-segment progress bar and Previous / Next. */
export function Footer({ ci, dark }: { ci: number; dark: boolean }) {
  const current = chapters[ci];
  return (
    <footer
      className={cn(
        'absolute inset-x-12 bottom-0 z-[60] flex h-14 items-center justify-between border-t transition-colors duration-300',
        'mob:inset-x-6 mob:h-[60px] mob:border-t-0',
        dark ? 'border-tcl-darkBorder text-white' : 'border-[#DCE3E9] text-tcl-navy',
      )}
    >
      <p className="m-0 w-[300px] whitespace-nowrap text-xs font-semibold uppercase tracking-[0.08em] mob:w-auto">
        {chapterNumber(ci)} / {chapterName(current)}
      </p>

      <div aria-hidden="true" className="flex gap-1.5 mob:absolute mob:inset-x-0 mob:top-0 mob:gap-[3px]">
        {chapters.map((c, k) => (
          <i
            key={c.id}
            className={cn(
              'block h-[3px] w-8 rounded-sm transition-colors mob:w-auto mob:flex-1',
              k === ci ? 'bg-tcl-red' : k < ci ? 'bg-[#7C8D9E]' : dark ? 'bg-tcl-darkBorder' : 'bg-[#CBD3DA]',
            )}
          />
        ))}
      </div>

      <nav aria-label="Chapter navigation" className="flex w-[300px] justify-end gap-[22px] mob:w-auto mob:gap-2">
        <Step dir="prev" target={ci > 0 ? ci - 1 : null} dark={dark} />
        <Step dir="next" target={ci < LAST ? ci + 1 : null} dark={dark} />
      </nav>
    </footer>
  );
}

function Step({ dir, target, dark }: { dir: 'prev' | 'next'; target: number | null; dark: boolean }) {
  const { go } = useStoryActions();
  const to: Chapter | null = target === null ? null : chapters[target];
  const label = dir === 'prev' ? site.footer.previous : site.footer.next;
  const className = cn(
    'flex min-h-11 items-center gap-1.5 text-[13px] font-semibold',
    'mob:size-10 mob:min-h-10 mob:justify-center mob:rounded-full mob:border',
    dark ? 'mob:border-tcl-darkBorder' : 'mob:border-[#CBD3DA]',
  );
  const content = (
    <>
      <span className="flex items-center gap-1.5 mob:hidden">
        {dir === 'prev' ? (
          <>
            <span aria-hidden="true">↑</span> {label}
          </>
        ) : (
          <>
            {label} <span aria-hidden="true">↓</span>
          </>
        )}
      </span>
      <span className="hidden mob:flex">{dir === 'prev' ? <ArrowUp /> : <ArrowDown />}</span>
    </>
  );
  // First/last chapter: a visibly dimmed, non-interactive placeholder.
  if (!to)
    return (
      <span role="link" aria-disabled="true" aria-label={`${label} chapter`} className={cn(className, 'opacity-30')}>
        {content}
      </span>
    );
  return (
    <a
      href={`#${to.id}`}
      aria-label={`${label} chapter: ${chapterName(to)}`}
      onClick={(e) => {
        e.preventDefault();
        if (target !== null) go(target);
      }}
      className={className}
    >
      {content}
    </a>
  );
}
