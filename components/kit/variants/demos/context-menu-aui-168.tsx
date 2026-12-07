"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { SearchContextMenu, type SearchMenuGroup } from "@/components/kit/variants/context-menu-aui-168";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const STATUS = [
  { id: "todo", label: "To do", d: "M12 19.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z" },
  { id: "doing", label: "In progress", d: "M12 19.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM12 4.5v15" },
  { id: "review", label: "In review", d: "M12 19.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM12 12V4.5M12 12l5.3 5.3" },
  { id: "done", label: "Done", d: "M12 19.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM8.5 12.2l2.4 2.4 4.6-5" },
];
const PEOPLE = ["Nadia Rahma", "Dimas Arya", "Rani Putri", "Bayu Saputra"];
const LABELS = ["Bug", "Design", "Billing", "Mobile", "Docs"];

interface Task {
  id: string;
  key: string;
  title: string;
  status: string;
  owner: string | null;
  labels: string[];
}

const START: Task[] = [
  { id: "1", key: "AST-412", title: "Invoice PDF cuts off long company names", status: "doing", owner: "Dimas Arya", labels: ["Bug", "Billing"] },
  { id: "2", key: "AST-418", title: "Empty state for the new reports page", status: "todo", owner: null, labels: ["Design"] },
  { id: "3", key: "AST-421", title: "Pinch to zoom on the image editor", status: "review", owner: "Rani Putri", labels: ["Mobile"] },
  { id: "4", key: "AST-425", title: "Write the webhooks retry guide", status: "todo", owner: "Nadia Rahma", labels: ["Docs"] },
];

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("");

export default function Demo() {
  const [tasks, setTasks] = useState(START);
  const [say, setSay] = useState("Right-click a task, then type “rani” or “bug”.");
  const patch = (id: string, p: (t: Task) => Partial<Task>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...p(t) } : t)));

  const groups = (t: Task): SearchMenuGroup[] => [
    { label: "Status", type: "radio", items: STATUS.map((s) => ({ id: s.id, label: s.label, icon: icon(s.d), checked: t.status === s.id, onSelect: () => patch(t.id, () => ({ status: s.id })) })) },
    {
      label: "Assignee",
      type: "radio",
      items: [
        ...PEOPLE.map((p) => ({ id: p, label: p, checked: t.owner === p, icon: <span className="grid h-4 w-4 place-items-center rounded-full bg-paper-2 text-[7.5px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{initials(p)}</span>, onSelect: () => patch(t.id, () => ({ owner: p })) })),
        { id: "none", label: "No one", keywords: "unassign clear", checked: t.owner === null, onSelect: () => patch(t.id, () => ({ owner: null })) },
      ],
    },
    {
      label: "Labels",
      type: "check",
      items: LABELS.map((l) => ({
        id: l,
        label: l,
        keywords: "tag",
        checked: t.labels.includes(l),
        onSelect: () => patch(t.id, (x) => ({ labels: x.labels.includes(l) ? x.labels.filter((y) => y !== l) : [...x.labels, l] })),
      })),
    },
    {
      label: "Task",
      items: [
        { id: "copy", label: "Copy link", hint: "⌘L", keywords: "url share", icon: icon("M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"), onSelect: () => setSay(`Link to ${t.key} copied`) },
        { id: "dup", label: "Duplicate", hint: "⌘D", keywords: "copy", icon: icon("M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"), disabled: tasks.length >= 6, onSelect: () => setTasks((ts) => [...ts, { ...t, id: `${t.id}-${Date.now()}`, key: `AST-${430 + ts.length}` }]) },
        {
          id: "del",
          label: "Delete task",
          keywords: "remove trash",
          icon: icon("M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5"),
          onSelect: () => {
            setTasks((ts) => ts.filter((x) => x.id !== t.id));
            setSay(`${t.key} deleted`);
          },
        },
      ],
    },
  ];

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[580px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Sprint 48</p>
            <p className="mt-0.5 text-[13px] text-mute">2–13 Dec · {tasks.length} tasks</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setTasks(START);
              setSay("Reset.");
            }}
          >
            Reset tasks
          </Button>
        </div>
        <ul className="px-2 pb-2">
          {tasks.length === 0 && <li className="px-5 py-10 text-center text-[13px] text-mute">No tasks left in this sprint.</li>}
          {tasks.map((t) => {
            const s = STATUS.find((x) => x.id === t.status)!;
            return (
              <li key={t.id}>
                <SearchContextMenu heading={`${t.key} · ${t.title}`} label="Task actions" groups={groups(t)} className="block">
                  <div className="flex min-h-[56px] select-none items-center gap-3 rounded-[10px] px-3 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2/70">
                    <span className={`${t.status === "done" || t.status === "review" ? "text-brand" : "text-mute"} [&_svg]:h-4 [&_svg]:w-4`} title={s.label}>
                      {icon(s.d)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{t.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-mute">
                        <span className="font-mono">{t.key}</span>
                        <span>{s.label}</span>
                        {t.labels.map((l) => (
                          <span key={l} className="rounded-[6px] bg-paper-2 px-1.5 py-px text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                            {l}
                          </span>
                        ))}
                      </p>
                    </div>
                    {t.owner ? (
                      <span title={t.owner} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                        {initials(t.owner)}
                        <span className="sr-only">{t.owner}</span>
                      </span>
                    ) : (
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-dashed border-[color-mix(in_srgb,var(--color-ink)_25%,transparent)] text-[11px] text-mute">
                        <span aria-hidden>?</span>
                        <span className="sr-only">Unassigned</span>
                      </span>
                    )}
                  </div>
                </SearchContextMenu>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-line px-5 py-3 text-[12.5px] text-mute sm:px-6" aria-live="polite">
          {say}
        </p>
      </div>
    </div>
  );
}
