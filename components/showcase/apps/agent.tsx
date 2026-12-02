"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AgentPlan, type PlanStep } from "@/components/kit/agent-plan";
import { AiChat } from "@/components/kit/ai-chat";
import { Badge } from "@/components/kit/badge";
import { Citations, type CitationSource } from "@/components/kit/citations";
import { ModelPicker, type ModelOption } from "@/components/kit/model-picker";
import { PromptComposer, type ComposerCommand, type ComposerMention, type ComposerMessage } from "@/components/kit/prompt-composer";
import { Sidebar, type SidebarGroup, type SidebarItem } from "@/components/kit/sidebar";
import { ToolApproval, type ToolCallRequest, type ToolDecision } from "@/components/kit/tool-approval";
import { TraceWaterfall, type TraceSpan } from "@/components/kit/trace-waterfall";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/* ---------- Sidebar ---------- */

const GROUPS: SidebarGroup[] = [
  {
    items: [
      { id: "inbox", label: "Inbox", icon: icon("M2.5 9.5 4 3.5h8l1.5 6v3h-11zM2.5 9.5h3l1 1.5h3l1-1.5h3"), badge: 2 },
      { id: "agents", label: "Agents", icon: icon("M8 2.5v2M5 6.5h6a1.5 1.5 0 0 1 1.5 1.5v3.5A1.5 1.5 0 0 1 11 13H5a1.5 1.5 0 0 1-1.5-1.5V8A1.5 1.5 0 0 1 5 6.5ZM6.5 9.5h.01M9.5 9.5h.01") },
      { id: "sources", label: "Sources", icon: icon("M3 4.5c0-1.1 2.2-2 5-2s5 .9 5 2-2.2 2-5 2-5-.9-5-2Zm0 0v7c0 1.1 2.2 2 5 2s5-.9 5-2v-7M3 8c0 1.1 2.2 2 5 2s5-.9 5-2") },
      { id: "runs", label: "Runs", icon: icon("M2.5 4h6M2.5 8h9M2.5 12h4.5") },
    ],
  },
  {
    label: "Threads",
    items: [
      { id: "q3", label: "Q3 vs Q2 API usage", icon: icon("M3 13V8M8 13V3M13 13V6") },
      { id: "churn", label: "Churn watch, November", icon: icon("M2.5 4.5 6 8l2.5-2.5 5 5M10 10.5h3.5V7") },
      { id: "digest", label: "Weekly ops digest", icon: icon("M3.5 2.5h9v11h-9zM6 5.5h4M6 8h4M6 10.5h2") },
      { id: "pricing", label: "Pricing page copy", icon: icon("M2.5 8.5 8 3h5.5v5.5L8 14zM10.5 5.5h.01") },
      { id: "incident", label: "Incident 1187 recap", icon: icon("M8 2.5 14 13H2zM8 6.5v3M8 11.2h.01") },
    ],
  },
];

const FOOTER: SidebarItem[] = [{ id: "settings", label: "Settings", icon: icon("M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4") }];

/* ---------- Models, mentions, commands ---------- */

const MODELS: ModelOption[] = [
  { value: "astra-2-pro", label: "Astra 2 Pro", group: "Astra 2", tag: "Pro", hint: "Deep reasoning for multi-step work", speed: 2, intelligence: 5, context: "1M", isNew: true },
  { value: "astra-2", label: "Astra 2", group: "Astra 2", tag: "Default", hint: "Balanced for everyday analysis", speed: 4, intelligence: 4, context: "400K" },
  { value: "astra-2-mini", label: "Astra 2 Mini", group: "Astra 2", tag: "Mini", hint: "Quick summaries and triage", speed: 5, intelligence: 3, context: "200K" },
  { value: "astra-1-5", label: "Astra 1.5", group: "Legacy", hint: "Kept for older agents", speed: 3, intelligence: 3, context: "128K", disabled: true, disabledReason: "Retired on Dec 1. Pick Astra 2." },
];

const MENTIONS: ComposerMention[] = [
  { id: "usage", type: "file", label: "api-usage-q3.csv", hint: "Warehouse export" },
  { id: "board", type: "doc", label: "Q3 board update", hint: "Finance" },
  { id: "rani", type: "person", label: "Rani Wijaya", hint: "Platform lead" },
  { id: "theo", type: "person", label: "Theo Marsh", hint: "Billing" },
];

