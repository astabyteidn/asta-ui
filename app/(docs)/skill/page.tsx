import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/icons/Icon";
import type { CoreIconName } from "@/components/icons/core";
import CodeTabs from "@/components/ui-site/CodeTabs";
import CopyChip from "@/components/ui-site/CopyChip";
import { ByPrimitive, PrimitiveSwitch } from "@/components/ui-site/Primitive";
import PromptRiver, { type PromptLine } from "@/components/ui-site/PromptRiver";
import Toc from "@/components/ui-site/Toc";
import { aggregate, bench, METRICS, runsOf } from "@/lib/bench";
import { useCases } from "@/lib/prompts";
import { uiItems } from "@/lib/ui-catalog";
import { highlight } from "@/lib/ui-highlight";
import { VERSION } from "@/lib/version";

export const metadata: Metadata = {
  title: "AI agents",
  description: "Agent skills that teach Claude Code, Cursor, Codex and other coding agents to build with Astabyte UI, plus the Astabyte MCP server and llms.txt.",
};

const SITE = "https://ui.astabyte.com";
const INSTALL = "npx skills add astabyteidn/asta-ui";

async function block(name: string, code: string, lang: string) {
  return { name, path: name, code, html: await highlight(code, `x.${lang}`) };
}

const known = new Set(uiItems.map((i) => i.slug));
const title = (slug: string) => uiItems.find((i) => i.slug === slug)?.title ?? slug;

/** The hero's drifting requests. Slugs that aren't in the catalogue are dropped, so a rename can't leave a dead link. */
const PROMPTS: PromptLine[] = [
  { ask: "add a live price chart to the dashboard", slugs: ["price-chart", "segmented-control"] },
  { ask: "pricing with a monthly and yearly switch", slugs: ["pricing"] },
  { ask: "a sign-in page that doesn't look generated", slugs: ["sign-in", "otp-input"] },
  { ask: "show a toast when the order goes through", slugs: ["toast"] },
  { ask: "cmd+k to jump anywhere in the app", slugs: ["command-palette"] },
  { ask: "a checkout with cards and wallets", slugs: ["checkout", "pay-methods"] },
  { ask: "the users table needs sorting and empty states", slugs: ["data-table", "empty-state"] },
  { ask: "an order book next to the chart", slugs: ["order-book", "trade-ticket"] },
  { ask: "a header with mega menus", slugs: ["navbar"] },
  { ask: "let people pick a date range", slugs: ["date-picker"] },
  { ask: "a chat box for our AI assistant", slugs: ["ai-chat", "prompt-composer"] },
  { ask: "a board to drag tasks between columns", slugs: ["kanban"] },
  { ask: "settings with tabs and switches", slugs: ["tabs", "switch", "select"] },
  { ask: "an FAQ that opens one answer at a time", slugs: ["accordion"] },
  { ask: "a footer with link columns", slugs: ["footer"] },
  { ask: "upload files with a progress bar", slugs: ["file-upload"] },
]
  .map((l) => ({ ...l, slugs: l.slugs.filter((x) => known.has(x)) }))
  .filter((l) => l.slugs.length);

const SKILLS: { name: string; icon: CoreIconName; what: string; when: string }[] = [
  { name: "astabyte-ui", icon: "layers", what: "Knows every component, how to install it and how to compose whole pages from them.", when: "Any React + Tailwind task: a page, a form, a dashboard." },
  { name: "astabyte-design", icon: "sparkle", what: "The Astabyte look for everything around the components: colour, type, spacing, motion and copy.", when: "Restyling an app, or building the parts the kit doesn't cover." },
  { name: "astabyte-skills-update", icon: "refresh", what: "Checks once a session and rewrites only the skills that changed.", when: "Always on. You never run it yourself." },
];

const FLOWS: { title: string; what: string; steps: string[] }[] = [
  { title: "Build a new page", what: "From an empty project to a finished screen.", steps: ["asta-ui init", "describe the page", "build once", "look at 390 and 1440"] },
  { title: "Restyle an existing app", what: "Keep the logic, swap the look.", steps: ["install the skills", "ask for one screen", "swap parts for kit parts", "repeat per screen"] },
  { title: "Stay current", what: "New components land in your agent on their own.", steps: ["skills status", "skills update", "skills auto"] },
];

const H2 = "text-[22px] font-medium tracking-[-0.02em] text-ink";
const SECTION = "grid gap-6 border-t border-line pt-10 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-12";

