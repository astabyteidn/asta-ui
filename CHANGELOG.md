# Changelog

Releases are git tags (`vX.Y.Z`); pushing a tag deploys ui.astabyte.com. Merging to `main` does not.

## 0.16.0 — 2026-12-13

- **Illustrations.** A new page, `/illustrations`, has 15 spot illustrations: ink lines over watercolor washes. Each one is a single SVG. Click one to copy it. Use them for free in personal and commercial work.
- **Theme them with CSS.** Lines take the text colour. Set `--ill-wash` to your brand colour and `--ill-paper` to your background.
- **New blog cards.** Each blog card now shows the post's illustration instead of a live demo.
- **An Assets menu.** The navbar has one Assets menu for Icons, Logos, Isometric and Illustrations, each with a real preview. Isometric is no longer in the Motion menu.

## 0.15.0 — 2026-12-12

- **A lighter site.** Surfaces on ui.astabyte.com are flat, with no hairline or drop shadow. Every live demo sits in one frame around a stage.
- **Real components on the home page.** A wall of live components replaces the motion lab tabs and the timeline. Each tile opens its page.
- **Better on phones.** The docs keep 16px at the sides instead of 32px. The preview toolbar fits on one row from 390px, and the code tabs no longer hide behind Copy.
- **A brighter dark blue.** The dark brand blue goes from `#8aa4ff` to `#3385ff`. Blue text still passes 4.5:1, and labels on blue stay dark. This changes the `.dark` token, so dark installs get it too. Light stays `#2f54eb`.

## 0.14.0 — 2026-12-11

- **Every molecule and organism, reworked.** All 75 get a raised surface, one brand moment and one blue primary action. Boxes inside boxes, white slabs, clipped text and mono labels are gone.
- **Motion that tells you something.** The date range draws between its ends, a wrong field shakes once, the Pay button becomes a receipt and a finished step draws its tick. Most of it is transform and opacity, and Reduce motion turns it off.
- **Dark surfaces stack the right way.** A card is now lighter than the well it sits in, the same order as light. Hover, shadow and muted text are tuned to match.
- **A better toast.** Tap the stack to open it, press Escape to close it, and clear all of it at once. Timers wait while the tab is hidden.
- **A few defaults change.** `AnnouncementBar` starts in its subtle look; pass `variant="ink"` for the old one. `DataTable` shows your `actions` in a bar that rises when you select rows. New props: `Field` takes `valid` and `Carousel` takes `peek`.
- **Fixed.** Outline buttons show their top edge again in light. In HTML + CSS, the What's new tag filter works and the usage chart draws separate bars.

## 0.13.0 — 2026-12-09

- **Isometric scenes.** A new page, `/isometric`, has 16 animated line-art scenes on an isometric grid. Ten are about money: cash, coins, a wallet, a card payment, a transfer, a cash machine, a receipt, a savings jar, gold bars and a bank.
- **One SVG each, free to use.** Click a scene to copy it. The animation is inside the SVG, so it moves wherever you paste it. Use the scenes in personal and commercial work. No credit needed.
- **Theme them with CSS.** Lines take the text colour. Set `--iso-paper` and `--iso-accent` to match your ground and your brand. The motion stops when Reduce motion is on.

## 0.12.0 — 2026-12-08

- **A dark site.** ui.astabyte.com is dark only, with no toggle. The ground is near-black, panels sit one step lighter, and the brand blue is lighter with dark text on it.
- **A highlight token.** The lit top edge of kit surfaces uses the new `--highlight` token. It is white on light and a faint lift under `.dark`, so buttons, cards and inputs no longer get a bright white line on dark. Light looks the same. Installs still default to light.

## 0.11.3 — 2026-12-06

- **A sidebar on phones.** The panel bar starts with a sidebar button that opens the component list as a sheet from the left, with the current page in view. It stays one tap away while you scroll.
- **Browse components opens a component.** The hero button goes straight to the Button page instead of scrolling down to the list.

## 0.11.2 — 2026-12-06

- **Redrawn icons.** All 532 icons in the set are drawn again on one 24 grid with a 1.75 stroke, computed curves and even gaps. Related icons share one shape, and the ones that read wrong at small sizes are fixed. Names and the API don't change.
- **The kit uses them too.** About 380 inline icons in the components and 584 in the HTML examples now use the new drawings, with a stroke that follows the rendered size.

