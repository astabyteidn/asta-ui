import data from "./bench.json";

export type Arm = "base" | "skill" | "skill2";
export const ARMS: Arm[] = ["base", "skill", "skill2"];

export interface BenchRun {
  brief: string;
  arm: Arm;
  run: number;
  build: boolean;
  agent: { cost?: number | null; seconds?: number; turns?: number | null; outputTokens?: number | null; error?: boolean };
  code: { ownLines: number; kitLines: number; kitFiles: string[] };
  lighthouse?: {
    runs: number;
    performance: number | null;
    accessibility: number | null;
    bestPractices: number | null;
    tbt: number | null;
    /** Median of three interleaved passes (fair-tbt.sh). Null for arms that pass didn't cover. */
    tbtFair?: number | null;
    cls: number | null;
    lcp: number | null;
    nonComposited: number | null;
    a11yFailing: string[];
  };
  page?: { overflowX: boolean; scrollWidth: number; slopWords: string[]; emoji: number; words: number };
}

export const bench = data as unknown as {
  meta: { model: string; claude: string; kit: string; date: string; suffix: string; skillLine: string; arms?: Record<Arm, string> };
  briefs: { id: string; title: string; prompt: string }[];
  runs: BenchRun[];
};

export const median = (xs: (number | null | undefined)[]) => {
  const s = xs.filter((x): x is number => typeof x === "number" && Number.isFinite(x)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const sum = (xs: (number | null | undefined)[]) => xs.reduce<number>((a, x) => a + (typeof x === "number" ? x : 0), 0);

export const runsOf = (arm: Arm, brief?: string) => bench.runs.filter((r) => r.arm === arm && (!brief || r.brief === brief));

/** One metric: how to read it from a run, and whether lower is better. */
export interface Metric {
  key: string;
  label: string;
  hint: string;
  get: (r: BenchRun) => number | null | undefined;
  format: (v: number) => string;
  lowerIsBetter: boolean;
  /** "median" across runs (default) or "share" of runs where get() is 1. */
  mode?: "median" | "share";
}

const pct = (v: number) => `${Math.round(v * 100)}`;

export const METRICS: Metric[] = [
  { key: "a11y", label: "Accessibility", hint: "Lighthouse score, mobile", get: (r) => r.lighthouse?.accessibility, format: pct, lowerIsBetter: false },
  { key: "a11yIssues", label: "Failing accessibility checks", hint: "Lighthouse audits that failed", get: (r) => r.lighthouse?.a11yFailing.length, format: (v) => `${v}`, lowerIsBetter: true },
  { key: "perf", label: "Performance", hint: "Lighthouse score, mobile, 4× CPU slowdown", get: (r) => r.lighthouse?.performance, format: pct, lowerIsBetter: false },
  { key: "tbt", label: "Total blocking time", hint: "Lighthouse, mobile, median of 3 interleaved passes", get: (r) => r.lighthouse?.tbtFair, format: (v) => `${Math.round(v)} ms`, lowerIsBetter: true },
  { key: "cls", label: "Layout shift", hint: "Lighthouse CLS", get: (r) => r.lighthouse?.cls, format: (v) => v.toFixed(3), lowerIsBetter: true },
  { key: "nonComposited", label: "Janky animations", hint: "Lighthouse: animations the GPU can't run", get: (r) => r.lighthouse?.nonComposited, format: (v) => `${v}`, lowerIsBetter: true },
  { key: "overflow", label: "Sideways scroll on a phone", hint: "Share of runs wider than 390px", get: (r) => (r.page ? (r.page.overflowX ? 1 : 0) : null), format: (v) => `${Math.round(v * 100)}%`, lowerIsBetter: true, mode: "share" },
  { key: "slop", label: "Slop words", hint: "seamless, powerful, unlock… in the page", get: (r) => r.page?.slopWords.length, format: (v) => `${v}`, lowerIsBetter: true },
  { key: "own", label: "Lines the agent wrote", hint: "Kit files the CLI copied in don't count", get: (r) => r.code.ownLines, format: (v) => `${Math.round(v)}`, lowerIsBetter: true },
];

export function aggregate(m: Metric, arm: Arm, brief?: string) {
  const vals = runsOf(arm, brief).map(m.get);
  if (m.mode === "share") {
    const ok = vals.filter((v): v is number => typeof v === "number");
    return ok.length ? sum(ok) / ok.length : null;
  }
  return median(vals);
}

export const totals = (arm: Arm) => {
  const rs = runsOf(arm);
  return {
    runs: rs.length,
    built: rs.filter((r) => r.build).length,
    cost: median(rs.map((r) => r.agent.cost)),
    seconds: median(rs.map((r) => r.agent.seconds)),
    turns: median(rs.map((r) => r.agent.turns)),
  };
};
