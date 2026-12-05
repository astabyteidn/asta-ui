"use client";

import { useState } from "react";
import { SearchContextMenu, type SearchMenuGroup } from "@/components/kit/variants/context-menu-aui-168";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
        ...PEOPLE.map((p) => ({ id: p, label: p, checked: t.owner === p, icon: <span className="grid h-4 w-4 place-items-center rounded-full bg-ink text-[7.5px] font-semibold text-paper">{initials(p)}</span>, onSelect: () => patch(t.id, () => ({ owner: p })) })),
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
      <div className="w-full max-w-[580px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Sprint 48</p>
          <button
            type="button"
            onClick={() => {
              setTasks(START);
              setSay("Reset.");
            }}
            className="h-8 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Reset tasks
          </button>
        </div>
        <ul className="divide-y divide-line">
          {tasks.length === 0 && <li className="px-5 py-10 text-center text-[13px] text-mute">No tasks left in this sprint.</li>}
          {tasks.map((t) => {
            const s = STATUS.find((x) => x.id === t.status)!;
            return (
              <li key={t.id}>
                <SearchContextMenu heading={`${t.key} · ${t.title}`} label="Task actions" groups={groups(t)} className="block">
                  <div className="flex select-none items-center gap-3 px-5 py-3.5 transition-[background-color] duration-150 hover:bg-paper-2">
                    <span className="text-ink-2 [&_svg]:h-[18px] [&_svg]:w-[18px]" title={s.label}>
                      {icon(s.d)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] text-ink">{t.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-mute">
                        <span className="font-mono">{t.key}</span>
                        <span>{s.label}</span>
                        {t.labels.map((l) => (
                          <span key={l} className="rounded-[5px] bg-paper-2 px-1.5 py-px text-[11px] text-ink-2">
                            {l}
                          </span>
                        ))}
                      </p>
                    </div>
                    {t.owner ? (
                      <span title={t.owner} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[10.5px] font-semibold text-paper">
                        {initials(t.owner)}
                        <span className="sr-only">{t.owner}</span>
                      </span>
                    ) : (
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]">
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
        <p className="border-t border-line px-5 py-3 text-[12.5px] text-mute" aria-live="polite">
          {say}
        </p>
      </div>
    </div>
  );
}
