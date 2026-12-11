# AI chat (`ai-chat`)

Install: `pnpm dlx asta-ui@latest add ai-chat`. Import from `@/components/astabyte/ai-chat`. Page: https://ui.astabyte.com/ai-chat

## API

```tsx
export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** The reply was stopped before it finished. */
  stopped?: boolean;
  /** The reply failed. `content` holds whatever arrived before the error. */
  failed?: boolean;
}

export interface AiChatSuggestion {
  /** Sent as the prompt. */
  text: string;
  /** A muted second line. */
  hint?: string;
  /** A 16px icon. Defaults to a chat bubble. */
  icon?: ReactNode;
}

export interface AiChatProps {
  /**
   * Produces the reply to the latest prompt. Return an async iterable of text chunks to stream it, or a
   * promise of the whole text. Stop the work when `signal` aborts.
   */
  onSend: (input: { prompt: string; messages: AiChatMessage[]; signal: AbortSignal }) => AsyncIterable<string> | Promise<string>;
  defaultMessages?: AiChatMessage[];
  /** Called whenever a message is added or a reply finishes. */
  onMessagesChange?: (messages: AiChatMessage[]) => void;
  /** Prompts shown while the conversation is empty: plain strings, or with an icon and a second line. */
  suggestions?: (string | AiChatSuggestion)[];
  title?: string;
  /** Shown above the suggestions while the conversation is empty. */
  greeting?: string;
  placeholder?: string;
  className?: string;
}

export function AiChat({
  onSend,
  defaultMessages = [],
  onMessagesChange,
  suggestions = [],
  title = "Assistant",
  greeting = "How can I help?",
  placeholder = "Ask anything…",
  className,
}: AiChatProps)
```

## Example

```tsx
"use client";

import { AiChat } from "@/components/astabyte/ai-chat";

const ANSWERS: Record<string, string> = {
  "Summarise last week's sign-ups":
    "Sign-ups grew 18% week over week, to 1,284.\n\nMost came from the pricing page after Tuesday's update. Mobile now makes up 41% of new accounts, up from 33%.\n\nOne thing to watch: activation slipped to 52%. People sign up, then stall on the workspace step.",
  "Draft a reply to a late invoice":
    "Hi Rani,\n\nThanks for the reminder. The invoice for October went to the wrong inbox on our side. I've sent it to finance today, so you should see the payment by Friday.\n\nSorry for the wait, and thanks for your patience.",
  "Explain churn in one paragraph":
    "Churn is the share of customers who leave in a given period. If you start the month with 200 customers and 10 cancel, monthly churn is 5%. It matters because every lost customer has to be replaced before you can grow, so even a small drop in churn compounds over a year.",
};

const icon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const SUGGESTIONS = [
  {
    text: "Summarise last week's sign-ups",
    hint: "Numbers, the cause and one thing to watch",
    icon: (
      <svg {...icon}>
        <path d="M4 19.5h16" />
        <path d="M7 16v-4M12 16V6M17 16V9" />
      </svg>
    ),
  },
  {
    text: "Draft a reply to a late invoice",
    hint: "Short, polite and ready to send",
    icon: (
      <svg {...icon}>
        <path d="M4 20l1-4.5L16 4.5l3.5 3.5-11 11Z" />
        <path d="m13.5 7 3.5 3.5" />
      </svg>
    ),
  },
  {
    text: "Explain churn in one paragraph",
    hint: "With a worked example",
    icon: (
      <svg {...icon}>
        <path d="M12 6.5C10 5 7.5 4.5 4.5 4.5v13c3 0 5.5.5 7.5 2 2-1.5 4.5-2 7.5-2v-13c-3 0-5.5.5-7.5 2Z" />
        <path d="M12 6.5v13" />
      </svg>
    ),
  },
];

const FALLBACK =
  "Here's a short take.\n\nStart with the one number that moved the most, then explain why in a sentence. Add a single next step. Anything longer usually belongs in a doc, not a chat.";

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(t), resolve()), { once: true });
  });

/** A canned reply streamed word by word. No network. */
async function* reply({ prompt, signal }: { prompt: string; signal: AbortSignal }) {
  await wait(650, signal);
  const text = ANSWERS[prompt] ?? FALLBACK;
  for (const token of text.match(/\S+\s*/g) ?? []) {
    if (signal.aborted) return;
    yield token;
    await wait(28 + Math.random() * 46, signal);
  }
}

export default function AiChatDemo() {
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-4 sm:p-8">
      <div className="w-full max-w-[560px]">
        <AiChat title="Workspace assistant" greeting="What should we look at?" suggestions={SUGGESTIONS} onSend={reply} />
      </div>
      <p className="text-[12.5px] text-mute">Pick a prompt or type your own. Press Escape or Stop to cut a reply short.</p>
    </div>
  );
}
```
