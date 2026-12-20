import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, CheckRows, Copy, Scene, TechChips, VisualBox } from '../primitives';

export function CloudInfrastructure() {
  const c = chapterById('cloud-infrastructure');
  return (
    <Scene index={6} chapter={c} bg={TIMINGS[6].bg}>
      <Copy chapter={c} />
      <VisualBox>
        <div className="absolute left-[110px] top-[90px] h-[330px] w-[360px]">
          {c.rack?.map((unit, k) => (
            <div
              key={unit}
              data-a="unit"
              className="absolute left-0 flex h-[70px] w-full items-center justify-between rounded-xl bg-ui-unit px-5 text-white shadow-[0_10px_24px_rgba(11,27,43,.15)]"
              style={{ top: k * 84 }}
            >
              <span className="text-[15px] font-semibold">{unit}</span>
              <span className="flex gap-2">
                {[0, 1, 2].map((l) => (
                  <i key={l} data-a="led" className="size-2.5 rounded-full bg-[#2C4180]" />
                ))}
              </span>
            </div>
          ))}
        </div>
        <svg
          data-a="shield"
          className="absolute left-[530px] top-[170px]"
          width="140"
          height="160"
          viewBox="0 0 140 160"
        >
          <path d="M70 8 L128 30 V78 C128 116 102 142 70 154 C38 142 12 116 12 78 V30 Z" className="fill-ui-strong" />
          <rect x="48" y="74" width="44" height="34" rx="6" className="fill-ui-on-strong" />
          <path d="M56 74 V62 a14 14 0 0 1 28 0 V74" fill="none" className="stroke-ui-on-strong" strokeWidth="7" />
        </svg>
        <TechChips items={c.chips} left={110} />
      </VisualBox>
      {c.card && (
        <Card title={c.card.title}>
          <CheckRows rows={c.card.rows} />
        </Card>
      )}
    </Scene>
  );
}
