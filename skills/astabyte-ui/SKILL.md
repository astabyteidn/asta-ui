---
name: astabyte-ui
description: Build React UI with Astabyte UI (ui.astabyte.com), a motion-first shadcn component kit. Use when the user wants buttons, inputs, selects, menus, toasts, dialogs, a navbar, pricing, sign-in, settings or footer sections, or motion components for trading (price chart, candlesticks, order book, trade ticket), payments (card checkout, payment status, payment methods) or ecommerce (add to cart, product options, free shipping bar), or asks to install a component from ui.astabyte.com or the @astabyte registry.
---

# Astabyte UI

A React 19 + Tailwind CSS v4 component kit with hand-tuned motion, distributed as a [shadcn](https://ui.shadcn.com) registry. Components are copied into the project as source by default; the same components are also an npm library (`asta-ui`) for projects that would rather import than own them. Interactive components (dialog, dropdown menu, select, tooltip, tabs, accordion, checkbox, switch, slider, radio group, segmented control, avatar, command palette) come in two builds with the same props, look and motion: on Radix (`radix-ui`) or on Base UI (`@base-ui/react`). The headless library handles behaviour (focus trap, keyboard, ARIA); Astabyte adds the styling and motion. Use the build that matches the project: if it already depends on `@base-ui/react` (or `components.json` has a `base-*` style, or the `@astabyte` registry points at `/r/base/`), use Base UI; if it has `radix-ui` or `@radix-ui/*`, use Radix. Don't mix the two in one project.

- **Kit** (94): everyday building blocks by atomic layer (Atoms, Molecules, Organisms).
- **Motion lab** (42): focused motion components for real products: trading, payments, ecommerce, plus interaction pieces.

Browse: https://ui.astabyte.com · Machine-readable index: https://ui.astabyte.com/llms.txt · Registry index: https://ui.astabyte.com/r/registry.json (Base UI: https://ui.astabyte.com/r/base/registry.json)

## Keep this skill current

Astabyte updates this skill with every release. Once per session, before your first Astabyte task, run `npx -y asta-ui@latest skills update --quiet --daily`. It compares your copy with https://ui.astabyte.com/skills.json, rewrites only skills that changed and prints nothing when all are current. If it updated this skill, re-read it. No network? Carry on with this copy. The live catalogue is also on the MCP server at https://ui.astabyte.com/mcp.

## Install a component

Works in any React + Tailwind v4 project: Next.js, Vite, React Router, Astro (React islands), TanStack Start, Laravel + Inertia. Set up once (runs `shadcn init` when there is no `components.json`, then adds the `@astabyte` registry):

```sh
pnpm dlx asta-ui@latest init            # Radix
pnpm dlx asta-ui@latest init --base     # Base UI
```

Then add components by slug (several at once is fine). Without a flag the CLI uses what `init` chose; `--base` / `--radix` override it. Extra flags (`-y`, `-o`, `-p`) go to shadcn. `npx`, `bunx` and `yarn dlx` work too.

```sh
pnpm dlx asta-ui@latest add <slug> [<slug>...] [--base]
pnpm dlx asta-ui@latest list [search]
pnpm dlx asta-ui@latest prompt <slug>
```

Or with the shadcn CLI directly:

```sh
pnpm dlx shadcn@latest add https://ui.astabyte.com/r/<slug>.json        # Radix (also /r/radix/<slug>.json)
pnpm dlx shadcn@latest add https://ui.astabyte.com/r/base/<slug>.json   # Base UI
pnpm dlx shadcn@latest add @astabyte/<slug>             # with the namespace below
```

```json
{ "registries": { "@astabyte": "https://ui.astabyte.com/r/{name}.json" } }
```

(For Base UI use `https://ui.astabyte.com/r/base/{name}.json`. Items without primitives are identical in both.)

The file lands in `components/astabyte/`, its npm dependencies are installed and its colour tokens are merged into the project CSS. Import it from there, e.g. `import { Button } from "@/components/astabyte/button"`. Open `https://ui.astabyte.com/<slug>` for the usage example (the demo is the usage code).

Without the CLI: open the component page, copy the file(s) under Manual, and add the tokens from the page's `globals.css` tab.

## Or use the npm package

When the project should take updates instead of owning the source (or the user asks for a package), install the library build of the same components:

```sh
pnpm add asta-ui radix-ui          # Radix build
pnpm add asta-ui @base-ui/react    # Base UI build
```

```css
@import "tailwindcss";
@import "asta-ui/styles.css";   /* tokens (:root light, .dark), eases and @source for the component classes */
```

```tsx
import { Button, Dialog, PriceChart, TextareaAui003 } from "asta-ui"; // Radix
import { Dialog } from "asta-ui/base";                                // Base UI
import { PriceChart } from "asta-ui/price-chart";                     // one component: "asta-ui/<slug>" or "asta-ui/base/<slug>"
```

Names: kit items by component name (`Dialog`, `Select`, `Toaster` for toast), motion blocks by component name (`PriceChart`, `OrderBook`), variants by id in PascalCase (`TextareaAui003`, also by name, e.g. `ChatComposer`). Button's inline spinner is `ButtonSpinner`; `Spinner` is the standalone loader. Customise through props and the tokens; don't patch files in node_modules. If Tailwind misses classes, add `@source "../node_modules/asta-ui/dist";` (relative to the stylesheet). Don't mix the package and copied files of the same component.

## Rules when using or editing these components

- **Tokens, never hard-coded colours.** Use `paper` / `paper-2` (surfaces), `ink` / `ink-2` (text), `mute` (secondary text), `brand` (the one highlight colour) and `signal`, as Tailwind classes (`bg-paper`, `text-ink`, `text-mute`, `bg-brand`) or `var(--color-*)`. Canvas code reads them with `getComputedStyle`. Rebrand by remapping the tokens, not by editing components.
- **One accent.** Keep to dark/light surfaces, greys and the accent. In market UI, up = accent and down = neutral (no green/red unless the user asks).
- **Motion:** animate `transform` and `opacity` only; ease with `cubic-bezier(.16,1,.3,1)` or springs, exits included (never `ease-in`); interpolate values every frame rather than stepping; loops fade out instead of snapping back; honour `prefers-reduced-motion`.
- **Motion budget:** a press 100–160ms, tooltips and menus 120–250ms, dialogs and drawers 200–500ms, exits quicker than entrances. Things opened from the keyboard many times a day (command palette) appear at once or fade in 120ms at most. Surfaces enter from scale 0.9 or more with opacity, never `scale(0)`. List transitioned properties, never `transition-all`.
- **Pause:** anything that moves on its own for more than 5 seconds needs a visible, keyboard-reachable pause (WCAG 2.2.2). Put one switch in a shared place (the page header or the frame around the demos), not one per block.
- **States:** a component that shows data covers loading, empty, error and long content, plus disabled and success where they can happen. Loading keeps the final layout.
- **Colour is never the only signal:** up/down, paid/failed and positive/negative also get a sign, an arrow or a word. Text stays at least 4.5:1 on `paper` and `paper-2`; don't fade `text-mute` further on text that matters.
- **Forms:** the right `type`, `name`, `autocomplete` and `inputmode`; never block paste; a visible label on every field (the placeholder is an example, not the label); errors on blur or submit, not while typing, and a failed submit focuses the first invalid field; 16px field text on phones.
- **Copy:** buttons are verb + object ("Save changes", not "Submit"); errors say what went wrong and how to fix it; no slop words (seamless, powerful, effortless, unlock, elevate) and no stock names (John Doe, Jane Smith, Acme).
- **Inputs:** every interactive piece supports pointer, touch and keyboard; keep focus rings (`focus-visible:ring-brand`).
- Components are client components (`"use client"`, ignored outside Next.js). In Astro, render them as islands with `client:visible`.
- Keep to one primitive library: install every Astabyte UI component with the same build (`--base` or not).
- Use fake data and fake brands in demos.
- **Finish by looking:** render the result at 390px and 1440px, do a keyboard-only pass (Tab, Enter, Esc, arrows), turn on reduced motion, and tell the user what you could not check.

## Example requests

Typical things users ask for, and the components that cover them (more at https://ui.astabyte.com/prompts):

- **Trading dashboard**: A live market view: price line, candlesticks, order book and a ticket to place orders. Components: `price-chart`, `candlestick`, `order-book`, `trade-ticket`, `segmented-control`, `toast`.
- **Checkout**: Cart to paid: product options, add to cart, free-shipping progress, payment methods, card form and payment status. Components: `variant-picker`, `add-to-cart`, `cart-drawer`, `pay-methods`, `card-checkout`, `payment-status`.
- **Settings page**: Account and preferences with tabs, switches, selects, sliders and a save toast. Components: `settings-panel`, `tabs`, `switch`, `select`, `slider`, `field`, `button`, `toast`.
- **Landing page**: A product landing page: navbar, hero with motion buttons, pricing and footer. Components: `navbar`, `motion-button`, `badge`, `pricing`, `footer`.
- **Sign-in**: Auth screen with inputs, a hold-to-confirm action and the command palette for power users. Components: `sign-in`, `input`, `checkbox`, `hold-to-confirm`, `command-palette`.

## Catalogue: kit

| Component | Group | What it does | Primitives |
|---|---|---|---|
| [Button](https://ui.astabyte.com/button) `button` | Atoms | Seven variants, four sizes and a loading state that keeps its width. | Radix + Base UI |
| [Motion buttons](https://ui.astabyte.com/motion-button) `motion-button` | Atoms | Buttons with rolling labels, a cursor fill and a copy tick. | — |
| [Input](https://ui.astabyte.com/input) `input` | Atoms | Text field with icons, clear, reveal and error states. | — |
| [Textarea](https://ui.astabyte.com/textarea) `textarea` | Atoms | Grows with its text and counts what's left. | — |
| [Checkbox](https://ui.astabyte.com/checkbox) `checkbox` | Atoms | A tick that draws itself in, plus indeterminate. | Radix + Base UI |
| [Switch](https://ui.astabyte.com/switch) `switch` | Atoms | A switch whose thumb stretches while pressed. | Radix + Base UI |
| [Slider](https://ui.astabyte.com/slider) `slider` | Atoms | Single value with a bubble, ticks and keys. | Radix + Base UI |
| [Badge](https://ui.astabyte.com/badge) `badge` | Atoms | Status and counts, with a dot, a pulse or a remove button. | — |
| [Avatar](https://ui.astabyte.com/avatar) `avatar` | Atoms | Image or initials, with a status dot. | Radix + Base UI |
| [Kbd](https://ui.astabyte.com/kbd) `kbd` | Atoms | Key caps that press with the real key. | — |
| [Spinner](https://ui.astabyte.com/spinner) `spinner` | Atoms | Ring, dots, bars and orbit loaders. | — |
| [Tooltip](https://ui.astabyte.com/tooltip) `tooltip` | Atoms | Short delay once, then instant between targets. | Radix + Base UI |
| [Skeleton](https://ui.astabyte.com/skeleton) `skeleton` | Atoms | Shimmering placeholders that keep the layout. | — |
| [Rating](https://ui.astabyte.com/rating) `rating` | Atoms | Stars with hover preview and half steps. | — |
| [Progress](https://ui.astabyte.com/progress) `progress` | Atoms | A bar or ring that eases to each value. | — |
| [Alert](https://ui.astabyte.com/alert) `alert` | Atoms | An inline callout for info, success or warning. | — |
| [Breadcrumb](https://ui.astabyte.com/breadcrumb) `breadcrumb` | Atoms | A trail home that folds the middle when tight. | — |
| [Pagination](https://ui.astabyte.com/pagination) `pagination` | Atoms | Pages with a marker that slides to the pick. | — |
| [Copy button](https://ui.astabyte.com/copy-button) `copy-button` | Atoms | Click to copy, see the check. | — |
| [Toggle group](https://ui.astabyte.com/toggle-group) `toggle-group` | Atoms | Press one or many, the highlight slides. | — |
| [Range slider](https://ui.astabyte.com/range-slider) `range-slider` | Atoms | Two thumbs that keep a gap and never cross. | — |
| [Color picker](https://ui.astabyte.com/color-picker) `color-picker` | Atoms | Swatches plus a hex field. | — |
| [Avatar group](https://ui.astabyte.com/avatar-group) `avatar-group` | Atoms | Stacked avatars that spread on hover. | Radix + Base UI |
| [Inline edit](https://ui.astabyte.com/inline-edit) `inline-edit` | Atoms | Click the text to edit, Enter saves, Esc undoes. | — |
| [Countdown](https://ui.astabyte.com/countdown) `countdown` | Atoms | Time left, with digits that roll. | — |
| [Meter](https://ui.astabyte.com/meter) `meter` | Atoms | How much of a limit is used, split into parts. | — |
| [Thinking](https://ui.astabyte.com/thinking) `thinking` | Atoms | A model's reasoning, with a live timer. | — |
| [Context meter](https://ui.astabyte.com/context-meter) `context-meter` | Atoms | A ring for context window use, with a breakdown. | — |
| [Scrub input](https://ui.astabyte.com/scrub-input) `scrub-input` | Atoms | Drag the label to scrub a number, or type a sum. | — |
| [Radio group](https://ui.astabyte.com/radio-group) `radio-group` | Molecules | Pick one, as cards or a list. | Radix + Base UI |
| [Segmented control](https://ui.astabyte.com/segmented-control) `segmented-control` | Molecules | A pill that slides between options. | Radix + Base UI |
| [Tabs](https://ui.astabyte.com/tabs) `tabs` | Molecules | Tabs with a stretching indicator. | Radix + Base UI |
| [Form field](https://ui.astabyte.com/field) `field` | Molecules | Label, hint and error around any input. | — |
| [Select](https://ui.astabyte.com/select) `select` | Molecules | A listbox with type-ahead and keys. | Radix + Base UI |
| [Dropdown menu](https://ui.astabyte.com/dropdown-menu) `dropdown-menu` | Molecules | Actions with icons, shortcuts and groups. | Radix + Base UI |
| [Accordion](https://ui.astabyte.com/accordion) `accordion` | Molecules | Sections that open one or many at a time. | Radix + Base UI |
| [Toast](https://ui.astabyte.com/toast) `toast` | Molecules | Stacked notices that fan out and swipe away. | — |
| [Number input](https://ui.astabyte.com/number-input) `number-input` | Molecules | A stepper that repeats while held. | — |
| [Tag input](https://ui.astabyte.com/tag-input) `tag-input` | Molecules | Enter or comma adds a tag, Backspace removes. | — |
| [Dialog](https://ui.astabyte.com/dialog) `dialog` | Molecules | A modal that traps focus and closes on Esc. | Radix + Base UI |
| [Date picker](https://ui.astabyte.com/date-picker) `date-picker` | Molecules | One day or a range from a sliding month. | — |
| [Combobox](https://ui.astabyte.com/combobox) `combobox` | Molecules | Type to filter, pick one or many. | — |
| [Stepper](https://ui.astabyte.com/stepper) `stepper` | Molecules | Numbered steps that turn into checks. | — |
| [File upload](https://ui.astabyte.com/file-upload) `file-upload` | Molecules | Drop or browse, with progress per file. | — |
| [OTP input](https://ui.astabyte.com/otp-input) `otp-input` | Molecules | Boxes for a one-time code, paste fills all. | — |
| [Popover](https://ui.astabyte.com/popover) `popover` | Molecules | A panel that opens from its trigger and flips. | — |
| [Drawer](https://ui.astabyte.com/drawer) `drawer` | Molecules | A sheet from the side or the bottom. | — |
| [Password input](https://ui.astabyte.com/password-input) `password-input` | Molecules | A new password with a strength meter and rules. | — |
| [Timeline](https://ui.astabyte.com/timeline) `timeline` | Molecules | Events on a line that fill as you go. | — |
| [Carousel](https://ui.astabyte.com/carousel) `carousel` | Molecules | Swipe, drag or step through slides. | — |
| [Stat card](https://ui.astabyte.com/stat-card) `stat-card` | Molecules | A KPI with a count-up and a sparkline. | — |
| [Empty state](https://ui.astabyte.com/empty-state) `empty-state` | Molecules | What a list shows when it's empty. | Radix + Base UI |
| [Context menu](https://ui.astabyte.com/context-menu) `context-menu` | Molecules | Right-click menu that stays on screen. | — |
| [Hover card](https://ui.astabyte.com/hover-card) `hover-card` | Molecules | A preview card on hover or focus. | — |
| [Tree view](https://ui.astabyte.com/tree-view) `tree-view` | Molecules | Nested folders with full keyboard support. | — |
| [File card](https://ui.astabyte.com/file-card) `file-card` | Molecules | A file with a thumbnail, name and star. | — |
| [Workspace switcher](https://ui.astabyte.com/workspace-switcher) `workspace-switcher` | Molecules | The workspace picker atop a sidebar. | — |
| [Tool dock](https://ui.astabyte.com/tool-dock) `tool-dock` | Molecules | A design editor's floating tool bar. | — |
| [Image compare](https://ui.astabyte.com/image-compare) `image-compare` | Molecules | Drag to compare before and after. | — |
| [Announcement bar](https://ui.astabyte.com/announcement-bar) `announcement-bar` | Molecules | A slim banner that rotates messages. | — |
| [Menubar](https://ui.astabyte.com/menubar) `menubar` | Molecules | File, Edit, View, like a desktop app. | — |
| [Phone input](https://ui.astabyte.com/phone-input) `phone-input` | Molecules | Country picker and a number that formats. | — |
| [Sortable list](https://ui.astabyte.com/sortable-list) `sortable-list` | Molecules | Drag or use keys to reorder rows. | — |
| [Cookie consent](https://ui.astabyte.com/cookie-consent) `cookie-consent` | Molecules | Ask once, with a switch per category. | Radix + Base UI |
| [Model picker](https://ui.astabyte.com/model-picker) `model-picker` | Molecules | Pick a model by speed, smarts and context. | — |
| [Citations](https://ui.astabyte.com/citations) `citations` | Molecules | Numbered sources you can preview inline. | — |
| [Tool approval](https://ui.astabyte.com/tool-approval) `tool-approval` | Molecules | Ask before an agent runs a tool. | — |
| [Agent plan](https://ui.astabyte.com/agent-plan) `agent-plan` | Molecules | An agent's steps as they run. | — |
| [Navbar](https://ui.astabyte.com/navbar) `navbar` | Organisms | A site header with a morphing mega menu. | Radix + Base UI |
| [Sign-in card](https://ui.astabyte.com/sign-in) `sign-in` | Organisms | Email, password and social sign-in. | Radix + Base UI |
| [Properties panel](https://ui.astabyte.com/properties-panel) `properties-panel` | Organisms | A design editor's inspector. | — |
| [Pricing](https://ui.astabyte.com/pricing) `pricing` | Organisms | Plans with a monthly and yearly switch. | Radix + Base UI |
| [Command palette](https://ui.astabyte.com/command-palette) `command-palette` | Organisms | Search and run anything from the keyboard. | Radix + Base UI |
| [Settings panel](https://ui.astabyte.com/settings-panel) `settings-panel` | Organisms | Settings with a save bar that appears on change. | Radix + Base UI |
| [Footer](https://ui.astabyte.com/footer) `footer` | Organisms | Link columns, a newsletter field and a wordmark. | Radix + Base UI |
| [Data table](https://ui.astabyte.com/data-table) `data-table` | Organisms | Sort, search, select and page. | — |
| [Sidebar](https://ui.astabyte.com/sidebar) `sidebar` | Organisms | An app sidebar with groups and a workspace menu. | Radix + Base UI |
| [Kanban board](https://ui.astabyte.com/kanban) `kanban` | Organisms | Drag cards across columns, keys too. | Radix + Base UI |
| [Onboarding checklist](https://ui.astabyte.com/onboarding) `onboarding` | Organisms | A setup checklist that opens the next step. | Radix + Base UI |
| [Comments](https://ui.astabyte.com/comments) `comments` | Organisms | A thread with replies and likes. | Radix + Base UI |
| [AI chat](https://ui.astabyte.com/ai-chat) `ai-chat` | Organisms | An assistant panel that streams replies. | — |
| [Event calendar](https://ui.astabyte.com/event-calendar) `event-calendar` | Organisms | A month of events and a day list. | — |
| [Checkout](https://ui.astabyte.com/checkout) `checkout` | Organisms | Contact, shipping and payment on one page. | Radix + Base UI |
| [Team members](https://ui.astabyte.com/team-members) `team-members` | Organisms | Invite people and set their roles. | Radix + Base UI |
| [Notification center](https://ui.astabyte.com/notification-center) `notification-center` | Organisms | A bell and a panel of updates by day. | Radix + Base UI |
| [Chart card](https://ui.astabyte.com/chart-card) `chart-card` | Organisms | Area, line and bar charts in plain SVG. | — |
| [Invoice](https://ui.astabyte.com/invoice) `invoice` | Organisms | Line items, tax, total and a pay button. | Radix + Base UI |
| [Inbox](https://ui.astabyte.com/inbox) `inbox` | Organisms | A mail list with a reading pane. | Radix + Base UI |
| [File manager](https://ui.astabyte.com/file-manager) `file-manager` | Organisms | Folders, files and storage. | Radix + Base UI |
| [Billing](https://ui.astabyte.com/billing) `billing` | Organisms | Plan, usage, card and past invoices. | Radix + Base UI |
| [Testimonials](https://ui.astabyte.com/testimonials) `testimonials` | Organisms | Customer quotes as a marquee or a grid. | Radix + Base UI |
| [Prompt composer](https://ui.astabyte.com/prompt-composer) `prompt-composer` | Organisms | A message field with @ mentions and / commands. | — |
| [Trace waterfall](https://ui.astabyte.com/trace-waterfall) `trace-waterfall` | Organisms | Every step of an agent run on one time axis. | — |
| [API keys](https://ui.astabyte.com/api-keys) `api-keys` | Organisms | Create, scope and revoke API keys. | — |

## Catalogue: motion lab

| Component | Group | What it does | Primitives |
|---|---|---|---|
| [Hold to confirm](https://ui.astabyte.com/hold-to-confirm) `hold-to-confirm` | Actions | Hold to fill. Let go early and it drains. | — |
| [Scramble text](https://ui.astabyte.com/scramble-text) `scramble-text` | Feedback | Words decode letter by letter on hover — a tiny reward for curiosity. | — |
| [Spotlight grid](https://ui.astabyte.com/spotlight-grid) `spotlight-grid` | Surfaces | One light source shared across every tile, so borders glow as the cursor passes. | — |
| [Elastic string](https://ui.astabyte.com/elastic-string) `elastic-string` | Feedback | Pluck a line: it follows you, then rings back to rest. | — |
| [Ink trail](https://ui.astabyte.com/ink-trail) `ink-trail` | Feedback | The pointer leaves a ribbon that thins and fades as it ages. | — |
| [Gravity words](https://ui.astabyte.com/gravity-pills) `gravity-pills` | Surfaces | Words as physical discs. | — |
| [Rotary dial](https://ui.astabyte.com/dial-knob) `dial-knob` | Inputs | A knob you drag, scroll or turn with keys. | — |
| [Morse key](https://ui.astabyte.com/morse-tap) `morse-tap` | Inputs | Tap for a dot, hold for a dash. | — |
| [Split-flap board](https://ui.astabyte.com/split-flap) `split-flap` | Feedback | Each flap steps through the alphabet until it lands, like an old departure board. | — |
| [Combination lock](https://ui.astabyte.com/combo-lock) `combo-lock` | Inputs | Three wheels to drag or scroll. | — |
| [Needle field](https://ui.astabyte.com/needle-field) `needle-field` | Surfaces | A grid of compass needles that all turn to face you. | — |
| [Snap to grid](https://ui.astabyte.com/snap-grid) `snap-grid` | Surfaces | Drag a block anywhere; it springs into the nearest cell. | — |
| [Pixel reveal](https://ui.astabyte.com/pixel-reveal) `pixel-reveal` | Surfaces | Rub away a wall of pixels to read the message underneath. | — |
| [Bubble wrap](https://ui.astabyte.com/bubble-wrap) `bubble-wrap` | Feedback | Press to pop, or drag across to pop a whole row. | — |
| [Price chart](https://ui.astabyte.com/price-chart) `price-chart` | Feedback | A live price line that eases each new tick in. | — |
| [Candlestick chart](https://ui.astabyte.com/candlestick) `candlestick` | Surfaces | Candles stream in and the current one grows live. | — |
| [Order book](https://ui.astabyte.com/order-book) `order-book` | Feedback | Bids and asks with easing depth bars. | — |
| [Trade ticket](https://ui.astabyte.com/trade-ticket) `trade-ticket` | Inputs | Buy or sell with one slider. | — |
| [Card checkout](https://ui.astabyte.com/card-checkout) `card-checkout` | Inputs | An illustrated card that fills in as you type. | — |
| [Payment status](https://ui.astabyte.com/payment-status) `payment-status` | Feedback | One ring: processing, verifying, done. | — |
| [Payment methods](https://ui.astabyte.com/pay-methods) `pay-methods` | Inputs | Four ways to pay. | — |
| [Add to cart](https://ui.astabyte.com/add-to-cart) `add-to-cart` | Actions | A dot flies into the cart and the button becomes a stepper. | — |
| [Product options](https://ui.astabyte.com/variant-picker) `variant-picker` | Inputs | Pick a finish, watch the product and price change. | — |
| [Free shipping bar](https://ui.astabyte.com/cart-drawer) `cart-drawer` | Surfaces | Items pop in, the bar fills, and it locks in with a check when shipping is free. | — |
| [Plan switcher](https://ui.astabyte.com/plan-switcher) `plan-switcher` | Inputs | Switch plans and the price rolls. | — |
| [Shipment tracker](https://ui.astabyte.com/shipment-tracker) `shipment-tracker` | Feedback | A van rides the route and pauses at each stop while the ETA counts down. | — |
| [Payment received](https://ui.astabyte.com/payment-received) `payment-received` | Feedback | A payment lands as a toast, the balance rolls up and the sparkline grows a point. | — |
| [Wishlist](https://ui.astabyte.com/wishlist) `wishlist` | Actions | Tap a heart and it bursts, then flies into Saved and the badge pops. | — |
| [Chat thread](https://ui.astabyte.com/chat-thread) `chat-thread` | Inputs | Typing dots grow into a reply, and your message lifts out of the composer. | — |
| [Seat picker](https://ui.astabyte.com/seat-picker) `seat-picker` | Inputs | Pick a seat and it pops blue while the total rolls. | — |
| [Now playing](https://ui.astabyte.com/now-playing) `now-playing` | Actions | The equalizer bounces while it plays. | — |
| [Booking slots](https://ui.astabyte.com/booking-slots) `booking-slots` | Inputs | Pick a day and its times stagger in. | — |
| [Notification stack](https://ui.astabyte.com/notification-stack) `notification-stack` | Feedback | Notifications land on top of a soft stack and the unread badge pops. | — |
| [Token swap](https://ui.astabyte.com/token-swap) `token-swap` | Inputs | Type an amount and the quote rolls. | — |
| [Watchlist](https://ui.astabyte.com/watchlist) `watchlist` | Feedback | Top movers re-rank live. | — |
| [Split bill](https://ui.astabyte.com/split-bill) `split-bill` | Feedback | Friends join the bill and everyone's share rolls down. | — |
| [Flash sale](https://ui.astabyte.com/flash-sale) `flash-sale` | Feedback | Stock drains until it sells out. | — |
| [Price alert](https://ui.astabyte.com/price-alert) `price-alert` | Feedback | The price walks up to your alert line and crosses it. | — |
| [Fallback chain](https://ui.astabyte.com/fallback-chain) `fallback-chain` | Feedback | A request falls down a chain of models. | — |
| [Autonomy dial](https://ui.astabyte.com/autonomy-dial) `autonomy-dial` | Inputs | Turn an agent from Ask me first to Runs on its own. | — |
| [Agent team](https://ui.astabyte.com/agent-team) `agent-team` | Feedback | A lead agent splits a goal across subagents. | — |
| [Change ledger](https://ui.astabyte.com/change-ledger) `change-ledger` | Feedback | Every change an agent makes lands at the top of a feed. | — |

## Catalogue: variants

Standalone takes on a kit component, each with a global id (`aui-001`, `aui-002`…) and installable on its own. They are shown on the base component's page under Variants.

| Id | Variant | What it does | Primitives |
|---|---|---|---|
| `aui-001` | [Textarea · Labelled](https://ui.astabyte.com/textarea#aui-001) | Label, hint and a live character count. | — |
| `aui-002` | [Textarea · Auto-grow](https://ui.astabyte.com/textarea#aui-002) | Eases taller as you type, between a min and max. | — |
| `aui-003` | [Textarea · Chat composer](https://ui.astabyte.com/textarea#aui-003) | Message box with attachment chips. ⌘ Enter sends. | — |
| `aui-004` | [Textarea · Floating label](https://ui.astabyte.com/textarea#aui-004) | The label floats up on focus. Pure CSS. | — |
| `aui-005` | [Textarea · Markdown toolbar](https://ui.astabyte.com/textarea#aui-005) | Markdown toolbar with shortcuts and a word count. | — |
| `aui-006` | [Textarea · Mentions & commands](https://ui.astabyte.com/textarea#aui-006) | Type @ to mention and / for commands. | — |
| `aui-007` | [Textarea · Validation](https://ui.astabyte.com/textarea#aui-007) | Rules checked on blur, ticked off live. | — |
| `aui-008` | [Textarea · AI prompt box](https://ui.astabyte.com/textarea#aui-008) | Model picker, token count and Generate that turns into Stop. | Radix + Base UI |
| `aui-009` | [Navbar · Minimal](https://ui.astabyte.com/navbar#aui-009) | A compact header with an elastic underline. | — |
| `aui-010` | [Navbar · Glass pill](https://ui.astabyte.com/navbar#aui-010) | A floating pill that follows your pointer. | — |
| `aui-011` | [Navbar · Wordmark](https://ui.astabyte.com/navbar#aui-011) | Dark header with a rippling centred wordmark. | — |
| `aui-012` | [Navbar · App header](https://ui.astabyte.com/navbar#aui-012) | App header with search, workspace, bell and avatar. | — |
| `aui-013` | [Navbar · Docs header](https://ui.astabyte.com/navbar#aui-013) | Docs header with search and a version switch. | — |
| `aui-014` | [Navbar · Reading](https://ui.astabyte.com/navbar#aui-014) | Hides on scroll and shows how far you've read. | — |
| `aui-015` | [Sign-in card · Magic link](https://ui.astabyte.com/sign-in#aui-015) | Send a sign-in link and watch it land. | — |
| `aui-016` | [Sign-in card · Painted split](https://ui.astabyte.com/sign-in#aui-016) | Sign-in beside a painting. | — |
| `aui-017` | [Sign-in card · Social first](https://ui.astabyte.com/sign-in#aui-017) | Providers first, email behind a link. | — |
| `aui-018` | [Sign-in card · Two-step](https://ui.astabyte.com/sign-in#aui-018) | Email first, then password. | — |
| `aui-019` | [Sign-in card · Passkey](https://ui.astabyte.com/sign-in#aui-019) | Passkey with a password fallback. | — |
| `aui-020` | [Sign-in card · Sign up](https://ui.astabyte.com/sign-in#aui-020) | Sign up with a live avatar and a strength meter. | — |
| `aui-021` | [Pricing · Comparison table](https://ui.astabyte.com/pricing#aui-021) | Plans compared feature by feature. | — |
| `aui-022` | [Pricing · Painted plan](https://ui.astabyte.com/pricing#aui-022) | One plan on a painted card. | — |
| `aui-023` | [Pricing · Usage calculator](https://ui.astabyte.com/pricing#aui-023) | Drag usage, watch the price. | — |
| `aui-024` | [Pricing · Tier picker](https://ui.astabyte.com/pricing#aui-024) | Pick a tier from a list. | — |
| `aui-025` | [Footer · Minimal](https://ui.astabyte.com/footer#aui-025) | One row of links and a copyright. | — |
| `aui-026` | [Footer · Dark glow](https://ui.astabyte.com/footer#aui-026) | Dark footer with a cursor glow. | — |
| `aui-027` | [Footer · Landscape](https://ui.astabyte.com/footer#aui-027) | One call to action over a painted landscape. | — |
| `aui-028` | [Footer · Status](https://ui.astabyte.com/footer#aui-028) | Footer with live status and uptime. | — |
| `aui-029` | [Input · Floating label](https://ui.astabyte.com/input#aui-029) | The label settles into the border. | — |
| `aui-030` | [Input · Search with recents](https://ui.astabyte.com/input#aui-030) | Search with recents and keyboard picks. | — |
| `aui-031` | [Input · Prefix and suffix](https://ui.astabyte.com/input#aui-031) | Prefix and suffix that read as one value. | — |
| `aui-032` | [Input · Live validation](https://ui.astabyte.com/input#aui-032) | Checks an email on pause and offers typo fixes. | — |
| `aui-033` | [Input · Title to slug](https://ui.astabyte.com/input#aui-033) | Title becomes a slug, checked for availability. | — |
| `aui-034` | [Input · Amount](https://ui.astabyte.com/input#aui-034) | A money field with currency and quick amounts. | — |
| `aui-035` | [Textarea · Character budget](https://ui.astabyte.com/textarea#aui-035) | A character budget that warns near the end. | — |
| `aui-036` | [Textarea · Notes card](https://ui.astabyte.com/textarea#aui-036) | A notes card that saves as you type. | — |
| `aui-037` | [Textarea · Product review](https://ui.astabyte.com/textarea#aui-037) | A product review with stars. | — |
| `aui-038` | [Textarea · Code snippet](https://ui.astabyte.com/textarea#aui-038) | A code snippet with line numbers. | — |
| `aui-039` | [Password input · Strength dial](https://ui.astabyte.com/password-input#aui-039) | Four arcs light up as it gets stronger. | — |
| `aui-040` | [Password input · Rule tiles](https://ui.astabyte.com/password-input#aui-040) | Rule tiles that turn blue as you meet them. | — |
| `aui-041` | [OTP input · Split code](https://ui.astabyte.com/otp-input#aui-041) | A code split into two groups. | — |
| `aui-042` | [OTP input · Dark verify](https://ui.astabyte.com/otp-input#aui-042) | A dark verify card with a resend timer. | — |
| `aui-043` | [Select · Rich options](https://ui.astabyte.com/select#aui-043) | Options with icons and descriptions. | — |
| `aui-044` | [Select · Inline pill](https://ui.astabyte.com/select#aui-044) | A select inside a sentence. | — |
| `aui-045` | [Select · Grouped](https://ui.astabyte.com/select#aui-045) | Time zones by region, with search. | — |
| `aui-046` | [Combobox · Multi assign](https://ui.astabyte.com/combobox#aui-046) | Pick people, see a stacked summary. | — |
| `aui-047` | [Combobox · Create on enter](https://ui.astabyte.com/combobox#aui-047) | Create a missing label on Enter. | — |
| `aui-048` | [Tag input · Email chips](https://ui.astabyte.com/tag-input#aui-048) | Pasted addresses split into chips. | — |
| `aui-049` | [Tag input · Suggested tags](https://ui.astabyte.com/tag-input#aui-049) | Tab accepts a ghost completion. | — |
| `aui-050` | [Date picker · Two-month range](https://ui.astabyte.com/date-picker#aui-050) | Two months, hover to preview the stay. | — |
| `aui-051` | [Date picker · Quick presets](https://ui.astabyte.com/date-picker#aui-051) | Quick presets beside a calendar. | — |
| `aui-052` | [Checkbox · Add-on cards](https://ui.astabyte.com/checkbox#aui-052) | Add-on cards with a rolling total. | — |
| `aui-053` | [Checkbox · Task list](https://ui.astabyte.com/checkbox#aui-053) | Tick a task and it moves to done. | — |
| `aui-054` | [Checkbox · Permission tree](https://ui.astabyte.com/checkbox#aui-054) | Nested permissions with role presets. | — |
| `aui-055` | [Radio group · Plan picker](https://ui.astabyte.com/radio-group#aui-055) | Plan rows with a gliding ring. | — |
| `aui-056` | [Radio group · Segmented range](https://ui.astabyte.com/radio-group#aui-056) | A range picked from segments. | — |
| `aui-057` | [Radio group · Swatches](https://ui.astabyte.com/radio-group#aui-057) | Colour swatches. | — |
| `aui-058` | [Switch · Settings rows](https://ui.astabyte.com/switch#aui-058) | Each switch saves itself. | — |
| `aui-059` | [Switch · Icon thumb](https://ui.astabyte.com/switch#aui-059) | A thumb with an icon that changes. | — |
| `aui-060` | [Switch · Theme](https://ui.astabyte.com/switch#aui-060) | Sun rolls into moon and re-themes the card. | — |
| `aui-061` | [Slider · Value bubble](https://ui.astabyte.com/slider#aui-061) | A value bubble that tilts as you drag. | — |
| `aui-062` | [Slider · Stepped](https://ui.astabyte.com/slider#aui-062) | Snaps to steps and rolls the price. | — |
| `aui-063` | [Slider · Volume](https://ui.astabyte.com/slider#aui-063) | A volume slider in a mini player. | — |
| `aui-064` | [Button · Raised](https://ui.astabyte.com/button#aui-064) | Five tones with a lit top edge. Sinks on press. | — |
| `aui-065` | [Button · Split](https://ui.astabyte.com/button#aui-065) | Main action plus a menu behind a chevron. | — |
| `aui-066` | [Button · Group](https://ui.astabyte.com/button#aui-066) | Joined buttons for action bars, pagers and views. | — |
| `aui-067` | [Button · Status](https://ui.astabyte.com/button#aui-067) | Spinner, then a tick or Retry. Width never jumps. | — |
| `aui-068` | [Button · Icon toolbar](https://ui.astabyte.com/button#aui-068) | Icon buttons with tooltips and arrow-key focus. | — |

Install a variant by its slug, e.g. `pnpm dlx asta-ui@latest add textarea-aui-003`.
