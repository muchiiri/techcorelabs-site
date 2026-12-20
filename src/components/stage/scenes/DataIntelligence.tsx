import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, CheckRows, Copy, Scene, TechChips, VisualBox } from '../primitives';

const KPIS = [24, 174, 324];
const BARS: Array<[number, number]> = [
  [30, 90],
  [76, 130],
  [122, 110],
  [168, 170],
  [214, 150],
  [260, 210],
];

/** Illustrative dashboard only — no real figures (content.json `note`). */
export function DataIntelligence() {
  const c = chapterById('data-intelligence');
  return (
    <Scene index={4} chapter={c} bg={TIMINGS[4].bg}>
      <Copy chapter={c} />
      <VisualBox label={c.note}>
        <div
          data-a="dash"
          className="absolute left-10 top-20 h-[380px] w-[640px] rounded-2xl border border-ui-line bg-ui-surface shadow-[0_20px_50px_rgba(11,27,43,.12)]"
        >
          <div className="flex items-baseline justify-between px-6 pt-[18px] text-[15px]">
            <b>Performance overview</b>
            <span className="text-xs text-ui-muted mob:text-[24px] mob:font-semibold">Illustrative dashboard</span>
          </div>
          {KPIS.map((left) => (
            <div
              key={left}
              data-a="kpi"
              className="absolute top-[60px] h-14 w-[136px] rounded-[10px] bg-ui-sunken"
              style={{ left }}
            />
          ))}
          <div className="absolute left-6 top-[136px] h-[220px] w-[300px] border-b border-ui-line">
            {BARS.map(([left, height]) => (
              <div
                key={left}
                data-a="bar"
                className="absolute bottom-0 w-8 origin-bottom rounded-t-md bg-ui-strong"
                style={{ left, height }}
              />
            ))}
          </div>
          <svg className="absolute left-[470px] top-14" width="150" height="150" viewBox="0 0 150 150">
            <circle cx="75" cy="75" r="56" fill="none" className="stroke-ui-line" strokeWidth="18" />
            <circle
              data-a="donut"
              cx="75"
              cy="75"
              r="56"
              fill="none"
              stroke="#7D89AE"
              strokeWidth="18"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset="100"
              transform="rotate(-90 75 75)"
            />
          </svg>
          <svg className="absolute left-[350px] top-[230px]" width="270" height="130" viewBox="0 0 270 130">
            <path d="M0 129 H270" className="stroke-ui-line" />
            <path
              data-a="trend"
              d="M0 110 L45 92 L90 98 L135 64 L180 70 L225 36 L270 22"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset="100"
              fill="none"
              stroke="#CE3824"
              strokeWidth="4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <TechChips items={c.chips} left={40} />
      </VisualBox>
      {c.card && (
        <Card title={c.card.title}>
          <CheckRows rows={c.card.rows} />
        </Card>
      )}
    </Scene>
  );
}
