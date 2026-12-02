import Icon from "@/components/icons/Icon";
import { aggregate, ARMS, bench, METRICS, totals, type Arm, type Metric } from "@/lib/bench";

const label = (a: Arm) => bench.meta.arms?.[a] ?? a;
const show = (m: Metric, v: number | null) => (v === null ? "n/a" : m.format(v));

/** Better or worse than no skill, said with an arrow and a word, never colour alone. */
function Delta({ m, base, v }: { m: Metric; base: number | null; v: number | null }) {
  if (base === null || v === null || m.format(v) === m.format(base)) return null;
  const better = m.lowerIsBetter ? v < base : v > base;
  return (
    <span className={`ml-2 inline-flex items-center gap-0.5 text-[13px] ${better ? "text-brand" : "text-mute"}`}>
      <Icon name={v > base ? "arrow-up" : "arrow-down"} className="h-3 w-3" />
      {better ? "better" : "worse"}
    </span>
  );
}

/** Every metric in one table: median of all runs per side, the new skill last and in bold. */
export default function Metrics({ brief }: { brief?: string }) {
  const arms = ARMS.filter((a) => bench.runs.some((r) => r.arm === a));
  const cost = (a: Arm) => totals(a);
  return (
    <div className="-mx-[var(--gutter)] overflow-x-auto overscroll-x-contain px-[var(--gutter)] sm:mx-0 sm:px-0">
      <table className="w-full min-w-[560px] text-left text-[15px]">
        <thead>
          <tr className="text-[13.5px] text-mute">
            <th scope="col" className="pb-3 pr-4 font-normal">
              Median of {bench.runs.filter((r) => r.arm === "base" && (!brief || r.brief === brief)).length} runs each
            </th>
            {arms.map((a) => (
              <th key={a} scope="col" className={`pb-3 pr-4 font-normal ${a === "skill2" ? "text-ink" : ""}`}>
                {label(a)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRICS.map((m) => {
            const base = aggregate(m, "base", brief);
            return (
              <tr key={m.key} className="border-t border-ink/[0.07]">
                <th scope="row" className="py-3.5 pr-4 font-normal">
                  <span className="block text-ink">{m.label}</span>
                  <span className="block text-[13px] text-mute">{m.hint}</span>
                </th>
                {arms.map((a) => {
                  const v = aggregate(m, a, brief);
                  return (
                    <td key={a} className={`whitespace-nowrap py-3.5 pr-4 tabular-nums ${a === "skill2" ? "font-medium text-ink" : "text-ink-2"}`}>
                      {show(m, v)}
                      {a !== "base" && <Delta m={m} base={base} v={v} />}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {!brief &&
            (
              [
                ["Cost per run", (a: Arm) => cost(a).cost, (v: number) => `$${v.toFixed(2)}`],
                ["Time per run", (a: Arm) => cost(a).seconds, (v: number) => `${Math.floor(v / 60)}m ${Math.round(v % 60)}s`],
              ] as const
            ).map(([l, get, f]) => (
              <tr key={l} className="border-t border-ink/[0.07]">
                <th scope="row" className="py-3.5 pr-4 font-normal text-ink">
                  {l}
                </th>
                {arms.map((a) => {
                  const v = get(a);
                  return (
                    <td key={a} className={`whitespace-nowrap py-3.5 pr-4 tabular-nums ${a === "skill2" ? "font-medium text-ink" : "text-ink-2"}`}>
                      {v === null ? "n/a" : f(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
