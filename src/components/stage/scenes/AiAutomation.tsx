import { chapterById } from '@/content';
import { TIMINGS } from '@/story/config';
import { Card, CheckRows, Copy, Scene, TechChips, VisualBox, abs } from '../primitives';

const FLOW_TOPS = [90, 210, 330];
const CONNECTOR_TOPS = [148, 268];

/** Example chat and flow — an illustration, labelled "Example". */
export function AiAutomation() {
  const c = chapterById('ai-automation');
  const [ask, reply] = c.exampleChat ?? [];
  const label = `Example chat. Request: “${ask}” Reply: “${reply}” Flow: ${(c.flow ?? []).join(', then ')}.`;
  return (
    <Scene index={5} chapter={c} bg={TIMINGS[5].bg} dark>
      <Copy chapter={c} dark />
      <VisualBox label={label}>
        <div className="absolute left-[30px] top-20 h-[340px] w-[420px] rounded-2xl border border-tcl-darkBorder bg-tcl-darkSurface p-4 text-white shadow-[0_20px_50px_rgba(11,27,43,.12)]">
          <div className="mb-3.5 flex items-center gap-2 border-b border-[#24405A] pb-3 text-sm">
            <span className="size-3 flex-none rounded-full bg-tcl-red" />
            <b>Assistant</b>
            <small className="ml-auto text-xs text-[#8FA3B6] mob:text-[24px] mob:font-semibold">Example</small>
          </div>
          <div
            data-a="msg-user"
            className="mb-3 ml-auto max-w-[310px] rounded-[14px] rounded-br-[4px] bg-tcl-red px-3.5 py-3 text-sm leading-[1.45]"
          >
            {ask}
          </div>
          <div data-a="typing" className="mb-3 hidden w-[62px] gap-[5px] rounded-[14px] bg-[#263C78] px-3.5 py-3">
            {[0, 1, 2].map((k) => (
              <i key={k} data-a="typing-dot" className="size-[7px] rounded-full bg-[#9FB3C6]" />
            ))}
          </div>
          <div
            data-a="msg-reply"
            className="mb-3 max-w-[310px] rounded-[14px] rounded-bl-[4px] bg-[#263C78] px-3.5 py-3 text-sm leading-[1.45]"
          >
            {reply}
          </div>
        </div>
        {c.flow?.map((step, k) => (
          <div
            key={step}
            data-a="flow"
            className="absolute flex h-[62px] w-[200px] items-center gap-3 rounded-[14px] border border-tcl-darkBorder bg-tcl-darkSurface px-4 text-sm text-white"
            style={abs(500, FLOW_TOPS[k])}
          >
            <span
              data-a="flow-num"
              className="flex size-7 flex-none items-center justify-center rounded-full bg-[#2C4180] text-[13px] font-bold"
            >
              {k + 1}
            </span>
            <b>{step}</b>
          </div>
        ))}
        {CONNECTOR_TOPS.map((top) => (
          <div key={top} className="absolute h-[54px] w-0.5 bg-[#36546F]" style={abs(560, top)} />
        ))}
        <TechChips items={c.chips} left={30} dark />
      </VisualBox>
      {c.card && (
        <Card title={c.card.title}>
          <CheckRows rows={c.card.rows} />
        </Card>
      )}
    </Scene>
  );
}