const COMMANDS: ComposerCommand[] = [
  { id: "chart", label: "chart", hint: "Plot the numbers" },
  { id: "draft", label: "draft", hint: "Write a first version" },
  { id: "plan", label: "plan", hint: "List steps first" },
];

/* ---------- The run ---------- */

const STEPS: PlanStep[] = [
  { id: "read", title: "Pull API usage for Q2 and Q3", status: "done", duration: 1840, detail: "2 warehouse queries · 184 days of request logs" },
  { id: "compare", title: "Compare requests, errors and top customers", status: "done", duration: 2310, substeps: [
    { id: "c1", title: "Requests per month", status: "done" },
    { id: "c2", title: "Error rate by endpoint", status: "done" },
    { id: "c3", title: "Top 10 workspaces by volume", status: "done" },
  ] },
  { id: "cite", title: "Check the numbers against the board update", status: "done", duration: 960, detail: "Matches Q3 board update within 0.4%" },
  { id: "draft", title: "Draft a note for the platform team", status: "done", duration: 2780, detail: "142 words, 3 bullet points" },
  { id: "send", title: "Email the note to team@astabyte.com", status: "pending", detail: "Waiting for your approval" },
];

const SOURCES: CitationSource[] = [
  { title: "api_requests, Q2 and Q3 2026", domain: "warehouse.astabyte.com", date: "Sep 30, 2026", snippet: "Q3 served 4.82B requests against 3.71B in Q2. September alone was 1.79B, the highest month on record.", quote: "4.82B requests against 3.71B in Q2" },
  { title: "Q3 board update", domain: "docs.astabyte.com", date: "Oct 8, 2026", snippet: "API revenue grew 27% quarter on quarter, led by the batch endpoint launched in July.", quote: "led by the batch endpoint launched in July" },
  { title: "Error budget report, Q3", domain: "status.astabyte.com", date: "Oct 2, 2026", snippet: "5xx rate fell from 0.21% to 0.12% after the gateway rollout on Aug 14.", quote: "fell from 0.21% to 0.12%" },
  { title: "Top workspaces by volume", domain: "warehouse.astabyte.com", date: "Sep 30, 2026", snippet: "The top 10 workspaces sent 41% of Q3 traffic, down from 48% in Q2.", quote: "down from 48% in Q2" },
];

const ANSWER = `Q3 API usage was up 30% on Q2, from 3.71B to 4.82B requests, and September set a monthly record [1]. Most of the growth came from the batch endpoint we launched in July [2].

Reliability improved while volume grew. The 5xx rate almost halved after the gateway rollout [3], and traffic is less concentrated: the top 10 workspaces now send 41% of requests, down from 48% [4].`;

const NOTE = [
  "Hi team,",
  "Quick Q3 read on the API, compared with Q2:",
  "• Requests up 30% to 4.82B. September was our biggest month yet.",
  "• 5xx rate down from 0.21% to 0.12% since the gateway rollout.",
  "• Top 10 workspaces now 41% of traffic, down from 48%.",
  "Batch is doing the heavy lifting. Let's plan Q4 capacity around it.",
];

const CALLS: ToolCallRequest[] = [
  {
    id: "mail",
    tool: "send_email",
    kind: "mail",
    source: "Astabyte Mail",
    summary: "Send the Q3 usage note to the platform team.",
    args: { to: "team@astabyte.com", subject: "Q3 API usage: up 30% on Q2", body: "Draft above, 142 words" },
    risk: "destructive",
    note: "Sends to 18 people",
  },
];

