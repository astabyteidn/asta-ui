# Prompt composer (`prompt-composer`)

Install: `pnpm dlx asta-ui@latest add prompt-composer`. Import from `@/components/astabyte/prompt-composer`. Page: https://ui.astabyte.com/prompt-composer

## API

```tsx
export interface ComposerMention {
  id: string;
  label: string;
  type: "file" | "person" | "doc";
  /** Muted text on the right, e.g. a path or a role. */
  hint?: string;
}

export interface ComposerCommand {
  id: string;
  /** Without the slash, e.g. "summarize". */
  label: string;
  hint?: string;
}

export type ComposerPart = { type: "text"; text: string } | { type: "mention"; item: ComposerMention } | { type: "command"; item: ComposerCommand };

export interface ComposerMessage {
  /** Plain text with tokens written as @label and /label. */
  text: string;
  /** Text and tokens in order, for when you need the ids. */
  parts: ComposerPart[];
  files: File[];
}

export interface PromptComposerProps {
  onSend: (message: ComposerMessage) => void;
  /** Called by the Stop button and by Escape while `running`. */
  onStop?: () => void;
  /** The agent is working: Send turns into Stop and a light orbits the border. */
  running?: boolean;
  /** Offered when you type @. */
  mentions?: ComposerMention[];
  /** Offered when you type /. */
  commands?: ComposerCommand[];
  /** A slot in the toolbar, e.g. a `ModelPicker` with variant="chip" side="top". */
  model?: ReactNode;
  placeholder?: string;
  /** Accessible name of the field. Default "Message". */
  label?: string;
  /** `accept` for the file picker. */
  accept?: string;
  /** Bytes. Default 20 MB. */
  maxFileSize?: number;
  disabled?: boolean;
  className?: string;
}

export function PromptComposer({
  onSend,
  onStop,
  running = false,
  mentions = [],
  commands = [],
  model,
  placeholder = "Ask Astabyte to do something…",
  label = "Message",
  accept,
  maxFileSize = 20 * 1024 ** 2,
  disabled,
  className,
}: PromptComposerProps)
```

## Example

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ModelPicker, type ModelOption } from "@/components/astabyte/model-picker";
import { PromptComposer, type ComposerCommand, type ComposerMention, type ComposerMessage } from "@/components/astabyte/prompt-composer";

const MENTIONS: ComposerMention[] = [
  { id: "f1", type: "file", label: "pricing-v3.fig", hint: "Design" },
  { id: "f2", type: "file", label: "q3-revenue.csv", hint: "Finance" },
  { id: "f3", type: "file", label: "signup-form.tsx", hint: "app/onboarding" },
  { id: "p1", type: "person", label: "Rani Wijaya", hint: "Design lead" },
  { id: "p2", type: "person", label: "Theo Marsh", hint: "Engineering" },
  { id: "p3", type: "person", label: "Maya Sato", hint: "Support" },
  { id: "d1", type: "doc", label: "Launch plan", hint: "Edited 2d ago" },
  { id: "d2", type: "doc", label: "Pricing FAQ", hint: "Help center" },
];

const COMMANDS: ComposerCommand[] = [
  { id: "summarize", label: "summarize", hint: "A short summary" },
  { id: "draft", label: "draft", hint: "Write a first version" },
  { id: "review", label: "review", hint: "Find problems" },
  { id: "plan", label: "plan", hint: "List steps first" },
  { id: "translate", label: "translate", hint: "Into another language" },
];

const MODELS: ModelOption[] = [
  { value: "astra-2-pro", label: "Astra 2 Pro", group: "Astra 2", hint: "Deep reasoning for hard tasks", speed: 2, intelligence: 5, context: "1M", isNew: true },
  { value: "astra-2", label: "Astra 2", group: "Astra 2", hint: "Balanced for everyday work", speed: 4, intelligence: 4, context: "400K" },
  { value: "astra-fast", label: "Astra Fast", group: "Realtime", hint: "Lowest latency", speed: 5, intelligence: 2, context: "32K" },
];

/** Prompts to start from. Parts work like a typed message, so commands and files stay tokens. */
const EXAMPLES: { title: string; icon: string; parts: ComposerMessage["parts"] }[] = [
  {
    title: "Catch up on Q3",
    icon: "M5 20V11M12 20V5M19 20v-6",
    parts: [{ type: "command", item: COMMANDS[0] }, { type: "text", text: " what changed in " }, { type: "mention", item: MENTIONS[1] }],
  },
  {
    title: "Write the launch email",
    icon: "M4 7.5 12 13l8-5.5M5.5 5.5h13a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17V7a1.5 1.5 0 0 1 1.5-1.5Z",
    parts: [{ type: "command", item: COMMANDS[1] }, { type: "text", text: " a note from " }, { type: "mention", item: MENTIONS[6] }],
  },
  {
    title: "Check the sign-up form",
    icon: "M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9M9 11.5l3 3 8-8.5",
    parts: [{ type: "command", item: COMMANDS[2] }, { type: "text", text: " " }, { type: "mention", item: MENTIONS[2] }],
  },
];

function Parts({ parts }: { parts: ComposerMessage["parts"] }) {
  return parts.map((p, i) =>
    p.type === "text" ? (
      <span key={i} className="whitespace-pre-wrap">
        {p.text}
      </span>
    ) : (
      <span key={i} className="font-medium text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]">
        {p.type === "command" ? `/${p.item.label}` : p.item.label}
      </span>
    ),
  );
}

export default function PromptComposerDemo() {
  const [model, setModel] = useState("astra-2");
  const [running, setRunning] = useState(false);
  const [sent, setSent] = useState<ComposerMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Pretend the agent works for a few seconds.
  const send = (msg: ComposerMessage) => {
    setSent(msg);
    setRunning(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRunning(false), 4500);
  };
  const stop = () => {
    clearTimeout(timer.current);
    setRunning(false);
  };

  return (
    <div className="flex min-h-[540px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <div className="flex min-h-[290px] w-full max-w-[640px] flex-col justify-end gap-6">
        {sent ? (
          <div className="max-w-[85%] self-end rounded-[14px] rounded-br-[5px] bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] px-3.5 py-2.5 text-[14px] leading-relaxed text-ink">
            <Parts parts={sent.parts} />
            {sent.files.length > 0 && <p className="mt-1 text-[12px] text-mute">{sent.files.map((f) => f.name).join(", ")}</p>}
          </div>
        ) : (
          <>
            <h2 className="text-balance text-center text-[26px] font-medium leading-tight tracking-[-0.035em] text-ink">What should we work on?</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {EXAMPLES.map((x) => (
                <button
                  key={x.title}
                  type="button"
                  onClick={() => send({ text: "", parts: x.parts, files: [] })}
                  className="flex items-start gap-3 rounded-[12px] p-3 text-left shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)] outline-none transition-[background-color,box-shadow,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_7%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_35%,transparent)] active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-brand/50 sm:flex-col"
                >
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_13%,transparent)] text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]">
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d={x.icon} />
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-medium tracking-[-0.01em] text-ink">{x.title}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug text-mute">
                      <Parts parts={x.parts} />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="w-full max-w-[640px]">
        <PromptComposer
          mentions={MENTIONS}
          commands={COMMANDS}
          running={running}
          onSend={send}
          onStop={stop}
          model={<ModelPicker variant="chip" side="top" models={MODELS} value={model} onChange={setModel} />}
        />
      </div>
    </div>
  );
}
```