export default async function Skill() {
  const [skillAdd, skillCli, skillCopy, update, auto, mcpClaude, mcpCursor, init, initBase, registry, registryBase, nsAdd, mcp] = await Promise.all([
    block("Terminal", INSTALL, "sh"),
    block("Terminal", "npx asta-ui@latest skills install            # all three, into ~/.claude/skills\nnpx asta-ui@latest skills install --project  # into ./.claude/skills, to commit with the repo", "sh"),
    block("Terminal", `mkdir -p ~/.claude/skills/astabyte-ui\ncurl -fsSL ${SITE}/skill.md -o ~/.claude/skills/astabyte-ui/SKILL.md`, "sh"),
    block("Terminal", "npx asta-ui@latest skills status   # what's installed, and whether it's current\nnpx asta-ui@latest skills update   # rewrite only the skills that changed", "sh"),
    block("Terminal", "npx asta-ui@latest skills auto        # check once a day at session start\nnpx asta-ui@latest skills auto --off  # remove the hook", "sh"),
    block("Terminal", `claude mcp add --transport http astabyte-ui ${SITE}/mcp`, "sh"),
    block(".cursor/mcp.json", `{\n  "mcpServers": {\n    "astabyte-ui": { "url": "${SITE}/mcp" }\n  }\n}`, "json"),
    block("Terminal", "pnpm dlx asta-ui@latest init --radix", "sh"),
    block("Terminal", "pnpm dlx asta-ui@latest init", "sh"),
    block("components.json", `{\n  "registries": {\n    "@astabyte": "${SITE}/r/{name}.json"\n  }\n}`, "json"),
    block("components.json", `{\n  "registries": {\n    "@astabyte": "${SITE}/r/base/{name}.json"\n  }\n}`, "json"),
    block("Terminal", "pnpm dlx shadcn@latest add @astabyte/button @astabyte/price-chart", "sh"),
    block("Terminal", "pnpm dlx shadcn@latest mcp init", "sh"),
  ]);

  // The two numbers from the benchmark on /skills: same agent, same briefs, without and with the skill.
  const own = METRICS.find((m) => m.key === "own")!;
  const a11y = METRICS.find((m) => m.key === "a11y")!;
  const ownB = aggregate(own, "base");
  const ownS = aggregate(own, "skill2");
  const less = ownB && ownS ? Math.round((1 - ownS / ownB) * 100) : null;
  const issues = (arm: "base" | "skill2") => runsOf(arm).reduce((n, r) => n + (r.lighthouse?.a11yFailing.length ?? 0), 0);
  const stats: [string, string][] = [
    ...(less !== null ? ([[`−${less}%`, "code written by hand"]] as [string, string][]) : []),
    [`${issues("base")} → ${issues("skill2")}`, "failing accessibility checks"],
    [`${Math.round((aggregate(a11y, "base") ?? 0) * 100)} → ${Math.round((aggregate(a11y, "skill2") ?? 0) * 100)}`, "accessibility score"],
  ];
  const brief = bench.briefs[0];

  return (
    <div className="pb-16">
      {/* Hero: what it is, one command, the proof. The requests on the right show what people actually type. */}
      <section className="relative grid grid-cols-[minmax(0,1fr)] gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:pt-12">
        <div className="ui-enter">
          <p className="text-[12.5px] font-medium text-mute">
            v{VERSION} · updated every release
          </p>
          <h1 className="doc-h1 mt-4 max-w-[16ch] !text-[clamp(2.2rem,4vw,3.25rem)]">Skills that teach your agent our kit</h1>
          <p className="doc-lead mt-5 max-w-[48ch]">
            Describe the page. Your coding agent picks the right components, installs them and follows our rules. Claude Code, Cursor, Codex and
            others.
          </p>
          <div className="mt-7 max-w-[26rem]">
            <CopyChip text={INSTALL} label={INSTALL} />
          </div>
          <dl className="mt-8 grid max-w-[36rem] grid-cols-3 gap-x-6">
            {stats.map(([v, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="text-[clamp(1.25rem,2.4vw,1.5rem)] font-medium tracking-[-0.02em] tabular-nums text-ink">{v}</dd>
                <dd className="mt-0.5 text-[13px] text-mute">{l}</dd>
              </div>
            ))}
          </dl>
          <Link href="/skills" className="mt-6 inline-flex items-center gap-1.5 text-[14px] text-mute transition-colors hover:text-ink">
            From {bench.runs.length / 3} real builds with and without the skill <span className="btn-arrow" />
          </Link>
        </div>
        <div className="ui-enter relative h-60 [--i:2] lg:h-[25rem]" aria-label="Example requests and the components they use">
          <PromptRiver lines={PROMPTS} />
        </div>
      </section>

      <div className="mt-16 space-y-14">
        {/* The three skills. */}
        <section id="skills" className={SECTION} aria-labelledby="skills-h">
          <div>
            <p className="text-[12.5px] font-medium text-mute">01</p>
            <h2 id="skills-h" className={`${H2} mt-2`}>
              The skills <span className="text-mute">{SKILLS.length}</span>
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">Your agent loads each one only when the task needs it.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {SKILLS.map((k) => (
              <li key={k.name} className="flex gap-1 rounded-[14px] sm:flex-col sm:gap-0 bg-paper p-1.5 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <div className="grid w-20 shrink-0 place-items-center rounded-[10px] bg-paper-2 sm:h-24 sm:w-auto">
                  <Icon name={k.icon} className="h-7 w-7 text-accent" strokeWidth={1.5} />
                </div>
                <div className="flex flex-1 flex-col px-3 pb-3 pt-3.5">
                  <p className="font-mono text-[13px] text-ink">{k.name}</p>
                  <p className="mt-2 text-[14px] leading-snug text-ink-2">{k.what}</p>
                  <p className="mt-auto pt-3 text-[13px] leading-snug text-mute">{k.when}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Ways to use them, as short numbered recipes. */}
        <section id="workflows" className={SECTION} aria-labelledby="flows-h">
          <div>
            <p className="text-[12.5px] font-medium text-mute">02</p>
            <h2 id="flows-h" className={`${H2} mt-2`}>
              Workflows
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">The order to work in, for the jobs people bring most.</p>
          </div>
          <ul className="divide-y divide-line">
            {FLOWS.map((f) => (
              <li key={f.title} className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-start sm:gap-6">
                <div className="sm:w-52 sm:shrink-0">
                  <p className="text-[15px] font-medium text-ink">{f.title}</p>
                  <p className="mt-1 text-[13.5px] text-mute">{f.what}</p>
                </div>
                <ol className="flex flex-wrap items-center gap-1.5">
                  {f.steps.map((st, i) => (
                    <li key={st} className="flex items-center gap-1.5">
                      <span className="inline-flex h-7 items-center gap-1.5 rounded-[7px] bg-paper-2 px-2.5 text-[13px] text-ink-2">
                        <span className="text-[11.5px] font-medium tabular-nums text-mute">{String(i + 1).padStart(2, "0")}</span>
                        {st}
                      </span>
                      {i < f.steps.length - 1 && <Icon name="arrow-right" className="h-3 w-3 text-mute" />}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </section>

        {/* What people ask for, and what the skill reaches for. */}
        <section id="prompts" className={SECTION} aria-labelledby="prompts-h">
          <div>
            <p className="text-[12.5px] font-medium text-mute">03</p>
            <h2 id="prompts-h" className={`${H2} mt-2`}>
              Example prompts
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">No special wording. Describe the page the way you would to a teammate.</p>
            <Link href="/prompts" className="mt-4 inline-flex items-center gap-1.5 text-[14px] text-mute transition-colors hover:text-ink">
              Copy-ready prompts <span className="btn-arrow" />
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {useCases.map((c) => (
              <li key={c.slug} className="rounded-[12px] bg-paper-2 p-4 sm:last:odd:col-span-2">
                <p className="text-[15px] font-medium text-ink">{c.title}</p>
                <p className="mt-1 text-[13.5px] leading-snug text-ink-2">{c.description}</p>
                <p className="mt-3 flex flex-wrap gap-1">
                  {c.slugs.slice(0, 5).map((x) => (
                    <Link key={x} href={`/${x}`} className="rounded-[6px] bg-paper px-2 py-0.5 text-[12.5px] text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:text-accent">
                      {title(x)}
                    </Link>
                  ))}
                  {c.slugs.length > 5 && <span className="px-1 py-0.5 text-[12.5px] text-mute">+{c.slugs.length - 5}</span>}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* One before and after from the benchmark. */}
        <section id="before-after" className={SECTION} aria-labelledby="ba-h">
          <div>
            <p className="text-[12.5px] font-medium text-mute">04</p>
            <h2 id="ba-h" className={`${H2} mt-2`}>
              What it changes
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Same agent, same brief: &ldquo;{brief.title.toLowerCase()}&rdquo;. Left without the skill, right with it.
            </p>
            <Link href="/skills" className="mt-4 inline-flex items-center gap-1.5 text-[14px] text-mute transition-colors hover:text-ink">
              All runs and numbers <span className="btn-arrow" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 rounded-[14px] bg-paper-2 p-2">
            {(["base", "skill2"] as const).map((arm) => (
              <figure key={arm} className="min-w-0">
                <figcaption className="flex items-center gap-1.5 px-1.5 pb-1.5 pt-0.5 text-[13px]">
                  <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${arm === "base" ? "bg-ink/40" : "bg-brand"}`} />
                  <span className={arm === "base" ? "text-ink-2" : "text-accent"}>{arm === "base" ? "No skill" : "With the skill"}</span>
                </figcaption>
                <div className="overflow-hidden rounded-[9px] bg-white" style={{ aspectRatio: "1440 / 900" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from the benchmark, lazy-loaded */}
                  <img src={`/bench/shots/${brief.id}-${arm}-desktop.webp`} alt={`${brief.title}, ${arm === "base" ? "without the skill" : "with the skill"}, first screen`} width={1440} height={900} loading="lazy" className="h-full w-full object-cover object-top" />
                </div>
              </figure>
            ))}
          </div>
        </section>
      </div>

      {/* Reference: install options, updates, MCP, registry, llms.txt. */}
      <div className="mt-20 flex gap-12 border-t border-line pt-12">
        <article className="doc-body min-w-0 max-w-[680px] flex-1">
          <h2 id="install">Install</h2>
          <p>With the skills CLI. Works with Claude Code, Cursor, Codex and others:</p>
          <div className="my-6">
            <CodeTabs files={[skillAdd]} />
          </div>
          <p>Or with our CLI:</p>
          <div className="my-6">
            <CodeTabs files={[skillCli]} />
          </div>
          <p>Or copy one by hand:</p>
          <div className="my-6">
            <CodeTabs files={[skillCopy]} />
          </div>
          <p>
            Raw file: <a href={`${SITE}/skill.md`}>ui.astabyte.com/skill.md</a>.
          </p>

          <h2 id="update">Keep them current</h2>
          <p>
            Every release regenerates the skills: new components, new variants, changed rules. The skills check for that themselves. Once a
            session, before the first Astabyte task, the agent compares its copy with <a href={`${SITE}/skills.json`}>skills.json</a> and
            rewrites only what changed. It finds skills in <code>~/.claude/skills</code>, <code>.claude/skills</code> and{" "}
            <code>.agents/skills</code>, and leaves your other skills alone.
          </p>
          <div className="my-6">
            <CodeTabs files={[update]} />
          </div>
          <p>
            Want it hands-off in Claude Code? <code>skills auto</code> adds one SessionStart hook to <code>~/.claude/settings.json</code>. It
            checks at most once a day and stays quiet unless something changed. Add <code>--project</code> for the repo&rsquo;s settings instead.
          </p>
          <div className="my-6">
            <CodeTabs files={[auto]} />
          </div>

          <h2 id="mcp">MCP server</h2>
          <p>
            Prefer tools over files? Connect the Astabyte MCP server. It runs on this site, so it always serves the current catalogue and
            there&rsquo;s nothing to update. No key, read-only.
          </p>
          <div className="my-6">
            <CodeTabs files={[mcpClaude, mcpCursor]} />
          </div>
          <p>Other clients: add a Streamable HTTP server with the URL <code>{SITE}/mcp</code>. Your agent gets six tools:</p>
          <ul>
            <li>
              <code>search_components</code>: find components by what they do.
            </li>
            <li>
              <code>get_component</code>: one component&rsquo;s install command and full source, for Radix or Base UI.
            </li>
            <li>
              <code>get_setup</code>: set up a project and the rules to follow.
            </li>
            <li>
              <code>get_design_guide</code>: the Astabyte design rules, per surface.
            </li>
            <li>
              <code>get_use_cases</code>: common requests and the components that cover them.
            </li>
            <li>
              <code>get_skills</code>: the current skills and the update command.
            </li>
          </ul>

          <h2 id="registry">Registry namespace</h2>
          <p>
            <code>asta-ui init</code> adds <code>@astabyte</code> to <code>components.json</code>. Now you, or your agent, can install by name
            instead of URL:
          </p>
          <PrimitiveSwitch className="my-6" />
          <div className="my-6">
            <ByPrimitive radix={<CodeTabs files={[init]} />} base={<CodeTabs files={[initBase]} />} />
          </div>
          <p>Or add it by hand:</p>
          <div className="my-6">
            <ByPrimitive radix={<CodeTabs files={[registry]} />} base={<CodeTabs files={[registryBase]} />} />
          </div>
          <div className="my-6">
            <CodeTabs files={[nsAdd]} />
          </div>

          <h2 id="shadcn-mcp">shadcn MCP</h2>
          <p>
            Already use the shadcn MCP server? With the namespace set, it finds our components next to your other registries:
          </p>
          <div className="my-6">
            <CodeTabs files={[mcp]} />
          </div>

          <h2 id="llms">llms.txt</h2>
          <p>
            Agents that browse the web can start at <a href={`${SITE}/llms.txt`}>ui.astabyte.com/llms.txt</a>. It lists every component with its
            page and registry URL.
          </p>
        </article>
        <aside className="sticky top-20 ml-auto hidden h-fit w-56 shrink-0 xl:block">
          <Toc
            items={[
              { id: "install", title: "Install" },
              { id: "update", title: "Keep them current" },
              { id: "mcp", title: "MCP server" },
              { id: "registry", title: "Registry namespace" },
              { id: "shadcn-mcp", title: "shadcn MCP" },
              { id: "llms", title: "llms.txt" },
            ]}
          />
        </aside>
      </div>
    </div>
  );
}