## 0.11.1 — 2026-12-05

- **A sign-in that looks like the kit.** The card and its six variants are built from Field, Input, PasswordInput, Checkbox, Badge, Avatar, OtpInput, PasswordField and Button, with one product mark on a brand tile, a soft brand wash and a brand primary button. Serif headlines, dark cards, mono kickers and made-up logos are gone. Social first no longer clips on phones.
- **Calmer field icons.** The password reveal shows a plain eye while hidden and draws the slash once the password is visible. Field icons use the 1.75 stroke of the icon set.
- **The agent skill asks for real colour.** It tells agents to build from kit parts, keep the brand blue visible and use sans labels, instead of a black and white screen.

## 0.11.0 — 2026-12-05

- **Ten SaaS organisms.** Usage and limits, audit log, roles and permissions, security settings, webhooks, feature flags, integrations, status page, what's new and a cancel flow.
- **At least three variants for every component.** 174 new variants, aui-069 to aui-242, each with its own demo.
- **The variants look finished.** Surfaces with a lit edge and a soft two-layer shadow, the kit Button, tighter type and resting states that look like a real product. Long amounts, paths and file names no longer get cut off on phones.
- **The Base UI switch keeps its size.** Its root renders inline-flex, so it no longer collapses to a thin line.

## 0.10.0 — 2026-12-03

- **A tactile Button.** Solid, accent and danger get a lit top edge, a faint sheen, an inner ring and a two-layer shadow. Outline gets a lit edge and a soft drop. Soft, ghost and link stay flat. React, Base UI and the HTML + CSS layer match.
- **The docs feel like an app.** A grey chrome around an inset white panel, a breadcrumb bar with View source, and a sidebar that folds into a tree with icons.
- **Components on a canvas.** One toolbar for Preview and Code, Base UI or Radix, phone width, pause and replay. Installation is one card with tabs.
- **A warm tactile site.** A soft grey ground, white panels, regular-weight headlines, sans labels and denser type. Site only: the published tokens don't change.
- **A new AI agents page,** built around example prompts, workflows and a real before and after.
- **Instrument Sans** is the site font.

## 0.9.9 — 2026-12-02

- **Base UI is the default.** `asta-ui init` and `add` use the Base UI build unless you pass `--radix`. The docs, the skill and the MCP server show Base UI first. `/r/<name>.json` and the `asta-ui` npm export stay on Radix.
- **The CLI stops hanging.** `init` and `add` write a `components.json` when there is none, so shadcn never waits on a prompt. `asta-ui --version` no longer crashes after it prints.
- **The skill builds whole pages.** It loads on its own for React + Tailwind work, composes pages from kit parts and keeps per-component usage in short references.
- **Lighter on load.** Kit components no longer force layout or build number formatters on mount. The accordion drops its primitive library, which cut 137 ms of main-thread work from one benchmark page.
- **Five button variants:** raised, split, group, status and icon toolbar.
- **Showcase.** Eight apps built only from the kit.
- **Astabyte Icons** across the kit.
- **Premium navbar.** A pill glides between links, the section on screen gets a brand dot, and the bar floats as an island once you scroll.
- **Skills before and after.** A new page compares agent builds with and without the skill, from real benchmark runs.
- **Phones and copy.** Home and component pages fit small screens, chart-card no longer widens the page, and component copy is one short line each.

## 0.9.8 — 2026-11-29

- **Menus behave.** Hovering a header or Navbar menu and then clicking it keeps it open. Closed menus leave the Tab order, and ↓ moves into an open menu. A Dialog reopened while it is closing shows up again.
- **Readable brand buttons in dark mode.** A new `on-brand` token puts dark text on the brand blue in dark mode (8.3:1) and white in light mode. Red, green and gold are gone: danger and error use ink, success uses the brand blue.
- **Lab blocks rest.** Motion blocks pause when they scroll offscreen or the tab is hidden, and stop once they settle.
- **Lighter hot paths.** Wordmarks, kanban, toasts, popovers and the AI chat measure once and look positions up by binary search, with one animation frame per batch of writes.

## 0.9.7 — 2026-11-27

