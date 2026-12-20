import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, CheckRows, Copy, Scene, TechChips, VisualBox } from '../primitives';

// Skeleton page blocks inside the browser mock-up: [left, top, width, height, radius, colour].
// Colours are theme variables (globals.css), so the mock-up follows light/dark.
const BLOCKS: Array<[number, number, number, number, number, string]> = [
  [20, 16, 90, 14, 4, 'var(--c-strong)'],
  [380, 18, 180, 10, 4, 'var(--c-sk-1)'],
  [20, 64, 300, 26, 4, 'var(--c-strong)'],
  [20, 98, 240, 26, 4, 'var(--c-strong)'],
  [20, 140, 260, 10, 4, 'var(--c-sk-1)'],
  [20, 158, 210, 10, 4, 'var(--c-sk-1)'],
  [20, 186, 110, 32, 16, '#CE3824'],
  [350, 58, 210, 162, 12, 'var(--c-sk-2)'],
  [20, 240, 170, 62, 10, 'var(--c-sk-3)'],
  [205, 240, 170, 62, 10, 'var(--c-sk-3)'],
  [390, 240, 170, 62, 10, 'var(--c-sk-3)'],
];

export function DigitalEngineering() {
  const c = chapterById('digital-engineering');
  return (
    <Scene index={3} chapter={c} bg={TIMINGS[3].bg}>
      <Copy chapter={c} />
      <VisualBox>
        <div
          data-a="browser"
          className="absolute left-[60px] top-[90px] h-[360px] w-[600px] overflow-hidden rounded-[14px] border border-ui-line bg-ui-surface shadow-[0_20px_50px_rgba(11,27,43,.14)]"
        >
          <div className="flex h-[38px] items-center gap-[7px] bg-ui-sunken px-3.5">
            <i className="size-2.5 rounded-full bg-ui-ring" />
            <i className="size-2.5 rounded-full bg-ui-ring" />
            <i className="size-2.5 rounded-full bg-ui-ring" />
            <span className="ml-3.5 rounded-[10px] bg-ui-surface px-3.5 py-1 text-xs text-ui-muted">yourbusiness.com</span>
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
