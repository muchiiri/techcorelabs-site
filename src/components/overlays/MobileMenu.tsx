'use client';
import { useEffect, useRef } from 'react';
import { chapterName, chapterNumber, chapters } from '@/content';
import { ChapterLink } from '../ChapterLink';
import { CloseIcon } from '../icons';

/** Full-screen navy chapter menu. Native <dialog>: Escape closes it and focus is trapped. */
export function MobileMenu({ open, onClose, ci }: { open: boolean; onClose: () => void; ci: number }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>('a')?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label="Chapters"
      onClose={onClose}
      data-lenis-prevent
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none flex-col overflow-auto bg-tcl-navy p-6 text-white open:flex"
    >
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="flex size-11 items-center justify-center self-end rounded-lg"
      >
        <CloseIcon size={24} />
      </button>
      <nav aria-label="Chapters">
        <ol className="m-0 list-none p-0">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <ChapterLink
                to={c.id}
                onNavigate={onClose}
                aria-current={i === ci ? 'location' : undefined}
                className="flex min-h-11 items-center gap-4 border-b border-tcl-darkBorder py-[11px] font-display text-[21px] font-medium leading-[1.2] aria-[current]:text-tcl-mist"
              >
                <span className="w-7 tabular-nums">{chapterNumber(i)}</span>
                {chapterName(c)}
              </ChapterLink>
            </li>
          ))}
        </ol>
      </nav>
    </dialog>
  );
}
