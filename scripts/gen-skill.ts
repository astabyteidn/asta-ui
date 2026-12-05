// Generates skills/astabyte-ui/SKILL.md from the catalogue, so the agent skill never drifts from the site.
// Run from the repo root: bun run skill (CI fails if the committed file is out of date).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { BASE_SLUGS } from "../lib/base-slugs";
import { useCases } from "../lib/prompts";
import { uiItems } from "../lib/ui-catalog";
import { variantItems } from "../lib/variant-items";

const SITE = "https://ui.astabyte.com";
const row = (s: string) => s.replace(/\|/g, "\\|");
const base = (slug: string) => (BASE_SLUGS.includes(slug) ? "Radix + Base UI" : "—");

const table = (source: "kit" | "lab") =>
  [
    "| Component | Group | What it does | Primitives |",
    "|---|---|---|---|",
    ...uiItems
      .filter((i) => i.source === source)
      .map((i) => `| [${row(i.title)}](${SITE}/${i.slug}) \`${i.slug}\` | ${row(i.group.replace("Motion · ", ""))} | ${row(i.description)} | ${base(i.slug)} |`),
  ].join("\n");

// The always-loaded SKILL.md lists the kit in one line per slug. Full tables live in references/catalogue.md.
const compact = (source: "kit" | "lab") =>
  uiItems
    .filter((i) => i.source === source)
    .map((i) => `- \`${i.slug}\`: ${i.description}`)
    .join("\n");

const ROOT = process.cwd();
const hasUsage = (slug: string) => existsSync(join(ROOT, "components/kit/demos", `${slug}.tsx`)) && existsSync(join(ROOT, "components/kit", `${slug}.tsx`));

// The public API of a kit file: exported types and interfaces in full, exported functions as their signature.
// Agents read this instead of the 10-25 KB source, which is where most of their turns went.
function api(slug: string) {
  const file = join(ROOT, "components/kit", `${slug}.tsx`);
  const src = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out: string[] = [];
  const exported = (n: ts.Node) => ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  for (const n of src.statements) {
    if (!exported(n)) continue;
    if (ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n)) out.push(n.getText(src));
    else if (ts.isFunctionDeclaration(n) && n.name) {
      const params = n.parameters.map((x) => x.getText(src)).join(", ");
      out.push(`export function ${n.name.text}(${params})`);
    } else if (ts.isVariableStatement(n)) {
      for (const d of n.declarationList.declarations) if (ts.isIdentifier(d.name)) out.push(`export const ${d.name.text}`);
    }
  }
  return out.join("\n\n");
}