- **Navbar dropdowns.** The kit Navbar takes plain dropdowns next to the mega menu. A menu with `list` opens a short list with icons right under its trigger. Moving between menus is quicker and slides less.
- **Sidebar rework.** The kit Sidebar has a wordmark, icon rows with a grey pill on the active one, a Pinned group, a promo card, a striped Upgrade button and the workspace switcher at the bottom.
- **Header menu.** Docs and Components open a mega menu with icons and a feature card. A pill follows the pointer across the header, and ← → move between items.
- **Home timeline.** The organisms section is now a scroll timeline of seven live demos, with a rail that fills as you scroll.
- **Calmer docs type.** Smaller titles and headings, a narrower column and tighter spacing, closer to a blog post.

## 0.9.6 — 2026-11-23

- **10 new kit components for AI products:** thinking, context meter, scrub input, model picker, citations, tool approval, agent plan, prompt composer, trace waterfall and API keys. Each works in React and in plain HTML + CSS (`asta.css` / `asta.js`). The kit now has 132 components.
- **4 new motion blocks:** fallback chain, autonomy dial, agent team and change ledger.
- **Quieter header.** Plain links with the current section in ink, no dropdown panels or sliding pill (the sidebar and ⌘K reach every component). GitHub is a plain link next to the motion switch. On phones there is one bar with search and a menu: no second "Docs" bar on component pages. The menu holds the site links in a compact grid, GitHub, the motion switch and the full component index with its filter, with Hire us pinned at the bottom.
- **New sidebar.** One plain list with guides, kit and motion together: no Kit / Motion tabs, no folding groups, counts, ids or dots. Group headings stick while you scroll, rows react at once with no sliding highlight, and the current page stays marked. Scrolling to the end of the list no longer scrolls the page. In the filter, ↑ ↓ pick a result and Enter opens it.

## 0.9.5 — 2026-11-22

- **Home: no charts in Try one.** The featured stage opens with Now playing and shows Plan switcher in place of Price chart and Order book.

## 0.9.4 — 2026-11-21

- **12 new kit components:** countdown, meter, menubar, phone input, sortable list, cookie consent, chart card, invoice, inbox, file manager, billing and testimonials. Each works in React and in plain HTML + CSS (`asta.css` / `asta.js`). The kit now has 122 components.
- **4 new motion blocks:** watchlist, split bill, flash sale and price alert.
- **Pause motion.** A Pause button in the header, on every preview frame and on blog demos stops looping animation. The choice is remembered.
- **Exits use ease-out**, the ⌘K palette fades in over 120 ms, and nothing scales in from zero any more (small dots excepted).
- **Colour is never the only signal.** Price moves carry an arrow or a sign, statuses carry a word, and avatar status dots differ in shape.
- **Easier-to-read secondary text.** The `mute` colour is darker in light mode (5.2:1 contrast instead of 3.4:1) and slightly lighter in dark mode.
- **Forms:** correct `autocomplete` and `inputmode`, paste always allowed, errors appear when you leave a field and say how to fix it, focus moves to the first invalid field on submit, and inputs are 16px on phones so iOS doesn't zoom.
- **Site:** a "Skip to content" link, keyboard focus no longer hides under the header, and 44px header buttons on touch screens.
- **SKILL.md** lists these rules, so agents using the kit follow them too.

## 0.9.3 — 2026-11-21

- **Blog: motion and web techniques.** 15 posts at https://ui.astabyte.com/blog with 35 live demos you can replay and tweak, and the code that runs them: easing curves, duration and distance, springs, stagger, FLIP, scroll-driven animation, `@starting-style`, View Transitions, fluid type with `clamp()`, container queries, `:has()` and keeping motion smooth on mid-range phones. Each post lists browser support and the fallback. `/blog/motion-that-feels-good` now redirects to `/blog/easing`.
- **Blog layout** matches the rest of the site: section header, topic tabs and a card grid where each post shows its own demo.
- **Steadier nav menus.** Components and Motion open after a short hover pause instead of on any pass of the pointer, switch instantly once one is open, and stay open when you click right after hovering. Each panel ends with an "All components" or "All motion" link.
- **README** shows the npm version and downloads.

## 0.9.2 — 2026-11-21

- **Blog.** Short posts on interface design at https://ui.astabyte.com/blog: touch target sizes, motion timing, hierarchy in dense UI, and empty, loading and error states. Each one has numbers you can copy.
- **Design by Astabyte** is linked from the header, the phone menu and the footer. It is our browser design editor, where AI agents work on the same canvas as you.

## 0.9.1 — 2026-11-19

