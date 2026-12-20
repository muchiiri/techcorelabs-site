import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Copy, Scene, SrOnly } from '../primitives';

/** The six values cycle with a 6-segment indicator. */
export function Values() {
  const c = chapterById('values');
  const values = c.values ?? [];
  return (
    <Scene index={9} chapter={c} bg={TIMINGS[9].bg} dark>
      <Copy chapter={c} dark />
      <div
        data-a="fadein"
        aria-hidden="true"
        className="absolute left-12 top-[330px] z-10 w-[540px] text-white mob:left-6 mob:top-[200px] mob:w-[342px]"
      >
        <div data-a="value-label" className="text-[13px] font-semibold uppercase tracking-[0.06em] text-tcl-darkMuted">
          Core value 1 of {values.length}
        </div>
        <div className="relative mt-2 h-[150px] mob:h-[120px]">
          {values.map((v, j) => (
            <div key={v.name} data-a="value" className="absolute left-0 top-0 w-full" style={{ opacity: j ? 0 : 1 }}>
              <div className="font-display text-[56px] font-semibold leading-[1.05] tracking-[-0.03em] text-tcl-mist mob:text-[36px]">
                {v.name}
              </div>
              <p className="m-0 mt-2.5 text-[17px] leading-normal text-tcl-darkMuted mob:text-[15px]">{v.text}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5">
          {values.map((v, j) => (
            <i
              key={v.name}
              data-a="value-seg"
              data-on={j === 0 ? '' : undefined}
              className="h-1 w-7 rounded-sm bg-tcl-darkBorder data-on:bg-tcl-red"
            />
          ))}
        </div>
      </div>
      <SrOnly>
        <ul>
          {values.map((v) => (
            <li key={v.name}>
              {v.name}: {v.text}
            </li>
          ))}
        </ul>
      </SrOnly>
    </Scene>
  );
}
