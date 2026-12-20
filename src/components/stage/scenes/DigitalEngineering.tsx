import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, CheckRows, Copy, Scene, TechChips, VisualBox } from '../primitives';

// Skeleton page blocks inside the browser mock-up: [left, top, width, height, radius, colour].
const BLOCKS: Array<[number, number, number, number, number, string]> = [
  [20, 16, 90, 14, 4, '#0E2233'],
  [380, 18, 180, 10, 4, '#D5DEE6'],
  [20, 64, 300, 26, 4, '#0E2233'],
  [20, 98, 240, 26, 4, '#0E2233'],
  [20, 140, 260, 10, 4, '#C6D1DB'],
  [20, 158, 210, 10, 4, '#C6D1DB'],
  [20, 186, 110, 32, 16, '#CE3824'],
  [350, 58, 210, 162, 12, '#CACEDC'],
  [20, 240, 170, 62, 10, '#E6ECF1'],
  [205, 240, 170, 62, 10, '#E6ECF1'],
  [390, 240, 170, 62, 10, '#E6ECF1'],
];

export function DigitalEngineering() {
  const c = chapterById('digital-engineering');
  return (
    <Scene index={3} chapter={c} bg={TIMINGS[3].bg}>
      <Copy chapter={c} />
      <VisualBox>
        <div
          data-a="browser"
          className="absolute left-[60px] top-[90px] h-[360px] w-[600px] overflow-hidden rounded-[14px] border border-tcl-line bg-white shadow-[0_20px_50px_rgba(11,27,43,.14)]"
        >
          <div className="flex h-[38px] items-center gap-[7px] bg-[#EEF2F5] px-3.5">
            <i className="size-2.5 rounded-full bg-[#CBD5DE]" />
            <i className="size-2.5 rounded-full bg-[#CBD5DE]" />
            <i className="size-2.5 rounded-full bg-[#CBD5DE]" />
            <span className="ml-3.5 rounded-[10px] bg-white px-3.5 py-1 text-xs text-tcl-muted">yourbusiness.com</span>
          </div>
          <div className="relative h-[322px]">
            {BLOCKS.map(([left, top, width, height, radius, background], k) => (
              <div
                key={k}
                data-a="block"
                className="absolute"
                style={{ left, top, width, height, borderRadius: radius, background }}
              />
            ))}
          </div>
        </div>
        <TechChips items={c.chips} left={60} />
      </VisualBox>
      {c.card && (
        <Card title={c.card.title}>
          <CheckRows rows={c.card.rows} />
        </Card>
      )}
    </Scene>
  );
}
