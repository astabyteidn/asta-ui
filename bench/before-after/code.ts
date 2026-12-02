// Run 1's own source for the Code view on /skills: bun --conditions react-server bench/before-after/code.ts [benchRoot]
// Writes public/bench/<brief>-<arm>/code.json with the files the agent wrote, highlighted like the rest of the site,
// plus the kit parts it installed. Run it after collect.mjs (which clears public/bench).
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { highlight } from "../../lib/ui-highlight";

const BENCH = process.argv[2] ?? "/var/tmp/asta-bench";
const OUT = join(process.cwd(), "public/bench");
// Installed, not written: the kit, shadcn's ui folder and the Vite boilerplate.
const SKIP = [/^components\/astabyte\//, /^components\/ui\//, /^main\.tsx$/, /^vite-env\.d\.ts$/, /^lib\/utils\.ts$/];

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

for (const id of readdirSync(OUT)) {
  const src = join(BENCH, "runs", `${id}-1`, "src");
  if (!existsSync(src)) continue;
  const all = walk(src).map((p) => relative(src, p));
  const own = all
    .filter((p) => /\.(tsx?|css)$/.test(p) && !SKIP.some((r) => r.test(p)))
    .sort((a, b) => (a === "App.tsx" ? -1 : b === "App.tsx" ? 1 : a.localeCompare(b)));
  const kit = all.filter((p) => p.startsWith("components/astabyte/")).map((p) => p.slice(20).replace(/\.tsx?$/, "")).sort();
  const files = await Promise.all(
    own.map(async (p) => {
      const code = readFileSync(join(src, p), "utf8");
      return { name: p.split("/").pop()!, path: `src/${p}`, code, html: await highlight(code, p) };
    }),
  );
  writeFileSync(join(OUT, id, "code.json"), JSON.stringify({ kit, files }));
  console.log(`${id}: ${files.length} files, ${kit.length} kit parts`);
}
