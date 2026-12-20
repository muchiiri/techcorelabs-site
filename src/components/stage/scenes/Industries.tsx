import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, Copy, Scene, SrOnly, VisualBox } from '../primitives';

/** 10 industry chips orbit slowly; the highlighted one cycles and the card describes it. */
export function Industries() {
  const c = chapterById('industries');
  const list = c.industries ?? [];
  return (
    <Scene index={8} chapter={c} bg={TIMINGS[8].bg}>
      <Copy chapter={c} />
      <VisualBox>
        <svg className="absolute left-0 top-0" width="760" height="600" viewBox="0 0 760 600">
          <circle cx="390" cy="310" r="245" fill="none" className="stroke-ui-line2" strokeWidth="2" strokeDasharray="4 8" />
        </svg>
        {list.map((item) => (
          <div
            key={item.name}
            data-a="orbit"
            className="group absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap"
          >
            <span className="size-3.5 flex-none rounded-full border-[3px] border-ui-surface bg-ui-strong shadow-[0_0_0_1px_var(--c-ring)] group-data-on:bg-tcl-red" />
            <span className="rounded-[14px] border border-ui-line2 bg-ui-surface px-2.5 py-1.5 text-[13px] font-semibold group-data-on:border-tcl-red mob:hidden">
              {item.name}
            </span>
          </div>
        ))}
      </VisualBox>
      {list[0] && (
        <Card
          title={list[0].name}
          titleHook="industry-title"
          tag={`1 of ${list.length}`}
          tagHook="industry-count"
          ariaHidden
        >
          <p data-a="industry-text" className="m-0 min-h-[63px] text-sm leading-normal text-ui-muted">
            {list[0].text}
          </p>
        </Card>
      )}
      <SrOnly>
        <ul>
          {list.map((i) => (
            <li key={i.name}>
              {i.name}: {i.text}
            </li>
          ))}
        </ul>
      </SrOnly>
    </Scene>
  );
}