const BASE_SPANS: TraceSpan[] = [
  { id: "run", name: "q3-usage-note", kind: "agent", start: 0, duration: 8460, output: "Comparison written, note drafted, email waiting for approval." },
  { id: "plan", parentId: "run", name: "Plan steps", kind: "llm", model: "Astra 2 Pro", start: 30, duration: 720, tokensIn: 1420, tokensOut: 236, cost: 0.0052, input: "Compare our Q3 API usage with Q2 and draft a note to the team.", output: "1. Pull usage\n2. Compare\n3. Check against board update\n4. Draft note\n5. Email team (needs approval)" },
  { id: "q2", parentId: "run", name: "warehouse.query (Q2)", kind: "tool", start: 790, duration: 880, input: "select month, sum(requests) from api_requests where quarter = '2026Q2' group by 1", output: "3 rows · 3.71B requests" },
  { id: "q3", parentId: "run", name: "warehouse.query (Q3)", kind: "tool", start: 810, duration: 1030, input: "select month, sum(requests) from api_requests where quarter = '2026Q3' group by 1", output: "3 rows · 4.82B requests" },
  { id: "docs", parentId: "run", name: "Search workspace docs", kind: "retrieval", start: 1900, duration: 540, input: 'query: "Q3 API revenue batch endpoint"', output: "6 passages · best match: Q3 board update (0.93)" },
  { id: "status", parentId: "run", name: "status.errors", kind: "tool", start: 1920, duration: 420, status: "error", error: "Timed out after 400 ms. The agent retried once.", input: '{ "range": "2026Q3" }', output: "timeout" },
  { id: "status2", parentId: "run", name: "status.errors (retry)", kind: "tool", start: 2380, duration: 360, input: '{ "range": "2026Q3" }', output: '{ "5xx": { "q2": 0.0021, "q3": 0.0012 } }' },
  { id: "compare", parentId: "run", name: "Compare quarters", kind: "llm", model: "Astra 2 Pro", start: 2800, duration: 2310, tokensIn: 6840, tokensOut: 512, cost: 0.0214, input: "Monthly requests, error rates and top workspaces for Q2 and Q3.", output: "Up 30%. 5xx nearly halved. Less concentrated traffic." },
  { id: "draft", parentId: "run", name: "Draft team note", kind: "llm", model: "Astra 2", start: 5160, duration: 2780, tokensIn: 3120, tokensOut: 298, cost: 0.0068, input: "Write a short, plain note for the platform team. Three bullets.", output: NOTE.join("\n") },
  { id: "ask", parentId: "run", name: "Ask before send_email", kind: "agent", start: 7980, duration: 480, output: "Paused. Waiting for a person." },
];

/* ---------- Side chat ---------- */

const ASIDE: Record<string, string> = {
  "Why did the status check fail?": "The first status.errors call timed out after 400 ms. The agent retried once and the second call returned in 360 ms, so the error numbers in the note come from the retry.",
  "What did this run cost?": "About 3.3 cents. Most of it went to comparing the quarters with Astra 2 Pro, which read 6,840 tokens of query results.",
  "Which numbers are least certain?": "The top-10 share. It uses workspace IDs, and two workspaces merged in August, so Q2 may be slightly overstated.",
};

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(t), resolve()), { once: true });
  });

async function* askAside({ prompt, signal }: { prompt: string; signal: AbortSignal }) {
  await wait(500, signal);
  const text = ASIDE[prompt] ?? "I can answer questions about this run: what each step did, what it cost and where the numbers came from. The agent keeps working while we talk.";
  for (const token of text.match(/\S+\s*/g) ?? []) {
    if (signal.aborted) return;
    yield token;
    await wait(24 + Math.random() * 40, signal);
  }
}

/* ---------- Local glue ---------- */

function Avatar({ agent }: { agent?: boolean }) {
  return agent ? (
    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink text-paper">
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
        <path d="M8 1.5c.5 3.4 1.9 4.9 5.5 5.5-3.6.6-5 2.1-5.5 5.5-.5-3.4-1.9-4.9-5.5-5.5 3.6-.6 5-2.1 5.5-5.5Z" />
      </svg>
    </span>
  ) : (
    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand text-[11.5px] font-semibold text-on-brand">
      RW
    </span>
  );
}

function Turn({ agent, name, time, children }: { agent?: boolean; name: string; time: string; children: ReactNode }) {
  return (
    <li className="flex gap-3" style={{ animation: `asta-sc-agent-in .4s ${EASE} both` }}>
      <Avatar agent={agent} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <p className="flex items-baseline gap-2 text-[13px]">
          <span className="font-medium text-ink">{name}</span>
          <span className="text-[12px] text-mute">{time}</span>
        </p>
        {children}
      </div>
    </li>
  );
}

