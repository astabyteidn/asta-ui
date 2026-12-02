// Gathers a finished benchmark into the site: node bench/before-after/collect.mjs [benchRoot]
// - lib/bench.json: every run's numbers, the briefs and the method facts
// - public/bench/<brief>-<arm>/: run 1's production build, served live in an iframe (run 1, never a hand-picked run)
// - public/bench/shots/<brief>-<arm>-{desktop,mobile}.webp: run 1's screenshots for the compare slider
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BENCH = process.argv[2] ?? "/var/tmp/asta-bench";
const SITE = process.cwd();
const HERE = join(SITE, "bench/before-after");
const BRIEFS = ["landing", "signin", "dashboard", "checkout"];
const TITLES = { landing: "Landing page", signin: "Sign-in", dashboard: "Dashboard", checkout: "Checkout" };

const runs = readdirSync(join(BENCH, "results"))
  .filter((f) => /^[a-z]+-(base|skill|skill2)-\d+\.json$/.test(f))
  .map((f) => JSON.parse(readFileSync(join(BENCH, "results", f), "utf8")))
  .sort((a, b) => a.name.localeCompare(b.name));

// Blocking time swings with machine load, so when fair-tbt.sh has run, each build also gets the median of its three
// interleaved passes (lighthouse.tbtFair). Only the arms in that file get one; the rest stay null.
const FAIR_ARMS = { base: "base", v2: "skill2" };
const fairFile = join(BENCH, "results", "fair-tbt.tsv");
if (existsSync(fairFile)) {
  const per = {};
  for (const line of readFileSync(fairFile, "utf8").split("\n")) {
    const [round, brief, n, arm, tbt] = line.split("\t");
    if (!/^\d+$/.test(round ?? "") || !FAIR_ARMS[arm] || !tbt) continue;
    (per[`${brief}-${FAIR_ARMS[arm]}-${n}`] ??= []).push(Number(tbt));
  }
  const mid = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  for (const r of runs) if (r.lighthouse) r.lighthouse.tbtFair = per[r.name] ? mid(per[r.name]) : null;
}

const suffix = readFileSync(join(HERE, "suffix.txt"), "utf8");
const briefs = BRIEFS.map((id) => ({ id, title: TITLES[id], prompt: readFileSync(join(HERE, "briefs", `${id}.txt`), "utf8").trim() }));

const out = join(SITE, "public/bench");
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "shots"), { recursive: true });
for (const b of BRIEFS) {
  for (const arm of ["base", "skill", "skill2"]) {
    const run = join(BENCH, "runs", `${b}-${arm}-1`);
    if (existsSync(join(run, "dist/index.html"))) cpSync(join(run, "dist"), join(out, `${b}-${arm}`), { recursive: true });
    for (const v of ["desktop", "mobile"]) {
      const png = join(BENCH, "shots", `${b}-${arm}-1-${v}.png`);
      if (existsSync(png)) execFileSync("python3", ["-c", `from PIL import Image; Image.open(${JSON.stringify(png)}).convert("RGB").save(${JSON.stringify(join(out, "shots", `${b}-${arm}-${v}.webp`))}, "WEBP", quality=82)`]);
    }
  }
}

const claude = execFileSync("claude", ["--version"], { encoding: "utf8" }).trim();
const kit = JSON.parse(readFileSync(join(SITE, "package.json"), "utf8")).version;
writeFileSync(
  join(SITE, "lib/bench.json"),
  JSON.stringify(
    {
      meta: { model: "claude-opus-5-5", claude, kit, date: new Date().toISOString().slice(0, 10), suffix: suffix.trim(), skillLine: "Use the astabyte-ui skill.", arms: { base: "No skill", skill: "Skill 0.9.8", skill2: "New skill" } },
      briefs,
      runs: runs.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== "name"))),
    },
    null,
    1,
  ) + "\n",
);
console.log(`${runs.length} runs → lib/bench.json, builds + shots → public/bench/`);
