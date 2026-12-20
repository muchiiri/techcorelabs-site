'use client';
import type { ReactNode } from 'react';
import { chapterById, contact, phoneHref, site } from '@/content';
import { LAST, TIMINGS } from '@/story/config';
import { cn } from '@/lib/cn';
import { MailIcon, PhoneIcon, SendIcon } from '../../icons';
import { useStoryActions } from '../../story-actions';
import { Eyebrow, Scene, btn } from '../primitives';

/** One contact method: red icon badge, small label, and the address as a link. */
function ContactItem({ icon, label, href, children }: { icon: ReactNode; label: string; href: string; children: ReactNode }) {
  return (
    <a href={href} className="group flex items-center gap-3 rounded-full pr-2 text-left">
      <span
        aria-hidden="true"
        className="flex size-9 flex-none items-center justify-center rounded-full bg-ui-accent-bg text-tcl-red transition-transform group-hover:scale-110 mob:size-8"
      >
        {icon}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ui-muted">{label}</span>
        <span className="text-sm font-semibold text-ui-ink underline-offset-2 group-hover:underline mob:text-[13px]">
          {children}
        </span>
      </span>
    </a>
  );
}

export function Contact() {
  const c = chapterById('contact');
  const [primary, secondary] = c.ctas ?? [];
  const { openEnquiry } = useStoryActions();
  return (
    <Scene index={LAST} chapter={c} bg={TIMINGS[LAST].bg}>
      <div
        data-a="copy"
        className="absolute inset-x-0 top-[280px] z-10 flex flex-col items-center gap-[18px] text-center mob:top-[250px] mob:px-6"
      >
        <Eyebrow>{c.eyebrow}</Eyebrow>
        <h2 id={`h-${c.id}`} className="display m-0 max-w-[900px] text-[64px] mob:text-[36px]">
          {c.h1}
        </h2>
        <div className="flex flex-wrap gap-3 mob:flex-col mob:items-center">
          <button
            type="button"
            className={cn(btn.base, btn.primary, 'gap-2.5')}
            onClick={(e) => openEnquiry(e.currentTarget)}
          >
            <SendIcon />
            {primary}
          </button>
          <a className={cn(btn.base, btn.secondary, 'gap-2.5')} href={phoneHref}>
            <PhoneIcon size={18} />
            {secondary}
            <span className="sr-only"> on {contact.phone}</span>
          </a>
        </div>
      </div>
      <div
        data-a="contact-line"
        className="absolute inset-x-12 top-[552px] z-10 flex justify-center border-t border-ui-line2 pt-3.5 mob:inset-x-6 mob:top-[548px] mob:pt-3"
      >
        {/* On mobile the two rows stack, left-aligned to each other, centred as a block. */}
        <div className="flex gap-12 mob:flex-col mob:gap-2">
          <ContactItem icon={<MailIcon size={18} />} label={site.talk.emailLabel} href={`mailto:${contact.email}`}>
            {contact.email}
          </ContactItem>
          <ContactItem icon={<PhoneIcon size={18} />} label={site.talk.phoneLabel} href={phoneHref}>
            {contact.phone}
          </ContactItem>
        </div>
      </div>
      <div data-a="wordmark" className="absolute inset-x-0 top-[632px] z-10 text-center mob:top-[660px]">
        {(['', '-reversed'] as const).map((tone) => (
          <img
            key={tone}
            src={`/img/logo/wordmark-o${tone}-2400.webp`}
            srcSet={`/img/logo/wordmark-o${tone}-800.webp 800w, /img/logo/wordmark-o${tone}-2400.webp 2400w`}
            sizes="(max-width: 699.98px) 400px, 1200px"
            width={2400}
            height={275}
            alt="Tech Core Labs"
            loading="lazy"
            decoding="async"
            className={cn(
              'mx-auto h-auto w-[980px] mob:w-[330px]',
              tone ? 'hidden dark:block' : 'block dark:hidden',
            )}
          />
        ))}
      </div>
    </Scene>
  );
}
