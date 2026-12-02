// Showcase: whole apps and pages built from the kit, to show how molecules and organisms fit together.
// Each app is `components/showcase/apps/<slug>.tsx` (default export, fills its parent), registered in
// `components/showcase/apps.ts`. `uses` lists the kit slugs it is built from, shown as links on the page.

export interface ShowcaseMeta {
  slug: string;
  title: string;
  /** What kind of product it is, e.g. "Agentic app". */
  kind: string;
  description: string;
  /** Kit slugs it is built from, most important first. */
  uses: string[];
}

export const showcase: ShowcaseMeta[] = [
  {
    slug: "agent",
    title: "Agent workspace",
    kind: "Agentic app",
    description: "An AI agent that plans, asks before it acts, cites its sources and shows a trace of every step.",
    uses: ["ai-chat", "agent-plan", "tool-approval", "citations", "trace-waterfall", "model-picker", "prompt-composer", "sidebar", "badge"],
  },
  {
    slug: "landing",
    title: "Cloud landing page",
    kind: "Home page",
    description: "A product home page with a launch banner, a hero, social proof, pricing and a full footer.",
    uses: ["navbar", "announcement-bar", "testimonials", "pricing", "accordion", "footer", "cookie-consent", "stat-card", "badge", "button"],
  },
  {
    slug: "analytics",
    title: "Analytics dashboard",
    kind: "Dashboard",
    description: "Revenue at a glance: stat cards, a chart, a sortable table of customers and a notification tray.",
    uses: ["sidebar", "stat-card", "chart-card", "data-table", "notification-center", "workspace-switcher", "segmented-control", "dropdown-menu", "badge", "avatar"],
  },
  {
    slug: "projects",
    title: "Project board",
    kind: "Productivity",
    description: "A team board to drag work across, with comments on a card, the people on the project and a command palette.",
    uses: ["kanban", "comments", "team-members", "command-palette", "drawer", "dialog", "toggle-group", "dropdown-menu", "avatar", "badge", "button"],
  },
  {
    slug: "mail",
    title: "Mail",
    kind: "Communication",
    description: "A three-pane inbox with folders, a message list, a reading pane and attachments.",
    uses: ["inbox", "file-card", "tag-input", "dropdown-menu", "dialog", "tooltip", "segmented-control", "meter", "kbd", "avatar", "badge", "button"],
  },
  {
    slug: "store",
    title: "Store checkout",
    kind: "Ecommerce",
    description: "An art print shop: a framed gallery, frame and size options, a bag drawer and a test-mode checkout.",
    uses: ["checkout", "carousel", "rating", "number-input", "segmented-control", "accordion", "drawer", "badge", "button"],
  },
  {
    slug: "console",
    title: "Developer console",
    kind: "Developer tool",
    description: "The account side of an API product: keys, usage and billing, invoices and settings.",
    uses: ["api-keys", "billing", "invoice", "settings-panel", "tabs", "chart-card", "stat-card", "dialog", "field", "badge", "button", "avatar"],
  },
  {
    slug: "calendar",
    title: "Team calendar",
    kind: "Scheduling",
    description: "A week of meetings with a mini month, the people in each event and a quick way to add one.",
    uses: ["event-calendar", "date-picker", "popover", "dialog", "segmented-control", "field", "checkbox", "avatar", "button"],
  },
];

export const showcaseBySlug = (slug: string) => showcase.find((s) => s.slug === slug);
