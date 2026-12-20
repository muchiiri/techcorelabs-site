'use client';
import { useEffect, useRef, useState } from 'react';
import { contact, site, websiteHost } from '@/content';
import { CloseIcon } from '../icons';

/** "Talk to us": email and website with Copy buttons, plus a "Start a project" CTA. */
export function TalkPanel({
  open,
  onClose,
  onStartProject,
}: {
  open: boolean;
  onClose: () => void;
  onStartProject: () => void;
}) {
  const t = site.talk;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  return (
    <div
      id="talk-panel"
      role="dialog"
      aria-labelledby="talk-title"
      hidden={!open}
      className="above-fab fixed right-5 z-[91] w-[min(340px,calc(100vw-40px))] rounded-[18px] bg-white p-5 text-sm text-tcl-navy shadow-[0_18px_48px_rgba(11,27,43,.22)] mob:bottom-auto mob:below-topbar"
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-2.5 top-2.5 flex size-10 items-center justify-center rounded-lg text-tcl-muted hover:text-tcl-navy"
      >
        <CloseIcon />
      </button>
      <h2 id="talk-title" className="m-0 mb-1 font-display text-[21px] font-semibold leading-[1.2]">
        {t.title}
      </h2>
      <p className="m-0 mb-3.5 leading-[1.45] text-tcl-muted">{t.line}</p>
      <CopyRow label={t.emailLabel} display={contact.email} value={contact.email} href={`mailto:${contact.email}`} />
      <CopyRow label={t.websiteLabel} display={websiteHost} value={contact.website} href={contact.website} />
      <button
        type="button"
        onClick={onStartProject}
        className="mt-3 flex h-[46px] w-full items-center justify-center rounded-full bg-tcl-navy font-semibold text-white hover:bg-[#1A2E63]"
      >
        {t.cta}
      </button>
    </div>
  );
}

function CopyRow({ label, display, value, href }: { label: string; display: string; value: string; href: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const id = setTimeout(() => setState('idle'), 1600);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <div className="flex items-center justify-between gap-2.5 border-t border-tcl-line py-2.5">
      <div className="min-w-0 flex-1">
        <b className="block text-xs font-semibold text-tcl-muted">{label}</b>
        <a href={href} className="break-all text-[13px] underline-offset-2 hover:underline">
          {display}
        </a>
      </div>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard
            .writeText(value)
            .then(() => setState('copied'))
            .catch(() => setState('failed'))
        }
        className="h-9 flex-none rounded-full border border-[#DCE2E8] bg-white px-3 text-[13px] font-semibold text-tcl-navy hover:border-tcl-navy"
      >
        <span aria-live="polite">
          {state === 'copied' ? site.talk.copied : state === 'failed' ? 'Select text' : site.talk.copy}
        </span>
        <span className="sr-only"> {label}</span>
      </button>
    </div>
  );
}