- **Temporary CDN updates faster.** https://ui.astabyte.com/cdn/asta.css and `asta.js` now cache for 10 minutes without a day-long stale window, so a release shows up there within minutes instead of hours. Pinned jsDelivr links are unchanged.

## 0.9.0 — 2026-11-19

- **One way in besides React: HTML + CSS.** The Go + htmx templ port is gone. The CSS layer already covers Go (`html/template`), Django, Rails, Laravel and htmx with the same look, so keeping a second copy of every component wasn't worth it. https://ui.astabyte.com/go now redirects to https://ui.astabyte.com/css.
  - Coming from the Go module: link `asta.css` and `asta.js` and use the `asta-*` classes in your templates. The markup is on every component page under "HTML + CSS". `go/v0.8.0` stays on the Go proxy but gets no updates.
  - The runtime (`asta.js`) moved to `packages/asta-ui/css/runtime/`. It behaves the same, and htmx swaps still need no re-init.
- **HTML + CSS guide:** new sections for server templates (Go, Django, Rails) and htmx.

## 0.8.0 — 2026-11-19

- **Go + htmx.** The whole main kit as [templ](https://templ.guide) components in the Go module `github.com/astabyteidn/asta-ui/go`: forms, overlays, navigation, data views, feedback and blocks, 100+ components in all. CSS, JS and htmx 2 are embedded, so a Go app still ships as one binary. Docs at https://ui.astabyte.com/go.
  - htmx helpers: `ui.Toast` (with an optional action button), `ui.CloseDialog` and `ui.OpenDialog` go out in `HX-Trigger`; buttons show their spinner during their own request.
  - Two examples: a team settings app and a gallery of every component with its htmx endpoints.
  - Asset URLs carry a content hash, so they cache for a year and still update.
  - Tagged `go/vX.Y.Z` with every release.
- **HTML + CSS.** The same look without React or Go, for html/template, htmx, Rails, Django or plain HTML ([#14](https://github.com/astabyteidn/asta-ui/issues/14)). The npm package now ships `css/`: `tokens.css` and `components.css` (semantic `.asta-*` classes) for a Tailwind v4 build, plus a prebuilt `asta.css` and `asta.js` to link from https://ui.astabyte.com/cdn/asta.css (temporary) or jsDelivr (pinned). Docs at https://ui.astabyte.com/css.
- **Changelog page** at https://ui.astabyte.com/changelog, built from this file.

## 0.7.0 — 2026-11-19

- **Skills that update themselves.** A third agent skill, `astabyte-skills-update`, plus `npx asta-ui skills install | update | status | auto`. Every skill now checks https://ui.astabyte.com/skills.json once a session and rewrites only what changed. `skills auto` adds a Claude Code SessionStart hook that checks once a day.
- **Astabyte MCP server** at https://ui.astabyte.com/mcp (Streamable HTTP, no key, read-only): search components, get one with its install command and source, setup steps, the design guide, example requests and the current skills. It runs on the site, so it never goes stale.
- Skill files are served at `/skills/<name>/<path>`.

## 0.6.1 — 2026-11-19

- **A shorter, calmer home.** About 6k px instead of 14k. One live stage with a pick list replaces the bento, the kit shows six live demos per layer with the rest as a directory, the motion lab shows six with a Show all button, and a stat row replaces the spec sheet.
- Trading demos use the ASTA ticker instead of ACME.

## 0.6.0 — 2026-11-19

- **Editor kit: four new components** for design and file-browser apps.
  - **Tool dock:** the floating tool bar. A highlight slides to the active tool, tooltips show the name and shortcut, and single-key shortcuts work anywhere on the page.
  - **Properties panel:** an inspector with collapsible sections, number fields you drag to scrub (Shift ×10, Alt ×0.1, ↑ ↓ to step) and a colour field with a swatch and hex input.
  - **File card:** a thumbnail, kind icon, name and edit time. The preview zooms a little on hover, the star pops, and the same props render a list row.
  - **Workspace switcher:** the picker at the top of an app sidebar, with an account header, plan tags, a check on the current workspace and full keyboard support.

## 0.5.1 — 2026-11-19

- **Lighter pages.** The Code tab mounts its highlighted source the first time you hover, focus or open it, so pages with many variants carry half the DOM: navbar 19.7k → 9.4k nodes, input 7.3k → 2.8k.
- **Icons stay on /icons.** The header ships only the core icons, and the full set of 532 with its hover CSS loads on the icons page alone.

## 0.5.0 — 2026-11-19

- **35 form variants, 28 → 63.**
  - **Input (aui-029–034):** floating label, search with recents, prefix and suffix, live validation, title to slug and a rolling amount field.
  - **Textarea, password and OTP (aui-035–042):** character budget, notes card, product review, code snippet, strength dial, rule tiles, split code and dark verify.
  - **Select, combobox, tags and dates (aui-043–051):** rich options, inline pill, grouped time zones, multi assign, create on enter, email chips, suggested tags, two-month range and quick presets.
  - **Checkbox, radio, switch and slider (aui-052–063):** add-on cards, task list, permission tree, plan picker, segmented range, swatches, settings rows, icon thumb, theme, value bubble, stepped and volume.
- **Icons, 131 → 532** in 22 groups, each with its own hover move. The /icons page has search, size and stroke sliders, category chips and keyboard navigation.
- **Logos:** a new /logos page with 215 product and tech logos from Simple Icons (CC0). Copy as SVG or JSX, in mono or brand colour.
- **Header:** 56px, one pill that slides between links and rests on the current section, and tile menus for Components and Motion. Once you scroll it turns solid paper, with no blur, fade tail or border.
- **Sidebar:** the filter and the Kit / Motion tabs stay pinned while the list scrolls, and focus rings are no longer clipped.

## 0.4.0 — 2026-11-19

- **20 new variants, 8 → 28.**
  - **Navbar (aui-009–014):** compact bars with 14px links and small buttons. Minimal, Wordmark and Docs have mega menus of tiles. Glass pill floats over a painted hero, App header opens a command palette, Reading swaps its links for the title and a live percent read.
  - **Sign-in (aui-015–020):** magic link, painted split, social first, two-step, passkey and sign up.
  - **Pricing (aui-021–024):** comparison table, painted plan, usage calculator and tier picker.
  - **Footer (aui-025–028):** minimal, dark glow, landscape and status.
  - A few variants use public-domain paintings (Seurat, Monet, Van Gogh, Pissarro) from `public/lab/art/`.
- **Demos say Astabyte.** Every brand in components and demos is now Astabyte. Other companies are plain descriptions.
- **Performance standard.** `bun run perf` checks every component for layout animation, leaked timers and listeners, bare `<style>` tags, unpaused loops and file size. It runs in CI. The indeterminate spinner now moves with transform only.
- **Smoother docs.** Previews keep their height after they unmount, so scrolling never jumps. Preview and Code switch without the two panels overlapping, and the tabs work with arrow keys.

## 0.3.0 — 2026-11-18

- **Kit, 30 → 68 components.**
  - **Atoms:** rating, progress (`ProgressBar`, `ProgressRing`), alert, breadcrumb, pagination, copy button (`ClipboardButton`), toggle group, range slider, color picker, avatar group (`AvatarStack`) and inline edit.
  - **Molecules:** date picker, combobox, stepper, file upload, OTP input, popover, drawer, password input (`PasswordField`), timeline, carousel, stat card, empty state, context menu, hover card, tree view, image compare and announcement bar.
  - **Organisms:** data table, sidebar, kanban board, onboarding checklist, comments, AI chat, event calendar, checkout, team members and notification center.
  - Names that already existed in the package keep their old meaning. The new ones get their own names, shown in brackets above.
- **Motion lab, 24 → 34 cards:** plan switcher, shipment tracker, payment received, wishlist, chat thread, seat picker, now playing, booking slots, notification stack and token swap.
- **Icons, 40 → 131.** 91 new icons, each with its own small hover move: the clock hand spins, the wifi bars light up one by one, the compass needle swings.

## 0.2.1 — 2026-11-18

- **Release:** the npm package is published by GitHub Actions through Trusted Publishing. No npm token in CI.
- **Package build:** types come from one tsc run, so building the package takes seconds and fits in CI memory.

## 0.2.0 — 2026-11-17

- **Radix or Base UI:** every interactive component now also ships on [Base UI](https://base-ui.com) (`@base-ui/react`), with the same props, look and motion: accordion, avatar, button (`asChild` via `useRender`), checkbox, command palette, dialog, dropdown menu, radio group, segmented control, select (plain and searchable), slider, switch, tabs, tooltip and the AI prompt box (`textarea-aui-008`). Components that use them (pricing, navbar, footer, sign-in, settings panel) come in both builds too.
- **Registry:** `/r/base/<slug>.json` is the Base UI build, `/r/radix/<slug>.json` (and `/r/<slug>.json` as before) the Radix build; Base UI indexes at `/r/base/registry.json`. Base UI items depend on `@base-ui/react` and pull in the Base UI build of their kit dependencies.
- **CLI:** `npx asta-ui@latest init [--base]` sets up shadcn and the `@astabyte` registry; `npx asta-ui@latest add <names...> [--base]`, `list` and `prompt`. It is now the main install command across the site; the plain shadcn command stays as a second line.
- **Docs:** a global **Primitive: Radix | Base UI** switch (remembered, or `?primitive=base`) swaps install commands, code, prompts and the live preview without a layout shift; the spec card names the primitive. Introduction and Installation explain the choice.
- **npm package `asta-ui`:** the CLI's package is now also a component library. `import { Dialog, Button, PriceChart, TextareaAui003 } from "asta-ui"` is the Radix build, `"asta-ui/base"` the Base UI build, `"asta-ui/<slug>"` and `"asta-ui/base/<slug>"` one component at a time, and `import "asta-ui/styles.css"` adds the tokens plus an `@source` line for Tailwind v4. ESM with types, every module `"use client"`, `sideEffects` only for CSS; `react`/`react-dom` are peers, `radix-ui` and `@base-ui/react` optional peers. Built from the same sources as the registry (`bun packages/asta-ui/build.ts`). Button's inline spinner is exported as `ButtonSpinner` so `Spinner` stays the standalone loader.
- **Docs:** component pages have a third install step, **Package** (switch-aware: `asta-ui` + `radix-ui`, or `asta-ui/base` + `@base-ui/react`); Installation has an "Install as a package" section. pnpm is the first package-manager tab everywhere.
- **Fix:** price chart, candlesticks and order book seed their first frame deterministically, so server-rendered markup matches the client (no hydration mismatch, and Next.js prerendering with Cache Components works).
- Prompts, the agent skill and `llms.txt` cover both builds, the CLI and the package.
- **Astabyte Icons:** a separate icon set, not part of the kit, (40 icons, 24 grid, 1.75 stroke) at `/icons`. Each icon has its own hover motion, click to copy the SVG. Button arrows, search and the header use it.
- **Header:** GitHub link with the star count, an Icons link and a Beta badge. Search (⌘K) runs on our command palette, with fuzzy matching on names and descriptions.
- **Card checkout:** redesigned as a white illustrated card with the back peeking out behind. The front slides aside for the CVC.
- **Docs:** rewritten in short plain sentences, bigger type, centred layout up to 1600px. Popups open without jank: no backdrop blur, keyframes hoisted once.

## 0.1.0 — 2026-11-17

First release.

- **Kit:** 30 everyday components by atomic layer (atoms, molecules, organisms), light tokens, pointer + touch + keyboard. Interactive components built on Radix primitives (`radix-ui`): dialog, dropdown menu, select, tooltip, tabs, accordion, checkbox, switch, slider, radio group, segmented control, avatar, command palette. Exit animations, origin-aware popups and reduced-motion support throughout.
- **Motion lab:** 24 motion components, including trading (price chart, candlesticks, order book, trade ticket), payments (card checkout, payment status, payment methods) and ecommerce (add to cart, product options, free shipping bar).
- **Variants:** standalone takes on a kit component with global ids (`aui-001`, `aui-002`…), each installable on its own (`/r/textarea-aui-003.json`) and shown on the base page under Variants. Starts with 8 textareas: labelled, auto-grow, chat composer, floating label, Markdown toolbar, mentions & commands, validation and AI prompt box.
- **shadcn registry:** `npx shadcn@latest add https://ui.astabyte.com/r/<slug>.json`, or `@astabyte/<slug>` with the registry namespace; index at `/r/registry.json`.
- **Any React framework:** Next.js, Vite, React Router, Astro (islands) and TanStack Start.
- **AI agents:** `astabyte-ui` agent skill (`npx skills add astabyteidn/asta-ui`, also at `/skill.md`), `/llms.txt`, and shadcn MCP support.
- **Prompts:** copy-ready prompts for Claude Code, Cursor, Codex, v0 and Lovable: a "Copy prompt" button and an "Or ask your AI agent" step on every component page, and a `/prompts` page with a starter prompt and use cases (trading dashboard, checkout, settings, landing page, sign-in).
