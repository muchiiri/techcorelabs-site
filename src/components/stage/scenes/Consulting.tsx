import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, CheckRows, Copy, Scene, VisualBox, abs } from '../primitives';

// Four lines draw out from the centre (390,310) to nodes: left, top, right, bottom.
const NODES = [
  { x: 170, y: 310, label: [60, 328] },
  { x: 390, y: 92, label: [280, 48] },
  { x: 610, y: 310, label: [500, 328] },
  { x: 390, y: 528, label: [280, 546] },
] as const;

export function Consulting() {
  const c = chapterById('consulting');
  return (
    <Scene index={2} chapter={c} bg={TIMINGS[2].bg}>
      <Copy chapter={c} />
      <VisualBox>
        <svg className="absolute left-0 top-0" width="760" height="600" viewBox="0 0 760 600">
          {NODES.map((n) => (
            <path
              key={`l${n.x}${n.y}`}
              data-a="line"
              d={`M390 310 L${n.x} ${n.y}`}
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset="100"
              fill="none"
              className="stroke-ui-strong"
              strokeWidth="2"
            />
          ))}
          {NODES.map((n) => (
            <circle
              key={`n${n.x}${n.y}`}
              data-a="node"
              cx={n.x}
              cy={n.y}
              r="9"
              className="fill-ui-surface"
              stroke="#CE3824"
              strokeWidth="4"
            />
          ))}
        </svg>
        {c.diagramNodes?.map((label, k) => (
          <div
            key={label}
            data-a="node-label"
            className="absolute w-[220px] text-center text-sm font-semibold mob:hidden"
            style={abs(NODES[k].label[0], NODES[k].label[1])}
          >
            {label}
          </div>
        ))}
      </VisualBox>
      {c.card && (
        <Card title={c.card.title}>
          <CheckRows rows={c.card.rows} />
        </Card>
      )}
    </Scene>
  );
}
