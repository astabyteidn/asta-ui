// usage: node measure.mjs <run-name>   (reads runs/<name>, writes results/<name>.json + shots/<name>-{desktop,mobile}.png)
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = "/var/tmp/asta-bench";
const name = process.argv[2];
const dir = join(ROOT, "runs", name);
const [brief, arm, n] = name.split("-");
const CHROME = "/home/fanzru/.agent-browser/browsers/chrome-157.0.8103.38/chrome";
mkdirSync(join(ROOT, "results"), { recursive: true });
mkdirSync(join(ROOT, "shots"), { recursive: true });

const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 64 << 20, ...opts });
const median = (xs) => {
  const s = xs.filter((x) => x != null).sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : null;
};

const out = { name, brief, arm, run: Number(n) };

// Agent run: cost, time, turns, tokens.
try {
  const r = JSON.parse(readFileSync(join(dir, ".bench-result.json"), "utf8"));
  out.agent = {
    cost: r.total_cost_usd ?? null,
    seconds: Math.round((r.duration_ms ?? 0) / 1000),
    turns: r.num_turns ?? null,
    outputTokens: r.usage?.output_tokens ?? null,
    error: r.is_error ?? false,
  };
} catch {
  out.agent = { error: true };
}
out.build = readFileSync(join(dir, ".bench-build-exit"), "utf8").trim() === "0";

// Code: lines the agent added under src/, split into kit files the CLI copied in and code it wrote itself.
const numstat = sh("git", ["-C", dir, "diff", "--numstat", "HEAD", "--", "src"]) + sh("git", ["-C", dir, "ls-files", "--others", "--exclude-standard", "src"]).split("\n").filter(Boolean).map((f) => `${readFileSync(join(dir, f), "utf8").split("\n").length}\t0\t${f}`).join("\n");
let own = 0;
let kit = 0;
const kitFiles = [];
for (const l of numstat.split("\n").filter(Boolean)) {
  const [add, , f] = l.split("\t");
  const a = Number(add) || 0;
  if (/components\/astabyte\//.test(f)) {
    kit += a;
    kitFiles.push(f.split("/").pop());
  } else own += a;
}
out.code = { ownLines: own, kitLines: kit, kitFiles };

if (out.build && existsSync(join(dir, "dist/index.html"))) {
  const port = 4900 + Math.floor(Math.random() * 90);
  const srv = spawn("python3", ["-m", "http.server", String(port), "-d", join(dir, "dist")], { stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 800));
  const url = `http://127.0.0.1:${port}/`;
  try {
    // Lighthouse, mobile preset (simulated 4x CPU slowdown + slow 4G), three times, median.
    const lh = [];
    for (let i = 0; i < 3; i++) {
      const p = join(ROOT, "results", `${name}.lh${i}.json`);
      try {
        sh(join(ROOT, "tools/node_modules/.bin/lighthouse"), [url, "--quiet", "--output=json", `--output-path=${p}`, "--only-categories=performance,accessibility,best-practices", '--chrome-flags=--headless=new --no-sandbox'], { env: { ...process.env, CHROME_PATH: CHROME }, timeout: 180000 });
        lh.push(JSON.parse(readFileSync(p, "utf8")));
      } catch {}
    }
    const pick = (f) => median(lh.map(f));
    const failing = (j) => Object.values(j.audits).filter((a) => a.score === 0 && j.categories.accessibility.auditRefs.some((r) => r.id === a.id && r.weight > 0)).map((a) => a.id);
    out.lighthouse = {
      runs: lh.length,
      performance: pick((j) => j.categories.performance.score),
      accessibility: pick((j) => j.categories.accessibility.score),
      bestPractices: pick((j) => j.categories["best-practices"].score),
      tbt: pick((j) => j.audits["total-blocking-time"].numericValue),
      cls: pick((j) => j.audits["cumulative-layout-shift"].numericValue),
      lcp: pick((j) => j.audits["largest-contentful-paint"].numericValue),
      nonComposited: pick((j) => j.audits["non-composited-animations"]?.details?.items?.length ?? 0),
      a11yFailing: lh[0] ? failing(lh[0]) : [],
    };

    // Browser pass: phone overflow, copy, screenshots.
    const ab = (...a) => sh("agent-browser", a, { timeout: 60000 });
    ab("set", "viewport", "390", "844");
    ab("open", url);
    await new Promise((r) => setTimeout(r, 2500));
    const probe = JSON.parse(JSON.parse(ab("eval", `JSON.stringify({sw: document.documentElement.scrollWidth, w: innerWidth, text: document.body.innerText})`)));
    ab("screenshot", join(ROOT, "shots", `${name}-mobile.png`));
    ab("set", "viewport", "1440", "900");
    ab("open", url);
    await new Promise((r) => setTimeout(r, 2500));
    ab("screenshot", join(ROOT, "shots", `${name}-desktop.png`));
    const SLOP = /\b(seamless(ly)?|effortless(ly)?|powerful|unlock|elevate|supercharge|revolutioni[sz]e|cutting[- ]edge|next[- ]gen(eration)?|game[- ]chang(er|ing)|world[- ]class|best[- ]in[- ]class|robust|leverage|empower|streamline|delightful|blazing(ly)? fast|lightning[- ]fast)\b/gi;
    const EMOJI = /\p{Extended_Pictographic}/gu;
    out.page = {
      overflowX: probe.sw > probe.w + 1,
      scrollWidth: probe.sw,
      slopWords: (probe.text.match(SLOP) ?? []).map((w) => w.toLowerCase()),
      emoji: (probe.text.match(EMOJI) ?? []).length,
      words: probe.text.split(/\s+/).filter(Boolean).length,
    };
  } finally {
    srv.kill();
  }
}

writeFileSync(join(ROOT, "results", `${name}.json`), JSON.stringify(out, null, 2));
console.log(JSON.stringify({ name, build: out.build, perf: out.lighthouse?.performance, a11y: out.lighthouse?.accessibility, overflow: out.page?.overflowX, slop: out.page?.slopWords?.length, own: out.code.ownLines, kit: out.code.kitLines }));
