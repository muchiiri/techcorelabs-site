'use client';
import { chapterById, contact, websiteHost } from '@/content';
import { LAST, TIMINGS } from '@/story/config';
import { cn } from '@/lib/cn';
import { useStoryActions } from '../../story-actions';
import { Eyebrow, Scene, btn } from '../primitives';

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
            className={cn(btn.base, btn.primary)}
            onClick={(e) => openEnquiry(e.currentTarget)}
          >
            {primary}
          </button>
          <a className={cn(btn.base, btn.secondary)} href={contact.website}>
            {secondary}
          </a>
        </div>
      </div>
      <div
        data-a="contact-line"
        className="absolute inset-x-12 top-[560px] z-10 flex justify-center gap-8 border-t border-[#DCE3E9] pt-3.5 text-sm text-tcl-muted mob:inset-x-6 mob:flex-col mob:items-center mob:gap-1 mob:text-[13px]"
      >
        <span>
          Email:{' '}
          <a className="underline-offset-2 hover:underline" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </span>
        <span>
          Website:{' '}
          <a className="underline-offset-2 hover:underline" href={contact.website}>
            {websiteHost}
          </a>
        </span>
      </div>
      <div data-a="wordmark" className="absolute inset-x-0 top-[632px] z-10 text-center mob:top-[660px]">
        <img
          src="/img/logo/wordmark-o-2400.webp"
          srcSet="/img/logo/wordmark-o-800.webp 800w, /img/logo/wordmark-o-2400.webp 2400w"
          sizes="(max-width: 699.98px) 400px, 1200px"
          width={2400}
          height={275}
          alt="Tech Core Labs"
          loading="lazy"
          decoding="async"
          className="mx-auto block h-auto w-[980px] mob:w-[330px]"
        />
      </div>
    </Scene>
  );
}
