// The ui.astabyte.com kit: everyday building blocks, from the smallest (atoms) to whole sections (organisms).
// Unlike the lab, these are ui-site only. Each item is a reusable file `components/kit/<slug>.tsx` plus a demo
// `components/kit/demos/<slug>.tsx` registered in `components/kit/demos.ts`.

export const LAYERS = ["Atoms", "Molecules", "Organisms"] as const;
export type Layer = (typeof LAYERS)[number];

export interface KitMeta {
  slug: string;
  title: string;
  layer: Layer;
  description: string;
  /** What's inside (variants / exports), shown on the page. */
  parts: string[];
}

export const kitItems: KitMeta[] = [
  // Atoms
  { slug: "button", title: "Button", layer: "Atoms", description: "Seven variants, four sizes and a loading state that keeps its width.", parts: ["solid", "accent", "outline", "soft", "ghost", "link", "danger", "loading", "icon"] },
  { slug: "motion-button", title: "Motion buttons", layer: "Atoms", description: "Buttons with rolling labels, a cursor fill and a copy tick.", parts: ["RollButton", "FillButton", "ArrowButton", "ShineButton", "BeamButton", "PressButton", "CopyButton", "ConfirmButton"] },
  { slug: "input", title: "Input", layer: "Atoms", description: "Text field with icons, clear, reveal and error states.", parts: ["Input", "PasswordInput", "icons", "clearable", "states"] },
  { slug: "textarea", title: "Textarea", layer: "Atoms", description: "Grows with its text and counts what's left.", parts: ["autosize", "counter", "limit"] },
  { slug: "checkbox", title: "Checkbox", layer: "Atoms", description: "A tick that draws itself in, plus indeterminate.", parts: ["checked", "indeterminate", "disabled"] },
  { slug: "switch", title: "Switch", layer: "Atoms", description: "A switch whose thumb stretches while pressed.", parts: ["sm", "md", "lg", "label"] },
  { slug: "slider", title: "Slider", layer: "Atoms", description: "Single value with a bubble, ticks and keys.", parts: ["single", "steps", "ticks", "keys"] },
  { slug: "badge", title: "Badge", layer: "Atoms", description: "Status and counts, with a dot, a pulse or a remove button.", parts: ["solid", "soft", "outline", "dot", "pulse", "removable"] },
  { slug: "avatar", title: "Avatar", layer: "Atoms", description: "Image or initials, with a status dot.", parts: ["Avatar", "AvatarGroup", "status", "sizes"] },
  { slug: "kbd", title: "Kbd", layer: "Atoms", description: "Key caps that press with the real key.", parts: ["Kbd", "KbdCombo", "live"] },
  { slug: "spinner", title: "Spinner", layer: "Atoms", description: "Ring, dots, bars and orbit loaders.", parts: ["ring", "dots", "bars", "orbit", "Progress"] },
  { slug: "tooltip", title: "Tooltip", layer: "Atoms", description: "Short delay once, then instant between targets.", parts: ["top", "right", "bottom", "left", "delay group"] },
  { slug: "skeleton", title: "Skeleton", layer: "Atoms", description: "Shimmering placeholders that keep the layout.", parts: ["line", "circle", "block", "card"] },
  { slug: "rating", title: "Rating", layer: "Atoms", description: "Stars with hover preview and half steps.", parts: ["hover", "half", "readOnly", "sm", "md", "keys"] },
  { slug: "progress", title: "Progress", layer: "Atoms", description: "A bar or ring that eases to each value.", parts: ["ProgressBar", "ProgressRing", "determinate", "indeterminate", "label", "value text"] },
  { slug: "alert", title: "Alert", layer: "Atoms", description: "An inline callout for info, success or warning.", parts: ["info", "success", "warning", "neutral", "title", "action", "dismiss"] },
  { slug: "breadcrumb", title: "Breadcrumb", layer: "Atoms", description: "A trail home that folds the middle when tight.", parts: ["separator", "current page", "auto collapse", "ellipsis menu", "icons", "keys"] },
  { slug: "pagination", title: "Pagination", layer: "Atoms", description: "Pages with a marker that slides to the pick.", parts: ["prev/next", "ellipsis", "siblings", "boundaries", "sliding marker", "keys"] },
  { slug: "copy-button", title: "Copy button", layer: "Atoms", description: "Click to copy, see the check.", parts: ["ClipboardButton", "icon only", "label", "copied state", "ghost", "outline", "soft"] },
  { slug: "toggle-group", title: "Toggle group", layer: "Atoms", description: "Press one or many, the highlight slides.", parts: ["single", "multiple", "sliding background", "icons", "allowEmpty", "full", "keys"] },
  { slug: "range-slider", title: "Range slider", layer: "Atoms", description: "Two thumbs that keep a gap and never cross.", parts: ["two thumbs", "minGap", "step", "bubbles", "format", "commit", "keys"] },
  { slug: "color-picker", title: "Color picker", layer: "Atoms", description: "Swatches plus a hex field.", parts: ["swatches", "custom hex", "preview", "columns", "sm", "md", "keys"] },
  { slug: "avatar-group", title: "Avatar group", layer: "Atoms", description: "Stacked avatars that spread on hover.", parts: ["AvatarStack", "overflow", "tooltips", "sm", "md", "lg", "keys"] },
  { slug: "inline-edit", title: "Inline edit", layer: "Atoms", description: "Click the text to edit, Enter saves, Esc undoes.", parts: ["click to edit", "enter", "escape", "async save", "required", "sm", "md", "lg"] },
  { slug: "countdown", title: "Countdown", layer: "Atoms", description: "Time left, with digits that roll.", parts: ["boxed", "inline", "units", "sm", "md", "lg", "onComplete", "timer role"] },
  { slug: "meter", title: "Meter", layer: "Atoms", description: "How much of a limit is used, split into parts.", parts: ["segments", "legend", "warnAt", "format", "action", "sm", "md"] },
  { slug: "thinking", title: "Thinking", layer: "Atoms", description: "A model's reasoning, with a live timer.", parts: ["shimmer label", "live timer", "reasoning lines", "done summary", "inline", "sm", "md"] },
  { slug: "context-meter", title: "Context meter", layer: "Atoms", description: "A ring for context window use, with a breakdown.", parts: ["ContextMeter", "ContextBreakdown", "ring", "segments", "warn", "compact"] },
  { slug: "scrub-input", title: "Scrub input", layer: "Atoms", description: "Drag the label to scrub a number, or type a sum.", parts: ["ScrubInput", "ScrubRow", "scrub", "units", "math", "keys", "limits", "touch"] },
  // Molecules
  { slug: "radio-group", title: "Radio group", layer: "Molecules", description: "Pick one, as cards or a list.", parts: ["cards", "list", "keys"] },
  { slug: "segmented-control", title: "Segmented control", layer: "Molecules", description: "A pill that slides between options.", parts: ["sm", "md", "icons"] },
  { slug: "tabs", title: "Tabs", layer: "Molecules", description: "Tabs with a stretching indicator.", parts: ["underline", "pill", "keys"] },
  { slug: "field", title: "Form field", layer: "Molecules", description: "Label, hint and error around any input.", parts: ["label", "hint", "error", "required", "validation"] },
  { slug: "select", title: "Select", layer: "Molecules", description: "A listbox with type-ahead and keys.", parts: ["search", "keys", "check"] },
  { slug: "dropdown-menu", title: "Dropdown menu", layer: "Molecules", description: "Actions with icons, shortcuts and groups.", parts: ["items", "shortcuts", "groups", "keys"] },
  { slug: "accordion", title: "Accordion", layer: "Molecules", description: "Sections that open one or many at a time.", parts: ["single", "multiple"] },
  { slug: "toast", title: "Toast", layer: "Molecules", description: "Stacked notices that fan out and swipe away.", parts: ["success", "error", "action", "swipe"] },
  { slug: "number-input", title: "Number input", layer: "Molecules", description: "A stepper that repeats while held.", parts: ["hold to repeat", "min/max", "keys"] },
  { slug: "tag-input", title: "Tag input", layer: "Molecules", description: "Enter or comma adds a tag, Backspace removes.", parts: ["add", "remove", "paste", "limit"] },
  { slug: "dialog", title: "Dialog", layer: "Molecules", description: "A modal that traps focus and closes on Esc.", parts: ["confirm", "focus trap", "escape"] },
  { slug: "date-picker", title: "Date picker", layer: "Molecules", description: "One day or a range from a sliding month.", parts: ["single", "range", "min/max", "locale", "keys"] },
  { slug: "combobox", title: "Combobox", layer: "Molecules", description: "Type to filter, pick one or many.", parts: ["filter", "highlight", "multiple", "chips", "empty state", "keys"] },
  { slug: "stepper", title: "Stepper", layer: "Molecules", description: "Numbered steps that turn into checks.", parts: ["steps", "check", "progress line", "back/next", "complete"] },
  { slug: "file-upload", title: "File upload", layer: "Molecules", description: "Drop or browse, with progress per file.", parts: ["drop zone", "progress", "remove", "retry", "accept/maxSize", "maxFiles"] },
  { slug: "otp-input", title: "OTP input", layer: "Molecules", description: "Boxes for a one-time code, paste fills all.", parts: ["autofill", "paste", "caret", "complete", "error", "groups"] },
  { slug: "popover", title: "Popover", layer: "Molecules", description: "A panel that opens from its trigger and flips.", parts: ["placement", "flip", "arrow", "outside click", "focus return", "render prop"] },
  { slug: "drawer", title: "Drawer", layer: "Molecules", description: "A sheet from the side or the bottom.", parts: ["right", "left", "bottom", "drag to close", "focus trap", "Escape", "contained"] },
  { slug: "password-input", title: "Password input", layer: "Molecules", description: "A new password with a strength meter and rules.", parts: ["PasswordField", "show/hide", "strength meter", "checklist", "custom rules", "passwordStrength"] },
  { slug: "timeline", title: "Timeline", layer: "Molecules", description: "Events on a line that fill as you go.", parts: ["done", "active", "pending", "time", "reveal on scroll"] },
  { slug: "carousel", title: "Carousel", layer: "Molecules", description: "Swipe, drag or step through slides.", parts: ["swipe/drag", "arrows", "dots", "autoplay", "loop", "keys"] },
  { slug: "stat-card", title: "Stat card", layer: "Molecules", description: "A KPI with a count-up and a sparkline.", parts: ["count-up", "format", "delta", "sparkline", "prefix/suffix"] },
  { slug: "empty-state", title: "Empty state", layer: "Molecules", description: "What a list shows when it's empty.", parts: ["no data", "no results", "error", "actions"] },
  { slug: "context-menu", title: "Context menu", layer: "Molecules", description: "Right-click menu that stays on screen.", parts: ["right-click", "long-press", "Shift+F10", "submenu", "shortcuts", "type-ahead", "contained"] },
  { slug: "hover-card", title: "Hover card", layer: "Molecules", description: "A preview card on hover or focus.", parts: ["open/close delay", "safe travel", "keyboard focus", "flip", "Escape"] },
  { slug: "tree-view", title: "Tree view", layer: "Molecules", description: "Nested folders with full keyboard support.", parts: ["expand/collapse", "selection", "arrow keys", "Home/End", "type-ahead", "meta", "disabled"] },
  { slug: "file-card", title: "File card", layer: "Molecules", description: "A file with a thumbnail, name and star.", parts: ["grid", "list", "thumbnail", "star", "actions", "link or button", "selected"] },
  { slug: "workspace-switcher", title: "Workspace switcher", layer: "Molecules", description: "The workspace picker atop a sidebar.", parts: ["account", "plan tag", "logo or initial", "new workspace", "arrow keys", "click outside"] },
  { slug: "tool-dock", title: "Tool dock", layer: "Molecules", description: "A design editor's floating tool bar.", parts: ["sliding highlight", "tooltips", "shortcuts", "separators", "arrow keys", "disabled"] },
  { slug: "image-compare", title: "Image compare", layer: "Molecules", description: "Drag to compare before and after.", parts: ["drag", "keys", "labels", "controlled", "any content"] },
  { slug: "announcement-bar", title: "Announcement bar", layer: "Molecules", description: "A slim banner that rotates messages.", parts: ["rotating", "dismissible", "badge", "ink", "brand", "subtle", "storageKey"] },
  { slug: "menubar", title: "Menubar", layer: "Molecules", description: "File, Edit, View, like a desktop app.", parts: ["menus", "shortcuts", "checkbox items", "radio items", "separators", "type-ahead", "keys"] },
  { slug: "phone-input", title: "Phone input", layer: "Molecules", description: "Country picker and a number that formats.", parts: ["country picker", "search", "mask", "paste detect", "E.164", "valid check", "keys"] },
  { slug: "sortable-list", title: "Sortable list", layer: "Molecules", description: "Drag or use keys to reorder rows.", parts: ["drag handle", "gap preview", "keyboard", "Escape to cancel", "announcements", "glide"] },
  { slug: "cookie-consent", title: "Cookie consent", layer: "Molecules", description: "Ask once, with a switch per category.", parts: ["accept/reject", "categories", "required", "storageKey", "contained", "positions"] },
  { slug: "model-picker", title: "Model picker", layer: "Molecules", description: "Pick a model by speed, smarts and context.", parts: ["search", "groups", "meters", "badges", "sliding mark", "typeahead", "keys"] },
  { slug: "citations", title: "Citations", layer: "Molecules", description: "Numbered sources you can preview inline.", parts: ["pills", "preview card", "highlight", "sources row", "expand", "linked hover"] },
  { slug: "tool-approval", title: "Tool approval", layer: "Molecules", description: "Ask before an agent runs a tool.", parts: ["ToolApproval", "arguments", "diff", "risk", "allow once / always", "receipt", "queue", "keys"] },
  { slug: "agent-plan", title: "Agent plan", layer: "Molecules", description: "An agent's steps as they run.", parts: ["AgentPlan", "step states", "sub-steps", "timers", "live log", "progress"] },
  // Organisms
  { slug: "navbar", title: "Navbar", layer: "Organisms", description: "A site header with a morphing mega menu.", parts: ["mega menu", "dropdown", "morphing panel", "mobile sheet", "scroll state"] },
  { slug: "sign-in", title: "Sign-in card", layer: "Organisms", description: "Email, password and social sign-in.", parts: ["Field", "Button", "validation", "states"] },
  { slug: "properties-panel", title: "Properties panel", layer: "Organisms", description: "A design editor's inspector.", parts: ["PropertiesPanel", "PropSection", "PropRow", "ScrubInput", "ColorField"] },
  { slug: "pricing", title: "Pricing", layer: "Organisms", description: "Plans with a monthly and yearly switch.", parts: ["billing switch", "plans", "features"] },
  { slug: "command-palette", title: "Command palette", layer: "Organisms", description: "Search and run anything from the keyboard.", parts: ["⌘J", "groups", "filter", "keys"] },
  { slug: "settings-panel", title: "Settings panel", layer: "Organisms", description: "Settings with a save bar that appears on change.", parts: ["switches", "radio", "save bar"] },
  { slug: "footer", title: "Footer", layer: "Organisms", description: "Link columns, a newsletter field and a wordmark.", parts: ["columns", "newsletter", "wordmark"] },
  { slug: "data-table", title: "Data table", layer: "Organisms", description: "Sort, search, select and page.", parts: ["sort", "search", "select", "pagination", "sticky header", "empty"] },
  { slug: "sidebar", title: "Sidebar", layer: "Organisms", description: "An app sidebar with groups and a workspace menu.", parts: ["wordmark", "groups", "sliding pill", "promo card", "upgrade button", "workspace switcher", "icon rail"] },
  { slug: "kanban", title: "Kanban board", layer: "Organisms", description: "Drag cards across columns, keys too.", parts: ["drag", "keyboard", "placeholder", "counts", "announcements"] },
  { slug: "onboarding", title: "Onboarding checklist", layer: "Organisms", description: "A setup checklist that opens the next step.", parts: ["progress", "steps", "done state"] },
  { slug: "comments", title: "Comments", layer: "Organisms", description: "A thread with replies and likes.", parts: ["thread", "replies", "composer", "reactions"] },
  { slug: "ai-chat", title: "AI chat", layer: "Organisms", description: "An assistant panel that streams replies.", parts: ["streaming", "suggestions", "stop", "copy", "regenerate"] },
  { slug: "event-calendar", title: "Event calendar", layer: "Organisms", description: "A month of events and a day list.", parts: ["month grid", "today", "day list", "keyboard", "slide"] },
  { slug: "checkout", title: "Checkout", layer: "Organisms", description: "Contact, shipping and payment on one page.", parts: ["card fields", "shipping", "promo code", "rolling totals", "pending", "success"] },
  { slug: "team-members", title: "Team members", layer: "Organisms", description: "Invite people and set their roles.", parts: ["roles", "invite chips", "pending invites", "undo", "announcements"] },
  { slug: "notification-center", title: "Notification center", layer: "Organisms", description: "A bell and a panel of updates by day.", parts: ["bell", "unread count", "tabs", "grouped by day", "mark read", "empty state"] },
  { slug: "chart-card", title: "Chart card", layer: "Organisms", description: "Area, line and bar charts in plain SVG.", parts: ["Chart", "ChartCard", "area", "line", "bar", "compare series", "tooltip", "keys"] },
  { slug: "invoice", title: "Invoice", layer: "Organisms", description: "Line items, tax, total and a pay button.", parts: ["line items", "totals", "status", "pay", "download", "responsive"] },
  { slug: "inbox", title: "Inbox", layer: "Organisms", description: "A mail list with a reading pane.", parts: ["list", "reading pane", "unread", "star", "archive + undo", "search", "j/k keys", "mobile"] },
  { slug: "file-manager", title: "File manager", layer: "Organisms", description: "Folders, files and storage.", parts: ["tree", "breadcrumbs", "grid/list", "search", "selection", "storage meter"] },
  { slug: "billing", title: "Billing", layer: "Organisms", description: "Plan, usage, card and past invoices.", parts: ["plan", "change plan", "usage", "payment method", "invoices", "proration"] },
  { slug: "testimonials", title: "Testimonials", layer: "Organisms", description: "Customer quotes as a marquee or a grid.", parts: ["marquee", "grid", "pause on hover", "edge fade", "offscreen pause"] },
  { slug: "prompt-composer", title: "Prompt composer", layer: "Organisms", description: "A message field with @ mentions and / commands.", parts: ["mentions", "commands", "token chips", "attachments", "model slot", "stop", "keys"] },
  { slug: "trace-waterfall", title: "Trace waterfall", layer: "Organisms", description: "Every step of an agent run on one time axis.", parts: ["tree", "time axis", "columns", "detail panel", "live", "error state", "keys"] },
  { slug: "api-keys", title: "API keys", layer: "Organisms", description: "Create, scope and revoke API keys.", parts: ["create form", "reveal once", "copy", "revoke confirm", "undo", "empty", "loading", "error", "cards on mobile"] },
  { slug: "usage-overview", title: "Usage overview", layer: "Organisms", description: "Metered usage with a forecast, daily chart and alerts.", parts: ["period switcher", "forecast", "meters", "limit tick", "word status", "daily chart", "keyboard days", "set alert", "upgrade prompt", "empty", "loading", "error", "stacks on mobile"] },
  { slug: "audit-log", title: "Audit log", layer: "Organisms", description: "Workspace activity grouped by day, with filters, diffs and CSV export.", parts: ["sticky day headers", "search", "actor filter", "type chips", "date range", "before and after diff", "copy event ID", "export CSV", "load more", "empty", "loading", "error", "cards on mobile"] },
  { slug: "roles-permissions", title: "Roles and permissions", layer: "Organisms", description: "Set what each workspace role can do in one matrix.", parts: ["permission matrix", "locked owner", "group tri-state", "collapsible groups", "add role", "copy permissions", "save bar", "arrow-key grid", "role picker on mobile", "loading", "error"] },
  { slug: "security-settings", title: "Security settings", layer: "Organisms", description: "Two-factor, passkeys, sessions and login alerts.", parts: ["2FA setup", "QR and key", "one-time code", "recovery codes", "passkeys", "sessions", "sign out all", "confirm", "loading", "error"] },
  { slug: "webhooks", title: "Webhooks", layer: "Organisms", description: "Add, test and retry webhook endpoints.", parts: ["endpoint list", "add form", "https check", "event groups", "signing secret", "enable switch", "test event", "retry delivery", "delete confirm", "empty", "loading", "error", "stacks on mobile"] },
  { slug: "feature-flags", title: "Feature flags", layer: "Organisms", description: "Switch flags per environment, set rollouts and targeting rules.", parts: ["environment switch", "search and filter", "stale badge", "on/off switch", "rollout slider", "targeting rules", "production confirm", "optimistic rollback", "new flag form", "key check", "empty", "loading", "error", "stacks on mobile"] },
  { slug: "integrations", title: "Integrations", layer: "Organisms", description: "Search, filter and connect apps.", parts: ["search", "category tabs", "counts", "connected filter", "app glyph", "async connect", "disconnect confirm", "error retry", "empty search", "loading", "one column on mobile"] },
  { slug: "status-page", title: "Status page", layer: "Organisms", description: "A public status page with uptime by day, incidents and email updates.", parts: ["overall banner", "components", "uptime strip", "day tooltip", "arrow keys", "range switch", "active incident", "incident timeline", "past incidents", "subscribe", "loading", "error", "30 days on mobile"] },
  { slug: "whats-new", title: "What's new", layer: "Organisms", description: "A changelog feed with tags, unread marks and a header popover.", parts: ["tag chips", "filter", "search", "read more", "unread", "mark all as read", "reactions", "load more", "popover", "empty", "loading", "error"] },
  { slug: "cancel-flow", title: "Cancel subscription", layer: "Organisms", description: "A cancel flow with a reason, one fair offer and a clear way out.", parts: ["step indicator", "reasons", "tailored offer", "pause", "summary", "async confirm", "error", "resubscribe", "export", "focus on step"] },
];

/** Catalogue number per layer, e.g. AB-A03, AB-M01, AB-O02. */
export function kitId(slug: string): string {
  const item = kitItems.find((k) => k.slug === slug);
  if (!item) return "";
  const n = kitItems.filter((k) => k.layer === item.layer).findIndex((k) => k.slug === slug) + 1;
  return `AB-${item.layer[0]}${String(n).padStart(2, "0")}`;
}