function usage(slug: string) {
  const title = uiItems.find((i) => i.slug === slug)?.title ?? slug;
  const demo = readFileSync(join(ROOT, "components/kit/demos", `${slug}.tsx`), "utf8").replace(/@\/components\/kit\//g, "@/components/astabyte/");
  return `# ${title} (\`${slug}\`)

Install: \`pnpm dlx asta-ui@latest add ${slug}\`. Import from \`@/components/astabyte/${slug}\`. Page: ${SITE}/${slug}

## API

\`\`\`tsx
${api(slug)}
\`\`\`

## Example

\`\`\`tsx
${demo.trim()}
\`\`\`
`;
}

const md = `---
name: astabyte-ui
description: Build and restyle React + Tailwind UI with Astabyte UI (ui.astabyte.com), a motion-first shadcn component kit, and compose whole pages in its look. Use for any page or screen built in React - landing pages, sign-in and sign-up, dashboards, checkout, settings, pricing, forms, tables, charts - and when the user wants buttons, inputs, selects, menus, toasts, dialogs, a navbar, sidebar or footer, or motion components for trading (price chart, candlesticks, order book, trade ticket), payments (card checkout, payment status) or ecommerce (add to cart, product options, free shipping bar). Load it first for any React page or screen, before writing code, and alongside chart, design or framework skills: it has ready-made stat cards, chart cards, data tables and sidebars for dashboards. Also use when the project has components/astabyte, the @astabyte registry or the asta-ui package.
---

# Astabyte UI

A React 19 + Tailwind CSS v4 component kit with hand-tuned motion, distributed as a [shadcn](https://ui.shadcn.com) registry. Components are copied into the project as source by default; the same components are also an npm library (\`asta-ui\`) for projects that would rather import than own them. Interactive components (dialog, dropdown menu, select, tooltip, tabs, checkbox, switch, slider, radio group, segmented control, avatar, command palette) come in two builds with the same props, look and motion: on Radix (\`radix-ui\`) or on Base UI (\`@base-ui/react\`). The headless library handles behaviour (focus trap, keyboard, ARIA); Astabyte adds the styling and motion. Use the build that matches the project: if it already depends on \`@base-ui/react\` (or \`components.json\` has a \`base-*\` style, or the \`@astabyte\` registry points at \`/r/base/\`), use Base UI; if it has \`radix-ui\` or \`@radix-ui/*\`, use Radix. A new project, or one with neither: Base UI, the default. Don't mix the two in one project.

- **Kit** (${uiItems.filter((i) => i.source === "kit").length}): everyday building blocks by atomic layer (Atoms, Molecules, Organisms).
- **Motion lab** (${uiItems.filter((i) => i.source === "lab").length}): focused motion components for real products: trading, payments, ecommerce, plus interaction pieces.

Browse: ${SITE} · Machine-readable index: ${SITE}/llms.txt · Registry index: ${SITE}/r/registry.json (Base UI: ${SITE}/r/base/registry.json)

## Keep this skill current

Astabyte updates this skill with every release. Once per session, run \`npx -y asta-ui@latest skills update --quiet --daily\` in the same command as your first install, not as a step of its own. It compares your copy with https://ui.astabyte.com/skills.json, rewrites only skills that changed and prints nothing when all are current. If it updated this skill, re-read it. No network? Carry on with this copy. The live catalogue is also on the MCP server at https://ui.astabyte.com/mcp.

## Install a component

Works in any React + Tailwind v4 project: Next.js, Vite, React Router, Astro (React islands), TanStack Start, Laravel + Inertia. Set up once. \`init\` writes a \`components.json\` when there is none (no prompts) and adds the \`@astabyte\` registry. \`add\` does the same on its own, so in a fresh project you can skip \`init\`:

\`\`\`sh
pnpm dlx asta-ui@latest init            # Base UI (default)
pnpm dlx asta-ui@latest init --radix    # Radix
\`\`\`

Then add components by slug (several at once is fine). Without a flag the CLI uses what \`init\` chose, else Base UI; \`--base\` / \`--radix\` override it. Extra flags (\`-y\`, \`-o\`, \`-p\`) go to shadcn. \`npx\`, \`bunx\` and \`yarn dlx\` work too.

\`\`\`sh
pnpm dlx asta-ui@latest add <slug> [<slug>...] [--radix]
pnpm dlx asta-ui@latest list [search]
pnpm dlx asta-ui@latest prompt <slug>
\`\`\`

Or with the shadcn CLI directly:

\`\`\`sh
pnpm dlx shadcn@latest add ${SITE}/r/base/<slug>.json   # Base UI
pnpm dlx shadcn@latest add ${SITE}/r/<slug>.json        # Radix (also /r/radix/<slug>.json)
pnpm dlx shadcn@latest add @astabyte/<slug>             # with the namespace below
\`\`\`

\`\`\`json
{ "registries": { "@astabyte": "${SITE}/r/base/{name}.json" } }
\`\`\`

(For Radix use \`${SITE}/r/{name}.json\`. Items without primitives are identical in both.)

The file lands in \`components/astabyte/\`, its npm dependencies are installed and its colour tokens are merged into the project CSS. Import it from there, e.g. \`import { Button } from "@/components/astabyte/button"\`. Open \`${SITE}/<slug>\` for the usage example (the demo is the usage code).

Without the CLI: open the component page, copy the file(s) under Manual, and add the tokens from the page's \`globals.css\` tab.

## Or use the npm package

When the project should take updates instead of owning the source (or the user asks for a package), install the library build of the same components:

\`\`\`sh
pnpm add asta-ui @base-ui/react    # Base UI build
pnpm add asta-ui radix-ui          # Radix build
\`\`\`

\`\`\`css
@import "tailwindcss";
@import "asta-ui/styles.css";   /* tokens (:root light, .dark), eases and @source for the component classes */
\`\`\`

\`\`\`tsx
import { Button, Dialog, PriceChart, TextareaAui003 } from "asta-ui/base"; // Base UI
import { Dialog } from "asta-ui";                                          // Radix
import { PriceChart } from "asta-ui/price-chart";                     // one component: "asta-ui/base/<slug>" or "asta-ui/<slug>"
\`\`\`

Names: kit items by component name (\`Dialog\`, \`Select\`, \`Toaster\` for toast), motion blocks by component name (\`PriceChart\`, \`OrderBook\`), variants by id in PascalCase (\`TextareaAui003\`, also by name, e.g. \`ChatComposer\`). Button's inline spinner is \`ButtonSpinner\`; \`Spinner\` is the standalone loader. Customise through props and the tokens; don't patch files in node_modules. If Tailwind misses classes, add \`@source "../node_modules/asta-ui/dist";\` (relative to the stylesheet). Don't mix the package and copied files of the same component.

## Compose the page

Components are half the job. The other half is the page around them, and that is where generated UI goes generic. Before writing a page or screen, read this section, then follow it literally.

**1. Install before you write.** List every part the page needs and check the catalogue below. Install what exists (\`navbar\`, \`pricing\`, \`testimonials\`, \`accordion\`, \`footer\`, \`sign-in\`, \`sidebar\`, \`stat-card\`, \`chart-card\`, \`data-table\`, \`checkout\`, \`invoice\`, \`empty-state\`, \`toast\`) in one \`add\` call. Then read their props and an example in one command: \`cat references/usage/{navbar,pricing,footer}.md\` (in this skill's folder; every kit slug has one). Don't open the installed source to learn the props. Write by hand only what's missing, with the same tokens, radii and type.

**2. Build from kit pieces, never from raw elements.** Inside anything you write, every text field is \`Input\` (or \`PasswordInput\`) wrapped in \`Field\` for its label, hint and error. Every button is \`Button\`, every checkbox \`Checkbox\`, every toggle \`Switch\`, every status or label chip \`Badge\`, every person \`Avatar\` or \`AvatarGroup\`, every code entry \`OtpInput\`, every new password \`PasswordField\`. A styled \`<input>\`, \`<button>\` or hand-drawn checkbox is a bug: it drifts from the kit's focus ring, sizes and states. Plain elements are fine only for layout and text.

**3. Set up the look once, with real colour.** Add the tokens (\`paper\`, \`paper-2\`, \`ink\`, \`ink-2\`, \`mute\`, \`brand\`) to the project CSS and Geist as the sans font. If the product has a brand colour, map it to \`brand\`. Otherwise keep the kit blue. Brand is one hue, but it must be visible on every screen, or the page reads as an unfinished black and white wireframe:
- The primary action is \`Button variant="accent"\` (brand fill). Black \`solid\` is for a second strong action or dark surfaces.
- Selected, active and current states use brand: the active tab, the chosen plan, the current step, the checked box, links.
- Give each screen one brand moment: the product mark as a brand tile, an icon in a brand tile (\`bg-[color-mix(in_srgb,var(--color-brand)_12%,var(--color-paper))] text-brand\`), or a stage washed with a soft brand tint (\`color-mix(in_srgb,var(--color-brand)_8%,var(--color-paper))\`).
- Tints of brand (6–16% mixed into \`paper\`) are the only other colours. No second hue.
- Labels, kickers and eyebrows are sans, sentence case. Mono only for code, keys and ids. No serif display type unless the brand has one.

**4. Type does the work.**
- One display style: weight 500, tight tracking (\`tracking-[-0.03em]\`), sentence case. Page titles and hero headlines are big: \`text-[clamp(2.6rem,6vw,5.5rem)]\` with \`leading-[1.02]\`.
- Body is 16–18px in \`ink-2\`. Secondary text is \`mute\`. Two weights at most.
- Numbers use \`tabular-nums\`.

**5. Space, not lines.** Sections are separated by space (\`py-24\` and up on desktop) and by \`paper-2\` surfaces. No borders between sections, no dividers between cards, no grid or dot backgrounds. Corners: buttons 6–9px, cards and panels 10–14px. Pills only for switches, avatars, badges and dots. Shadows only on things that float (menus, dialogs, toasts).

**6. A hero, not a template.**
- One headline that says what the product does, in the product's words. One line under it. One primary action and at most one secondary.
- Show the product itself: a real screen built from kit components (an invoice, a table, the dashboard), flat on a \`paper-2\` stage. Not a tilted card, not a card with notification chips floating on it.
- The headline is one colour. No highlighted or gradient word.

**7. Don't ship these.** They are what make a page read as generated:
- Invented proof: user counts, ratings, revenue, "trusted by" logo walls of made-up companies. Use numbers only if the user gave them. Testimonials, when asked for, say one specific thing.
- A "New:" pill above the headline, tick lists like "No credit card · Cancel anytime" under every button, "Most popular" ribbons on more than one plan.
- Gradient blobs, glows, glass, blur, tilted or stacked cards, decorative illustrations, emoji.
- A second accent colour. Green and red appear only for real status, always with a word or icon.
- A whole screen in black, white and grey with brand only on a link. That reads as a wireframe.
- Mixed styles in one family: a dark card beside light ones, a serif headline, mono uppercase kickers, a made-up letter logo per screen.
- Feature grids of icon + title + two lines repeated six times. Three to four features, each shown with real UI, beats six icons.
- Long copy. One idea per sentence. No slop words.

**8. Phones first.** Flex and grid children that hold text or tables get \`min-w-0\`. Wide tables scroll inside \`overflow-x-auto\`. A sidebar becomes a drawer below \`lg\`. Check \`document.documentElement.scrollWidth\` at 390px: it must equal 390.

## Rules when using or editing these components

- **Tokens, never hard-coded colours.** Use \`paper\` / \`paper-2\` (surfaces), \`ink\` / \`ink-2\` (text), \`mute\` (secondary text), \`brand\` (the one highlight colour) and \`signal\`, as Tailwind classes (\`bg-paper\`, \`text-ink\`, \`text-mute\`, \`bg-brand\`) or \`var(--color-*)\`. Canvas code reads them with \`getComputedStyle\`. Rebrand by remapping the tokens, not by editing components.
- **One accent, used with intent.** Surfaces are white and greys; brand carries the primary action, selection and one moment per screen (see Compose the page, step 3). In market UI, up = accent and down = neutral (no green/red unless the user asks).
- **Motion:** animate \`transform\` and \`opacity\` only; ease with \`cubic-bezier(.16,1,.3,1)\` or springs, exits included (never \`ease-in\`); interpolate values every frame rather than stepping; loops fade out instead of snapping back; honour \`prefers-reduced-motion\`.
- **Motion budget:** a press 100–160ms, tooltips and menus 120–250ms, dialogs and drawers 200–500ms, exits quicker than entrances. Things opened from the keyboard many times a day (command palette) appear at once or fade in 120ms at most. Surfaces enter from scale 0.9 or more with opacity, never \`scale(0)\`. List transitioned properties, never \`transition-all\`.
- **Pause:** anything that moves on its own for more than 5 seconds needs a visible, keyboard-reachable pause (WCAG 2.2.2). Put one switch in a shared place (the page header or the frame around the demos), not one per block.
- **States:** a component that shows data covers loading, empty, error and long content, plus disabled and success where they can happen. Loading keeps the final layout.
- **Colour is never the only signal:** up/down, paid/failed and positive/negative also get a sign, an arrow or a word. Text stays at least 4.5:1 on \`paper\` and \`paper-2\`; don't fade \`text-mute\` further on text that matters.
- **Forms:** the right \`type\`, \`name\`, \`autocomplete\` and \`inputmode\`; never block paste; a visible label on every field (the placeholder is an example, not the label); errors on blur or submit, not while typing, and a failed submit focuses the first invalid field; 16px field text on phones.
- **Copy:** buttons are verb + object ("Save changes", not "Submit"); errors say what went wrong and how to fix it; no slop words (seamless, powerful, effortless, unlock, elevate) and no stock names (John Doe, Jane Smith, Acme).
- **Inputs:** every interactive piece supports pointer, touch and keyboard; keep focus rings (\`focus-visible:ring-brand\`).
- Components are client components (\`"use client"\`, ignored outside Next.js). In Astro, render them as islands with \`client:visible\`.
- Keep to one primitive library: install every Astabyte UI component with the same build (Base UI, or \`--radix\` everywhere).
- Use fake data and fake brands in demos.
- **Finish with one check, not a loop:** build, then look once at 390px and 1440px if a headless browser is already installed (don't install one). Fix what is broken, build again and stop. Tell the user what you didn't check: keyboard, reduced motion.

## Example requests

Typical things users ask for, and the components that cover them (more at ${SITE}/prompts):

${useCases.map((c) => `- **${c.title}**: ${c.description} Components: ${c.slugs.map((s) => `\`${s}\``).join(", ")}.`).join("\n")}

## Catalogue: kit

Props and an example for each: \`references/usage/<slug>.md\`. Motion lab blocks and textarea variants are in \`references/catalogue.md\`, with links and which primitives each one has.

${compact("kit")}
`;

const catalogue = `# Astabyte UI catalogue

## Kit

${table("kit")}

## Motion lab

${table("lab")}

## Variants

Standalone takes on a kit component, each with a global id (\`aui-001\`, \`aui-002\`…) and installable on its own. They are shown on the base component's page under Variants.

| Id | Variant | What it does | Primitives |
|---|---|---|---|
${variantItems.map((v) => `| \`${v.id}\` | [${row(v.title)}](${SITE}/${v.variant.base}#${v.id}) | ${row(v.description)} | ${base(v.slug)} |`).join("\n")}

Install a variant by its slug, e.g. \`pnpm dlx asta-ui@latest add textarea-aui-003\`.
`;

const DIR = join(ROOT, "skills", "astabyte-ui");
writeFileSync(join(DIR, "SKILL.md"), md);
mkdirSync(join(DIR, "references"), { recursive: true });
writeFileSync(join(DIR, "references", "catalogue.md"), catalogue);
// Rebuilt from scratch so a renamed or removed component leaves no stale file behind.
rmSync(join(DIR, "references", "usage"), { recursive: true, force: true });
mkdirSync(join(DIR, "references", "usage"));
const kit = uiItems.filter((i) => i.source === "kit" && hasUsage(i.slug));
for (const i of kit) writeFileSync(join(DIR, "references", "usage", `${i.slug}.md`), usage(i.slug));
console.log(`skills/astabyte-ui: ${uiItems.length} components, ${variantItems.length} variants, ${kit.length} usage files`);
