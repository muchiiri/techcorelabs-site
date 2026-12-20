import type { CSSProperties, ReactNode } from 'react';
import type { Chapter } from '@/content';
import { cn } from '@/lib/cn';

/** Each chapter is one full-stage scene. `data-scene` / `data-i` are timeline hooks. */
export function Scene({
  index,
  chapter,
  bg,
  dark,
  children,
}: {
  index: number;
  chapter: Chapter;
  bg: string;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      data-scene
      data-i={index}
      aria-labelledby={`h-${chapter.id}`}
      className={cn('absolute inset-0 overflow-hidden', dark ? 'text-white' : 'text-ui-ink')}
      style={{ background: bg }}
    >
      {children}
    </section>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('m-0 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em]', className)}>
      <Dot />
      {children}
    </p>
  );
}

export const Dot = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn('inline-block size-1.5 flex-none rounded-full bg-tcl-red', className)} />
);

/** Headline block: eyebrow, heading and lead. Animated as one unit (`data-a="copy"`). */
export function Copy({
  chapter,
  hero,
  dark,
  children,
  hideLeadOnMobile,
}: {
  chapter: Chapter;
  hero?: boolean;
  dark?: boolean;
  children?: ReactNode;
  hideLeadOnMobile?: boolean;
}) {
  const H = hero ? 'h1' : 'h2';
  return (
    <div
      data-a="copy"
      className={cn(
        'absolute left-12 z-10 flex w-[540px] flex-col gap-[22px]',
        hero ? 'top-[130px]' : 'top-[150px]',
        'mob:left-6 mob:top-[92px] mob:w-[342px] mob:gap-3.5',
      )}
    >
      <Eyebrow className={dark ? 'text-white' : undefined}>{chapter.eyebrow}</Eyebrow>
      <H
        id={`h-${chapter.id}`}
        className={cn(
          'display m-0',
          hero ? 'text-[68px] mob:text-[44px]' : 'text-[64px] mob:text-[40px]',
          dark && 'text-white',
        )}
      >
        {chapter.h1}
      </H>
      {chapter.lead && (
        <p
          className={cn(
            'm-0 max-w-[460px] text-[17px] leading-normal mob:text-[15px]',
            dark ? 'text-tcl-darkMuted' : 'text-ui-muted',
            hideLeadOnMobile && 'mob:hidden',
          )}
        >
          {chapter.lead}
        </p>
      )}
      {children}
    </div>
  );
}

export function Card({
  title,
  tag,
  children,
  titleHook,
  tagHook,
  ariaHidden,
}: {
  title: ReactNode;
  tag?: ReactNode;
  children: ReactNode;
  titleHook?: string;
  tagHook?: string;
  ariaHidden?: boolean;
}) {
  return (
    <div
      data-a="card"
      aria-hidden={ariaHidden || undefined}
      className={cn(
        'absolute left-12 top-[500px] z-10 w-[440px] rounded-card border border-ui-line bg-ui-surface px-[22px] py-5 text-ui-ink shadow-card',
        'mob:left-6 mob:top-[592px] mob:w-[342px] mob:px-[18px] mob:py-4',
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2.5 text-[15px]">
        <b data-a={titleHook} className="font-bold">
          {title}
        </b>
        {tag !== undefined && (
          <span
            data-a={tagHook}
            className="whitespace-nowrap rounded-[10px] bg-ui-soft px-2 py-[3px] text-xs font-semibold text-ui-ink"
          >
            {tag}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function CheckRows({ rows }: { rows: string[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0 mob:gap-2">
      {rows.map((r) => (
        <li data-a="tick" key={r} className="flex items-center gap-2.5 text-sm leading-[1.35] mob:text-[13px]">
          <CheckIcon />
          <span>{r}</span>
        </li>
      ))}
    </ul>
  );
}

export const CheckIcon = () => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="flex-none text-ui-ink"
  >
    <circle cx="9" cy="9" r="8" />
    <path d="M5.5 9.2l2.3 2.3 4.7-4.8" />
  </svg>
);

/**
 * The 760×600 illustration box: at (620,130) on desktop, scaled 0.45 at (24,300) on mobile.
 * Children are positioned in its own 760×600 coordinate space.
 */
export function VisualBox({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="absolute left-[620px] top-[130px] z-[5] h-[600px] w-[760px] origin-top-left mob:left-6 mob:top-[300px] mob:scale-[0.45]"
    >
      {children}
    </div>
  );
}

/** Tech chips under an illustration (hidden on the mobile composition). */
export function TechChips({
  items,
  left,
  dark,
}: {
  items?: string[];
  left: number;
  dark?: boolean;
}) {
  if (!items?.length) return null;
  return (
    <div className="absolute top-[486px] flex w-[620px] flex-wrap gap-2 mob:hidden" style={{ left }}>
      {items.map((c) => (
        <span
          data-a="chip"
          key={c}
          className={cn(
            'rounded-2xl border px-3 py-[7px] text-[13px] font-semibold',
            dark ? 'border-tcl-darkBorder bg-tcl-darkSurface text-[#E3E6EF]' : 'border-ui-line2 bg-ui-surface text-ui-ink',
          )}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

export const btn = {
  base: 'inline-flex h-12 items-center whitespace-nowrap rounded-full px-[22px] text-[15px] font-semibold no-underline transition-colors',
  primary: 'bg-ui-primary text-ui-on-primary hover:bg-ui-primary-hover',
  secondary: 'border border-ui-field bg-ui-surface text-ui-ink hover:border-ui-ink',
  small: 'h-11 text-sm',
};

export const abs = (left: number, top: number, extra?: CSSProperties): CSSProperties => ({ left, top, ...extra });

/** Screen-reader-only text. */
export const SrOnly = ({ children }: { children: ReactNode }) => <div className="sr-only">{children}</div>;
