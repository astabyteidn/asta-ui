// Variants: standalone takes on a kit component, each installable on its own. Ids run globally (aui-001, aui-002…)
// in the order below, so only ever append. Files: `components/kit/variants/<slug>.tsx` plus a demo in
// `components/kit/variants/demos/<slug>.tsx`, registered in `components/kit/variants.ts`.

export interface VariantMeta {
  /** Global id, e.g. "aui-003". */
  id: string;
  /** The kit item it belongs to, e.g. "textarea". */
  base: string;
  /** Registry / install name, e.g. "textarea-aui-003". */
  slug: string;
  name: string;
  description: string;
  /** Main export, used in usage snippets. */
  exportName: string;
}

const RAW: Omit<VariantMeta, "id" | "slug">[] = [
  { base: "textarea", name: "Labelled", exportName: "TextareaField", description: "Label, hint and a live character count." },
  { base: "textarea", name: "Auto-grow", exportName: "AutoGrowTextarea", description: "Eases taller as you type, between a min and max." },
  { base: "textarea", name: "Chat composer", exportName: "ChatComposer", description: "Message box with attachment chips. ⌘ Enter sends." },
  { base: "textarea", name: "Floating label", exportName: "FloatingLabelTextarea", description: "The label floats up on focus. Pure CSS." },
  { base: "textarea", name: "Markdown toolbar", exportName: "MarkdownTextarea", description: "Markdown toolbar with shortcuts and a word count." },
  { base: "textarea", name: "Mentions & commands", exportName: "MentionTextarea", description: "Type @ to mention and / for commands." },
  { base: "textarea", name: "Validation", exportName: "ValidatedTextarea", description: "Rules checked on blur, ticked off live." },
  { base: "textarea", name: "AI prompt box", exportName: "PromptBox", description: "Model picker, token count and Generate that turns into Stop." },
  { base: "navbar", name: "Minimal", exportName: "MinimalNavbar", description: "A compact header with an elastic underline." },
  { base: "navbar", name: "Glass pill", exportName: "FloatingNavbar", description: "A floating pill that follows your pointer." },
  { base: "navbar", name: "Wordmark", exportName: "CenteredNavbar", description: "Dark header with a rippling centred wordmark." },
  { base: "navbar", name: "App header", exportName: "AppNavbar", description: "App header with search, workspace, bell and avatar." },
  { base: "navbar", name: "Docs header", exportName: "DocsNavbar", description: "Docs header with search and a version switch." },
  { base: "navbar", name: "Reading", exportName: "AutoHideNavbar", description: "Hides on scroll and shows how far you've read." },
  { base: "sign-in", name: "Magic link", exportName: "MagicLinkSignIn", description: "Send a sign-in link and watch it land." },
  { base: "sign-in", name: "Painted split", exportName: "SplitSignIn", description: "Sign-in beside a painting." },
  { base: "sign-in", name: "Social first", exportName: "SocialSignIn", description: "Providers first, email behind a link." },
  { base: "sign-in", name: "Two-step", exportName: "StepSignIn", description: "Email first, then password." },
  { base: "sign-in", name: "Passkey", exportName: "PasskeySignIn", description: "Passkey with a password fallback." },
  { base: "sign-in", name: "Sign up", exportName: "SignUpCard", description: "Sign up with a live avatar and a strength meter." },
  { base: "pricing", name: "Comparison table", exportName: "PricingTable", description: "Plans compared feature by feature." },
  { base: "pricing", name: "Painted plan", exportName: "SinglePlan", description: "One plan on a painted card." },
  { base: "pricing", name: "Usage calculator", exportName: "UsagePricing", description: "Drag usage, watch the price." },
  { base: "pricing", name: "Tier picker", exportName: "PricingTiers", description: "Pick a tier from a list." },
  { base: "footer", name: "Minimal", exportName: "MinimalFooter", description: "One row of links and a copyright." },
  { base: "footer", name: "Dark glow", exportName: "CenteredFooter", description: "Dark footer with a cursor glow." },
  { base: "footer", name: "Landscape", exportName: "CtaFooter", description: "One call to action over a painted landscape." },
  { base: "footer", name: "Status", exportName: "StatusFooter", description: "Footer with live status and uptime." },
  { base: "input", name: "Floating label", exportName: "FloatingInput", description: "The label settles into the border." },
  { base: "input", name: "Search with recents", exportName: "SearchField", description: "Search with recents and keyboard picks." },
  { base: "input", name: "Prefix and suffix", exportName: "AffixInput", description: "Prefix and suffix that read as one value." },
  { base: "input", name: "Live validation", exportName: "ValidatedInput", description: "Checks an email on pause and offers typo fixes." },
  { base: "input", name: "Title to slug", exportName: "SlugInput", description: "Title becomes a slug, checked for availability." },
  { base: "input", name: "Amount", exportName: "AmountInput", description: "A money field with currency and quick amounts." },
  { base: "textarea", name: "Character budget", exportName: "BudgetTextarea", description: "A character budget that warns near the end." },
  { base: "textarea", name: "Notes card", exportName: "NotesTextarea", description: "A notes card that saves as you type." },
  { base: "textarea", name: "Product review", exportName: "ReviewTextarea", description: "A product review with stars." },
  { base: "textarea", name: "Code snippet", exportName: "SnippetTextarea", description: "A code snippet with line numbers." },
  { base: "password-input", name: "Strength dial", exportName: "StrengthPassword", description: "Four arcs light up as it gets stronger." },
  { base: "password-input", name: "Rule tiles", exportName: "ChecklistPassword", description: "Rule tiles that turn blue as you meet them." },
  { base: "otp-input", name: "Split code", exportName: "SplitOtp", description: "A code split into two groups." },
  { base: "otp-input", name: "Dark verify", exportName: "VerifyOtp", description: "A dark verify card with a resend timer." },
  { base: "select", name: "Rich options", exportName: "RichSelect", description: "Options with icons and descriptions." },
  { base: "select", name: "Inline pill", exportName: "PillSelect", description: "A select inside a sentence." },
  { base: "select", name: "Grouped", exportName: "GroupedSelect", description: "Time zones by region, with search." },
  { base: "combobox", name: "Multi assign", exportName: "AssignCombobox", description: "Pick people, see a stacked summary." },
  { base: "combobox", name: "Create on enter", exportName: "CreatableCombobox", description: "Create a missing label on Enter." },
  { base: "tag-input", name: "Email chips", exportName: "EmailTagInput", description: "Pasted addresses split into chips." },
  { base: "tag-input", name: "Suggested tags", exportName: "SuggestTagInput", description: "Tab accepts a ghost completion." },
  { base: "date-picker", name: "Two-month range", exportName: "RangeDatePicker", description: "Two months, hover to preview the stay." },
  { base: "date-picker", name: "Quick presets", exportName: "PresetDatePicker", description: "Quick presets beside a calendar." },
  { base: "checkbox", name: "Add-on cards", exportName: "CheckboxCard", description: "Add-on cards with a rolling total." },
  { base: "checkbox", name: "Task list", exportName: "TaskCheckbox", description: "Tick a task and it moves to done." },
  { base: "checkbox", name: "Permission tree", exportName: "TreeCheckbox", description: "Nested permissions with role presets." },
  { base: "radio-group", name: "Plan picker", exportName: "PlanRadio", description: "Plan rows with a gliding ring." },
  { base: "radio-group", name: "Segmented range", exportName: "SegmentRadio", description: "A range picked from segments." },
  { base: "radio-group", name: "Swatches", exportName: "SwatchRadio", description: "Colour swatches." },
  { base: "switch", name: "Settings rows", exportName: "SettingSwitch", description: "Each switch saves itself." },
  { base: "switch", name: "Icon thumb", exportName: "IconSwitch", description: "A thumb with an icon that changes." },
  { base: "switch", name: "Theme", exportName: "ThemeSwitch", description: "Sun rolls into moon and re-themes the card." },
  { base: "slider", name: "Value bubble", exportName: "BubbleSlider", description: "A value bubble that tilts as you drag." },
  { base: "slider", name: "Stepped", exportName: "StepSlider", description: "Snaps to steps and rolls the price." },
  { base: "slider", name: "Volume", exportName: "VolumeSlider", description: "A volume slider in a mini player." },
  { base: "button", name: "Raised", exportName: "RaisedButton", description: "Five tones with a lit top edge. Sinks on press." },
  { base: "button", name: "Split", exportName: "SplitButton", description: "Main action plus a menu behind a chevron." },
  { base: "button", name: "Group", exportName: "ButtonGroup", description: "Joined buttons for action bars, pagers and views." },
  { base: "button", name: "Status", exportName: "StatusButton", description: "Spinner, then a tick or Retry. Width never jumps." },
  { base: "button", name: "Icon toolbar", exportName: "IconToolbar", description: "Icon buttons with tooltips and arrow-key focus." },
];

export const variants: VariantMeta[] = RAW.map((v, i) => {
  const id = `aui-${String(i + 1).padStart(3, "0")}`;
  return { ...v, id, slug: `${v.base}-${id}` };
});

export const variantsOf = (base: string) => variants.filter((v) => v.base === base);
