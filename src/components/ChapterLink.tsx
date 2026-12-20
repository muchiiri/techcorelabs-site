'use client';
import type { AnchorHTMLAttributes } from 'react';
import { chapterIndex } from '@/content';
import { useStoryActions } from './story-actions';

/** An in-page link to a chapter anchor that scrolls the story there. */
export function ChapterLink({
  to,
  onNavigate,
  ...rest
}: { to: string; onNavigate?: () => void } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { go } = useStoryActions();
  return (
    <a
      href={`#${to}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate?.();
        go(chapterIndex(to));
      }}
      {...rest}
    />
  );
}
