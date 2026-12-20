'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { contact, phoneHref, site } from '@/content';
import { CloseIcon, CopyIcon, MailIcon, PhoneIcon, SendIcon, TickIcon } from '../icons';

/** "Talk to us": email and phone with Copy buttons, plus a "Start a project" CTA. */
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
      className="above-fab fixed right-5 z-[91] mob:right-4 w-[min(360px,calc(100vw-32px))] rounded-[18px] border border-transparent bg-ui-surface p-5 text-sm text-ui-ink shadow-[0_18px_48px_rgba(11,27,43,.22)] dark:border-ui-line mob:bottom-auto mob:below-topbar"
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-2.5 top-2.5 flex size-10 items-center justify-center rounded-lg text-ui-muted hover:text-ui-ink"
      >
        <CloseIcon />
      </button>
      <h2 id="talk-title" className="m-0 mb-1 font-display text-[21px] font-semibold leading-[1.2]">
        {t.title}
      </h2>
      <p className="m-0 mb-3.5 leading-[1.45] text-ui-muted">{t.line}</p>
      <CopyRow icon={<MailIcon size={17} />} label={t.emailLabel} display={contact.email} value={contact.email} href={`mailto:${contact.email}`} />
      <CopyRow icon={<PhoneIcon size={17} />} label={t.phoneLabel} display={contact.phone} value={contact.phone} href={phoneHref} />
      <button
        type="button"
        onClick={onStartProject}
        className="mt-3 flex h-[46px] w-full items-center justify-center gap-2.5 rounded-full bg-ui-primary font-semibold text-ui-on-primary hover:bg-ui-primary-hover"
      >
        <SendIcon />
        {t.cta}
      </button>
    </div>
  );
}

function CopyRow({
  icon,
  label,
  display,
  value,
  href,
}: {
  icon: ReactNode;
  label: string;
  display: string;
  value: string;
  href: string;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const id = setTimeout(() => setState('idle'), 1600);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <div className="flex items-center justify-between gap-2.5 border-t border-ui-line py-2.5">
      <span
        aria-hidden="true"
        className="flex size-8 flex-none items-center justify-center rounded-full bg-ui-accent-bg text-tcl-red"
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <b className="block text-xs font-semibold text-ui-muted">{label}</b>
        <a href={href} className="break-all text-[13px] font-medium underline-offset-2 hover:underline">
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
        className="flex h-9 flex-none items-center gap-1.5 rounded-full border border-ui-line2 bg-ui-surface px-3 text-[13px] font-semibold text-ui-ink hover:border-ui-ink"
      >
        {state === 'copied' ? <TickIcon /> : <CopyIcon />}
        <span aria-live="polite">
          {state === 'copied' ? site.talk.copied : state === 'failed' ? 'Select text' : site.talk.copy}
        </span>
        <span className="sr-only"> {label}</span>
      </button>
    </div>
  );
}