function Draft() {
  return (
    <figure className="rounded-[12px] bg-paper-2 p-4">
      <figcaption className="flex items-center justify-between gap-2 text-[12px] text-mute">
        <span>Draft · to team@astabyte.com</span>
        <span className="tabular-nums">142 words</span>
      </figcaption>
      <p className="mt-2 text-[13px] font-medium text-ink">Q3 API usage: up 30% on Q2</p>
      <div className="mt-2 flex flex-col gap-1.5 text-[13.5px] leading-relaxed text-ink-2">
        {NOTE.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </figure>
  );
}

type Tab = "chat" | "trace";

export default function App() {
  const [thread, setThread] = useState("q3");
  const [model, setModel] = useState("astra-2-pro");
  const [steps, setSteps] = useState(STEPS);
  const [spans, setSpans] = useState(BASE_SPANS);
  const [decided, setDecided] = useState<ToolDecision | null>(null);
  const [tab, setTab] = useState<Tab>("chat");
  const [extra, setExtra] = useState<{ id: number; text: string; reply?: string }[]>([]);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const list = useRef<HTMLDivElement>(null);

  const reply = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      clearTimeout(reply.current);
    },
    [],
  );

  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  const decide = async (_call: ToolCallRequest, d: ToolDecision) => {
    if (d === "deny") {
      setSteps((s) => s.map((x) => (x.id === "send" ? { ...x, status: "skipped", detail: "You chose not to send it. The draft is saved." } : x)));
      setDecided(d);
      return;
    }
    setSteps((s) => s.map((x) => (x.id === "send" ? { ...x, status: "running", startedAt: Date.now(), detail: "Sending to 18 people" } : x)));
    await new Promise((r) => later(1100, () => r(null)));
    setSteps((s) => s.map((x) => (x.id === "send" ? { ...x, status: "done", duration: 1100, detail: "Delivered to 18 people · message 7Fq2" } : x)));
    setSpans((all) => [
      ...all.map((x) => (x.id === "run" ? { ...x, duration: 9800 } : x)),
      { id: "mail", parentId: "run", name: "send_email", kind: "tool", start: 8600, duration: 1100, input: '{ "to": "team@astabyte.com", "subject": "Q3 API usage: up 30% on Q2" }', output: '{ "status": "sent", "recipients": 18 }' },
    ]);
    setDecided(d);
  };

  const send = (msg: ComposerMessage) => {
    const id = Date.now();
    setExtra((e) => [...e, { id, text: msg.text }]);
    setRunning(true);
    requestAnimationFrame(() => list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }));
    clearTimeout(reply.current);
    reply.current = setTimeout(() => {
      setExtra((e) => e.map((x) => (x.id === id ? { ...x, reply: "Got it. I'll add that as a new step and ask before anything leaves the workspace." } : x)));
      setRunning(false);
    }, 1400);
  };

  const stop = () => {
    clearTimeout(reply.current);
    setRunning(false);
  };

  const picked = MODELS.find((m) => m.value === model)?.label ?? "Astra 2";
  const waiting = decided === null;
  const done = steps.filter((s) => s.status === "done" || s.status === "skipped").length;

  return (
    <div className="flex h-full w-full overflow-hidden bg-paper text-ink">
      <style href="asta-sc-agent" precedence="asta">{`@keyframes asta-sc-agent-in { from { opacity: 0; transform: translateY(6px) } }
@media (prefers-reduced-motion: reduce) { .asta-sc-agent * { animation: none !important } }`}</style>

      <Sidebar
        className="max-lg:hidden"
        brand="Astabyte"
        groups={GROUPS}
        footer={FOOTER}
        active={thread}
        onNavigate={setThread}
        cta={{ label: "New thread", icon: icon("M8 3v10M3 8h10") }}
        workspaces={[
          { id: "platform", name: "Platform team", plan: "Team plan" },
          { id: "finance", name: "Finance", plan: "Team plan" },
        ]}
        user={{ name: "Rani Wijaya", email: "rani@astabyte.com" }}
      />

      <main className="asta-sc-agent flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 px-4 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:px-6">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[14.5px] font-medium tracking-[-0.01em]">Q3 vs Q2 API usage</h1>
            <p className="truncate text-[12px] text-mute">
              {picked} · {done} of {steps.length} steps
            </p>
          </div>
          {waiting ? (
            <Badge tone="accent" dot pulse className="max-sm:hidden">
              Needs approval
            </Badge>
          ) : (
            <Badge tone="neutral" className="max-sm:hidden">
              {decided === "deny" ? "Stopped by you" : "Run complete"}
            </Badge>
          )}
          <div role="tablist" aria-label="View" className="flex rounded-lg bg-paper-2 p-0.5">
            {(["chat", "trace"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cx(
                  "h-8 rounded-md px-3 text-[13px] outline-none transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50",
                  tab === t ? "bg-paper font-medium text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-mute hover:text-ink",
                )}
              >
                {t === "chat" ? "Conversation" : "Trace"}
              </button>
            ))}
          </div>
        </header>

        {tab === "chat" ? (
          <>
            <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
              <ol className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-6 sm:px-6">
                <Turn name="Rani Wijaya" time="9:41">
                  <p className="text-[14.5px] leading-relaxed text-ink">
                    Compare our Q3 API usage with Q2 and draft a note to the team. Send it when it&apos;s ready.
                  </p>
                </Turn>

                <Turn agent name="Ops agent" time="9:41">
                  <p className="text-[14.5px] leading-relaxed text-ink-2">I&apos;ll pull both quarters, check them against the board update, then draft the note. I&apos;ll ask before sending anything.</p>
                  <AgentPlan
                    title="Q3 usage note for the platform team"
                    steps={steps}
                    action={
                      waiting ? (
                        <span className="shrink-0 rounded-md bg-paper-2 px-2 py-1 text-[11.5px] font-medium text-ink-2">Paused</span>
                      ) : undefined
                    }
                  />
                </Turn>

                <Turn agent name="Ops agent" time="9:42">
                  <Citations text={ANSWER} sources={SOURCES} visible={3} />
                  <Draft />
                  <ToolApproval calls={CALLS} onDecide={decide} />
                  {decided && (
                    <p className="flex items-center gap-2 text-[13px] text-ink-2" style={{ animation: `asta-sc-agent-in .4s ${EASE} both` }}>
                      <span aria-hidden className={decided === "deny" ? "text-mute" : "text-brand"}>
                        {decided === "deny" ? "–" : "✓"}
                      </span>
                      {decided === "deny" ? "Not sent. The draft is saved in this thread." : "Sent to team@astabyte.com. 18 people got the note."}
                    </p>
                  )}
                </Turn>

                {extra.flatMap((m) => [
                  <Turn key={m.id} name="Rani Wijaya" time="now">
                    <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed text-ink">{m.text}</p>
                  </Turn>,
                  m.reply && (
                    <Turn key={`${m.id}r`} agent name="Ops agent" time="now">
                      <p className="text-[14.5px] leading-relaxed text-ink-2">{m.reply}</p>
                    </Turn>
                  ),
                ])}
              </ol>
            </div>

            <div className="shrink-0 px-4 pb-4 pt-2 sm:px-6">
              <div className="mx-auto w-full max-w-[720px]">
                <PromptComposer
                  label="Message the agent"
                  placeholder="Ask a follow-up, or type @ to add a file"
                  mentions={MENTIONS}
                  commands={COMMANDS}
                  running={running}
                  onSend={send}
                  onStop={stop}
                  model={<ModelPicker variant="chip" side="top" models={MODELS} value={model} onChange={setModel} />}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 [scrollbar-width:thin] sm:p-6">
            <TraceWaterfall title="q3-usage-note · run 2291" spans={spans} defaultSelected={decided && decided !== "deny" ? "mail" : "status"} />
            <p className="mt-3 text-[12.5px] text-mute">Select a span to see its input and output. Arrow keys move and fold.</p>
          </div>
        )}
      </main>

      <aside aria-label="Run details" className="flex w-[340px] shrink-0 flex-col gap-4 bg-paper-2 p-4 shadow-[inset_1px_0_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] max-xl:hidden">
        <section className="rounded-[12px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[13.5px] font-medium">Run 2291</h2>
            <span className="text-[12px] text-mute">{waiting ? "Paused" : decided === "deny" ? "Stopped" : "Done"}</span>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[12.5px]">
            {[
              ["Model", picked],
              ["Duration", waiting ? "8.5 s" : "9.8 s"],
              ["Tokens", "12,426"],
              ["Cost", "$0.033"],
              ["Tools", waiting ? "4 calls" : "5 calls"],
              ["Sources", "4 cited"],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-mute">{k}</dt>
                <dd className="truncate font-medium tabular-nums text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={() => setTab("trace")}
            className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-paper-2 text-[12.5px] font-medium text-ink outline-none transition-[background-color] duration-200 hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Open the trace
          </button>
        </section>
        <div className="flex min-h-0 flex-1 flex-col">
          <AiChat
            className="h-full! min-h-0"
            title="Ask about this run"
            greeting="Questions don't steer the agent."
            placeholder="Ask about a step…"
            suggestions={Object.keys(ASIDE)}
            onSend={askAside}
          />
        </div>
      </aside>
    </div>
  );
}
