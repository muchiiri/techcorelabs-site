import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, Copy, Scene, SrOnly, VisualBox, abs } from '../primitives';

// Six numbered nodes around a ring centred at (390,310), r = 250, starting at the top.
const NODES = Array.from({ length: 6 }, (_, k) => {
  const a = ((-90 + k * 60) * Math.PI) / 180;
  return { x: +(390 + 250 * Math.cos(a)).toFixed(1), y: +(310 + 250 * Math.sin(a)).toFixed(1) };
});
const LABELS: Array<[left: number, top: number, align: 'center' | 'left' | 'right']> = [
  [315, 14, 'center'],
  [631, 175, 'left'],
  [631, 425, 'left'],
  [315, 576, 'center'],
  [-1, 425, 'right'],
  [-1, 175, 'right'],
];

export function Approach() {
  const c = chapterById('approach');
  const stages = c.stages ?? [];
  return (
    <Scene index={7} chapter={c} bg={TIMINGS[7].bg}>
      <Copy chapter={c} />
      <VisualBox>
        <svg className="absolute left-0 top-0" width="760" height="600" viewBox="0 0 760 600">
          <circle cx="390" cy="310" r="250" fill="none" className="stroke-ui-line2" strokeWidth="3" />
          <circle
            data-a="ring"
            cx="390"
            cy="310"
            r="250"
            fill="none"
            stroke="#CE3824"
            strokeWidth="4"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset="100"
            transform="rotate(-90 390 310)"
          />
          {NODES.map((n, k) => (
            <g key={k} data-a="stage-node" className="group">
              <circle
                cx={n.x}
                cy={n.y}
                r="13"
                strokeWidth="3"
                className="fill-ui-surface stroke-ui-ring group-data-on:fill-tcl-red group-data-on:stroke-tcl-red"
              />
              <text
                x={n.x}
                y={n.y + 4.5}
                textAnchor="middle"
                className="fill-ui-muted text-[13px] font-bold group-data-on:fill-white"
              >
                {k + 1}
              </text>
            </g>
          ))}
        </svg>
        {stages.map((s, k) => (
          <div
            key={s.name}
            data-a="stage-label"
            className="absolute w-[150px] text-sm font-semibold text-ui-muted data-on:text-ui-ink mob:hidden"
            style={abs(LABELS[k][0], LABELS[k][1], { textAlign: LABELS[k][2] })}
          >
            {s.name}
          </div>
        ))}
      </VisualBox>
      {stages[0] && (
        <Card title={`Stage 01 — ${stages[0].name}`} titleHook="stage-title" ariaHidden>
          <p data-a="stage-text" className="m-0 min-h-[63px] text-sm leading-normal text-ui-muted">
            {stages[0].text}
          </p>
        </Card>
      )}
      <SrOnly>
        <ol>
          {stages.map((s) => (
            <li key={s.name}>
              {s.name}: {s.text}
            </li>
          ))}
        </ol>
      </SrOnly>
    </Scene>
  );
}
