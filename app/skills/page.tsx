import type { Metadata } from "next";
import Link from "next/link";
import Metrics from "@/components/before-after/Metrics";
import Stage from "@/components/before-after/Stage";
import CopyChip from "@/components/ui-site/CopyChip";
import { aggregate, bench, METRICS, runsOf, totals, type Arm } from "@/lib/bench";

export const metadata: Metadata = {
  title: "Agent skills: before and after",
  description: "Claude Code built the same four pages three times each, without a skill and with the Astabyte skill. Real builds, real Lighthouse numbers.",
};

const REPO = "https://github.com/astabyteidn/asta-ui";
const metric = (key: string) => METRICS.find((m) => m.key === key)!;
const NEW: Arm = "skill2";

function pctChange(b: number | null, s: number | null) {
  if (b === null || s === null || b === 0) return "n/a";
  const c = Math.round(((s - b) / b) * 100);
  return `${c > 0 ? "+" : "−"}${Math.abs(c)}%`;
}

const H2 = "display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.05]";

export default function SkillsPage() {
  const reps = Math.max(1, ...bench.runs.map((r) => r.run));
  const a = (k: string, arm: Arm) => aggregate(metric(k), arm);
  const issuesB = runsOf("base").reduce((n, r) => n + (r.lighthouse?.a11yFailing.length ?? 0), 0);
  const issuesN = runsOf(NEW).reduce((n, r) => n + (r.lighthouse?.a11yFailing.length ?? 0), 0);

  const headline: [string, string][] = [
    [pctChange(a("own", "base"), a("own", NEW)), "code the agent wrote by hand"],
    [`${issuesB} → ${issuesN}`, "failing accessibility checks, all runs"],
    [`${Math.round((a("a11y", "base") ?? 0) * 100)} → ${Math.round((a("a11y", NEW) ?? 0) * 100)}`, "accessibility score, median"],
    [pctChange(totals("base").cost, totals(NEW).cost), "cost per run"],
  ];

  return (
    <div>
      <section className="px-shell pt-12 sm:pt-20">
        <h1 className="display max-w-[16ch] text-[clamp(2.3rem,5vw,4.5rem)] leading-[1.0]">Same agent, same brief, one skill.</h1>
        <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[46ch] text-[clamp(1.05rem,1.4vw,1.2rem)] leading-relaxed text-ink-2">
            Claude Code built four pages, {reps} times each, with and without the Astabyte skill. Here is what it made.
          </p>
          <div className="w-full max-w-[380px]">
            <CopyChip text="npx skills add astabyteidn/asta-ui" label="npx skills add astabyteidn/asta-ui" />
          </div>
        </div>
      </section>

      <section className="px-shell mt-10 sm:mt-14" aria-label="The pages">
        <Stage />
      </section>

      <section className="px-shell mt-20 sm:mt-28" aria-labelledby="numbers">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {headline.map(([v, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd>
                <span className="display block text-[clamp(2.4rem,4.6vw,4rem)] leading-none tabular-nums">{v}</span>
                <span className="mt-3 block max-w-[22ch] text-[15px] text-ink-2">{l}</span>
              </dd>
            </div>
          ))}
        </dl>
        <h2 id="numbers" className={`${H2} mt-20 sm:mt-24`}>
          Every number
        </h2>
        <p className="mt-3 max-w-[52ch] text-[16px] text-mute">Lighthouse ran three times per page on a phone profile. Blocking time ran three more times, with the builds taken in turns so machine load hits each one the same. Skill 0.9.8 wasn&rsquo;t part of that pass. Lower is better for everything but the two scores.</p>
        <div className="mt-8">
          <Metrics />
        </div>
      </section>

      <section className="px-shell mt-20 sm:mt-28" aria-labelledby="fixed">
        <h2 id="fixed" className={H2}>
          What the runs taught us
        </h2>
        <p className="mt-3 max-w-[52ch] text-[16px] text-mute">Skill 0.9.8 helped accessibility and little else. The runs showed why, and where the new skill still loses.</p>
        <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {[
            ["The look never reached the agent.", "The design rules lived in a second skill that no run opened. The kit skill now carries them: install before you write, one accent, big type, no invented proof."],
            ["Heroes came out the same.", "A tinted word, a tilted card, a floating “Payment received” chip, “40k+ freelancers”. The skill now names each one as a thing not to ship."],
            ["The installer hung.", "Init stopped at a prompt no agent can answer, so some runs gave up on the kit and wrote it all by hand. Init now writes its own config."],
            ["Kit parts did work on load.", "Measuring layout before first paint, a new number formatter per price, and the accordion’s library reading styles for every panel. The accordion alone cost 137 ms. All three are fixed in the kit, after these runs."],
            ["It had to be asked for.", "Without “use the skill” in the prompt it didn’t load, and a chart skill won on dashboards. The new description loads it first, with no extra line."],
            ["Still behind: cost and blocking time.", "A run costs more than no skill, because reading the skill and installing parts takes turns. Blocking time is 24 ms against 6 ms, mostly on the landing page. Both were measured before the kit fixes above."],
          ].map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3">
              <span className="display text-[20px] tabular-nums text-mute">{i + 1}</span>
              <span>
                <span className="block text-[17px] font-medium">{t}</span>
                <span className="mt-1.5 block text-[15.5px] leading-relaxed text-ink-2">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-shell mb-28 mt-20 sm:mt-28" aria-labelledby="how">
        <h2 id="how" className={H2}>
          How it ran
        </h2>
        <ul className="mt-8 grid max-w-[62ch] gap-2.5 text-[16px] leading-relaxed text-ink-2">
          <li>
            Claude Code {bench.meta.claude.split(" ")[0]}, model {bench.meta.model}, headless, {bench.meta.date}.
          </li>
          <li>A fresh Vite, React 19 and Tailwind v4 app per run, outside any folder with a CLAUDE.md.</li>
          <li>Skill 0.9.8 runs add one line to the prompt: “{bench.meta.skillLine}” New skill runs use the prompt as is.</li>
          <li>New skill runs installed the kit from a local 0.9.9 release candidate: the split skill plus the installer and load-time fixes. The accordion fix came later.</li>
          <li>Run 1 is the one shown above, fixed before we looked.</li>
          <li>Not measured: taste. Open the builds and judge that yourself.</li>
        </ul>
        <div className="mt-8 grid max-w-[62ch] gap-2">
          {bench.briefs.map((b) => (
            <details key={b.id} className="group rounded-[12px] bg-paper-2 px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[16px] font-medium">
                {b.title} prompt <span className="btn-arrow down transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                {b.prompt} {bench.meta.suffix}
              </p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-[15px] text-mute">
          Raw numbers in{" "}
          <Link href={`${REPO}/blob/main/lib/bench.json`} className="text-ink underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink">
            lib/bench.json
          </Link>
          . The harness is in{" "}
          <Link href={`${REPO}/tree/main/bench/before-after`} className="text-ink underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink">
            bench/before-after
          </Link>
          , so you can run it yourself.
        </p>
      </section>
    </div>
  );
}
