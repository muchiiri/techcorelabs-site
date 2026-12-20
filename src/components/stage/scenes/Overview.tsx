import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { cn } from '@/lib/cn';
import { ChapterLink } from '../../ChapterLink';
import { Copy, Scene, btn } from '../primitives';

export function Overview() {
  const c = chapterById('overview');
  const [primary, secondary] = c.ctas ?? [];
  return (
    <Scene index={0} chapter={c} bg={TIMINGS[0].bg}>
      <Copy chapter={c} hero hideLeadOnMobile>
        <div className="flex flex-wrap gap-3 mob:absolute mob:left-0 mob:top-[500px]">
          <ChapterLink to="contact" className={cn(btn.base, btn.primary)}>
            {primary}
          </ChapterLink>
          <ChapterLink to="who-we-are" className={cn(btn.base, btn.secondary)}>
            {secondary}
          </ChapterLink>
        </div>
      </Copy>
      <ul
        data-a="fadein"
        aria-label="Services"
        className="absolute left-12 top-[650px] z-10 m-0 flex w-[620px] list-none flex-wrap gap-2 p-0 mob:left-6 mob:top-[654px] mob:w-[342px]"
      >
        {c.chips?.map((chip) => (
          <li
            key={chip}
            className="rounded-[18px] border border-ui-line2 bg-ui-surface px-3.5 py-2 text-[13px] font-semibold mob:px-2.5 mob:py-1.5 mob:text-xs"
          >
            {chip}
          </li>
        ))}
      </ul>
    </Scene>
  );
}
