# Before / after benchmark

The numbers and builds on [ui.astabyte.com/skills](https://ui.astabyte.com/skills) come from here.

- `briefs/*.txt` + `suffix.txt`: the prompt for each page.
- `run.sh <brief> <base|skill|skill2> <n>`: one headless Claude Code run in a fresh Vite + React + Tailwind app.
  - `base`: no skill.
  - `skill`: published skills, plus "Use the astabyte-ui skill." in the prompt.
  - `skill2`: the skill from this repo's `skills/astabyte-ui`, prompt unchanged.
- `all.sh`, `all2.sh`: every run, four at a time, then `measure.mjs` on each.
- `measure.mjs <run>`: Lighthouse (mobile, median of three), phone overflow at 390px, slop words and screenshots.
- `collect.mjs`: copies run 1 of each into `public/bench/` and every result into `lib/bench.json`. Run it from the repo root.
- `code.ts`: highlights the files run 1 wrote into `public/bench/<brief>-<arm>/code.json` for the Code view. Run it after `collect.mjs` with `bun --conditions react-server bench/before-after/code.ts`.

It needs `claude`, `pnpm`, `agent-browser` and Lighthouse. The template app is a plain `pnpm create vite` React + TS app with `@tailwindcss/vite`.
