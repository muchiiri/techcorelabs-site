import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { cn } from '@/lib/cn';
import { Card, CheckRows, Copy, Scene, VisualBox, abs } from '../primitives';

// Where each symbol-part label sits next to the separated mark (visual-box px).
const LABELS: Array<{ part: string; left: number; top: number; dot: string }> = [
  { part: 'red inner arc', left: 90, top: 40, dot: 'border-[3px] border-tcl-red bg-ui-surface' },
  { part: 'upper sphere (core)', left: 575, top: 170, dot: 'bg-tcl-red' },
  { part: 'lower sphere', left: 560, top: 440, dot: 'bg-tcl-navy dark:bg-white' },
  { part: 'outer navy arc', left: 40, top: 520, dot: 'border-[3px] border-tcl-navy bg-ui-surface dark:border-white' },
];

export function WhoWeAre() {
  const c = chapterById('who-we-are');
  const mapping = c.symbolMapping ?? {};
  return (
    <Scene index={1} chapter={c} bg={TIMINGS[1].bg}>
      <Copy chapter={c} />
      <VisualBox>
        {LABELS.map(({ part, left, top, dot }) => {
          const [name, desc] = (mapping[part] ?? '').split(' — ');
          if (!name) return null;
          return (
            <div
              key={part}
              data-a="label"
              className="absolute flex items-start gap-2.5 rounded-xl border border-ui-line bg-ui-surface px-3.5 py-2.5 shadow-[0_8px_20px_rgba(11,27,43,.07)] mob:hidden"
              style={abs(left, top)}
            >
              <span className={cn('mt-[3px] size-3 flex-none rounded-full', dot)} />
              <div>
                <b className="block text-sm">{name}</b>
                <small className="mt-0.5 block text-xs text-ui-muted">{desc}</small>
              </div>
            </div>
          );
        })}
      </VisualBox>
      {c.card && (
        <Card title={c.card.title}>
          <CheckRows rows={c.card.rows} />
        </Card>
      )}
    </Scene>
  );
}
