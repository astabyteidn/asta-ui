"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { Avatar, AvatarGroup } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { CommandPalette, type Command } from "@/components/kit/command-palette";
import { Comments, type CommentItem } from "@/components/kit/comments";
import { Dialog } from "@/components/kit/dialog";
import { Drawer } from "@/components/kit/drawer";
import { DropdownMenu } from "@/components/kit/dropdown-menu";
import { Kanban, type KanbanCard } from "@/components/kit/kanban";
import { TeamMembers, type TeamMember, type TeamMemberInvite } from "@/components/kit/team-members";
import { ToggleGroup } from "@/components/kit/toggle-group";

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const icon = (d: string) => <Icon d={d} />;

const BOARD = "M2.5 2.5h3v11h-3zM6.5 2.5h3v7h-3zM10.5 2.5h3v9h-3z";
const LIST = "M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01";
const SEARCH = "M7 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM10.5 10.5l3 3";
const PLUS = "M8 3v10M3 8h10";
const TASK = "M3 3.5h10v9H3zM5.5 8l1.5 1.5 3-3";

const COLUMNS = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress" },
  { id: "review", title: "In review" },
  { id: "done", title: "Done" },
];

const START: KanbanCard[] = [
  { id: "t1", column: "todo", title: "Write copy for the pricing FAQ", tag: "Copy", assignee: "Laras Wening", due: "Dec 4" },
  { id: "t2", column: "todo", title: "Audit empty states on the dashboard", tag: "Design", assignee: "Dimas Arya" },
  { id: "t3", column: "todo", title: "Redirect old blog URLs", tag: "Web", due: "Dec 6" },
  { id: "t4", column: "todo", title: "Plan launch email sequence", tag: "Growth", assignee: "Rani Pratama", due: "Dec 8" },
  { id: "t5", column: "doing", title: "New hero section with product video", tag: "Web", assignee: "Sekar Ayu", due: "Dec 2" },
  { id: "t6", column: "doing", title: "Compress and lazy load case study images", tag: "Perf", assignee: "Bayu Nugroho" },
  { id: "t7", column: "review", title: "Customer stories page", tag: "Design", assignee: "Dimas Arya", due: "Dec 1" },
  { id: "t8", column: "review", title: "Cookie banner with granular consent", tag: "Legal", assignee: "Laras Wening" },
  { id: "t9", column: "done", title: "Pick the new type scale", tag: "Design", assignee: "Sekar Ayu" },
  { id: "t10", column: "done", title: "Set up preview deploys for every PR", tag: "Web", assignee: "Bayu Nugroho" },
];

const DETAILS: Record<string, string> = {
  t5: "Replace the static hero with a 20-second loop of the editor. It should start muted, pause offscreen and fall back to a still on slow connections.",
  t7: "Three long-form stories with a pull quote, the numbers that moved and a short gallery. Layout follows the new type scale.",
};

const THREADS: Record<string, CommentItem[]> = {
  t5: [
    {
      id: "c1",
      author: { name: "Sekar Ayu" },
      time: "3h",
      body: "First cut is on staging. The loop is 2.1 MB as webm, so it should be fine on mobile.",
      likes: 2,
      replies: [{ id: "c1a", author: { name: "Rani Pratama" }, time: "2h", body: "Looks great. Can the headline sit higher on small screens?", likes: 1 }],
    },
    { id: "c2", author: { name: "Bayu Nugroho" }, time: "40m", body: "I added a poster frame so nothing jumps while it loads.", likes: 3, liked: true },
  ],
  t7: [{ id: "c3", author: { name: "Laras Wening" }, time: "1d", body: "Copy for all three stories is final. Approvals are in the shared folder.", likes: 1 }],
};

const MEMBERS: TeamMember[] = [
  { id: "u1", name: "Rani Pratama", email: "rani@astabyte.com", role: "owner", you: true },
  { id: "u2", name: "Sekar Ayu", email: "sekar@astabyte.com", role: "admin" },
  { id: "u3", name: "Dimas Arya", email: "dimas@astabyte.com", role: "member" },
  { id: "u4", name: "Bayu Nugroho", email: "bayu@astabyte.com", role: "member" },
  { id: "u5", name: "Laras Wening", email: "laras@astabyte.com", role: "member" },
  { id: "u6", name: "Galih Saputra", email: "galih@astabyte.com", role: "viewer" },
];
const INVITES: TeamMemberInvite[] = [{ id: "v1", email: "intan@astabyte.com", role: "member", sent: "1d ago" }];
const ME = { name: "Rani Pratama" };

const colTitle = (id: string) => COLUMNS.find((c) => c.id === id)?.title ?? id;

export default function App() {
  const [cards, setCards] = useState(START);
  const [board, setBoard] = useState(0); // bumps to remount the board after outside changes
  const [view, setView] = useState("board");
  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState(false);
  const [palette, setPalette] = useState(false);
  const [people, setPeople] = useState(false);
  const press = useRef<{ x: number; y: number } | null>(null);
  const seq = useRef(0);

  // ⌘K / Ctrl+K opens the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The id stays set while the drawer closes, so its content doesn't blank out mid-exit.
  const card = cards.find((c) => c.id === openId);
  const open = (id: string) => {
    setOpenId(id);
    setDetail(true);
  };
  const done = cards.filter((c) => c.column === "done").length;

  const addTask = () => {
    const id = `new-${++seq.current}`;
    setCards((all) => [{ id, column: "todo", title: `Untitled task ${seq.current}`, tag: "Web", assignee: ME.name }, ...all]);
    setBoard((n) => n + 1);
    open(id);
  };

  // A click on a card opens it. A drag also ends in a click, so ignore anything that moved.
  const onBoardDown = (e: PointerEvent) => {
    press.current = { x: e.clientX, y: e.clientY };
  };
  const onBoardClick = (e: MouseEvent) => {
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 4) return;
    const li = (e.target as HTMLElement).closest<HTMLElement>("[aria-roledescription='draggable card']");
    const title = li?.querySelector("p")?.textContent;
    const hit = title ? cards.find((c) => c.title === title) : undefined;
    if (hit) open(hit.id);
  };

  const commands: Command[] = [
    { id: "new", group: "Actions", label: "Create task", icon: icon(PLUS), shortcut: "C", onSelect: addTask },
    { id: "view", group: "Actions", label: view === "board" ? "Switch to list view" : "Switch to board view", icon: icon(view === "board" ? LIST : BOARD), onSelect: () => setView(view === "board" ? "list" : "board") },
    { id: "people", group: "Actions", label: "Invite people", icon: icon("M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5a4.5 4.5 0 0 1 9 0M12.5 5.5v4M10.5 7.5h4"), keywords: "members team share", onSelect: () => setPeople(true) },
    ...cards.map((c) => ({ id: c.id, group: "Tasks", label: c.title, icon: icon(TASK), keywords: `${c.tag ?? ""} ${c.assignee ?? ""} ${colTitle(c.column)}`, onSelect: () => open(c.id) })),
  ];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-paper text-ink">
      {/* Header */}
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-on-brand">
            <Icon d="M2.5 4.5h11v8h-11zM2.5 7h11M5 2.5v2M11 2.5v2" className="h-4 w-4" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[12px] text-mute">Astabyte Studio</p>
            <h1 className="truncate text-[15px] font-medium tracking-[-0.01em] text-ink">Website relaunch</h1>
          </div>
          <Badge size="sm" tone="accent" dot className="ml-1 max-sm:hidden">
            On track
          </Badge>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPeople(true)}
            aria-label={`${MEMBERS.length} people on this project. Manage people`}
            className="rounded-full p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-brand/50 max-sm:hidden"
          >
            <AvatarGroup people={MEMBERS} max={4} size="sm" />
          </button>
          <Button variant="outline" size="sm" iconLeft={icon(PLUS)} onClick={() => setPeople(true)} className="max-md:hidden">
            Invite
          </Button>
          <Button
            variant="outline"
            size="sm"
            kbd="⌘K"
            onClick={() => setPalette(true)}
            iconLeft={icon(SEARCH)}
            aria-label="Search tasks and commands"
            className="font-normal text-mute"
          >
            <span className="max-sm:hidden">Search</span>
          </Button>
          <Button variant="accent" size="sm" iconLeft={icon(PLUS)} onClick={addTask}>
            New task
          </Button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-5">
        <ToggleGroup
          label="View"
          size="sm"
          value={view}
          onValueChange={(v) => v && setView(v)}
          options={[
            { value: "board", label: "Board", icon: icon(BOARD) },
            { value: "list", label: "List", icon: icon(LIST) },
          ]}
        />
        <div className="flex min-w-0 items-center gap-2.5 text-[12.5px] text-mute">
          <span className="tabular-nums">Sprint 14 · Nov 24 to Dec 5</span>
          <span aria-hidden className="h-1.5 w-20 overflow-hidden rounded-full bg-paper-2 max-sm:hidden">
            <span className="block h-full w-full origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]" style={{ transform: `scaleX(${done / cards.length})` }} />
          </span>
          <span className="tabular-nums">
            {done} of {cards.length} done
          </span>
        </div>
        <DropdownMenu
          label="Project options"
          align="end"
          variant="ghost"
          className="ml-auto"
          groups={[
            {
              items: [
                { label: "Copy project link", icon: icon("M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1") },
                { label: "Manage people", icon: icon("M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5a4.5 4.5 0 0 1 9 0"), onSelect: () => setPeople(true) },
                { label: "Search tasks", icon: icon(SEARCH), shortcut: "⌘K", onSelect: () => setPalette(true) },
              ],
            },
            { items: [{ label: "Archive project", icon: icon("M2.5 3.5h11v3h-11zM3.5 6.5v6h9v-6M6.5 9h3"), danger: true }] },
          ]}
        >
          Project
        </DropdownMenu>
      </div>

      {/* Body */}
      <main className="min-h-0 flex-1 overflow-auto overscroll-contain px-3 pb-4 sm:px-5">
        {view === "board" ? (
          <div onPointerDownCapture={onBoardDown} onClick={onBoardClick} className="h-full">
            <Kanban key={board} columns={COLUMNS} defaultCards={cards} onChange={setCards} />
          </div>
        ) : (
          <div className="flex flex-col gap-5 pt-1">
            {COLUMNS.map((col) => {
              const list = cards.filter((c) => c.column === col.id);
              return (
                <section key={col.id} aria-labelledby={`col-${col.id}`}>
                  <h2 id={`col-${col.id}`} className="flex items-center gap-2 px-1 pb-2 text-[13px] font-medium text-ink">
                    {col.title}
                    <span className="font-normal tabular-nums text-mute">{list.length}</span>
                  </h2>
                  <ul className="overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
                    {list.length === 0 && <li className="px-4 py-3 text-[13px] text-mute">Nothing here yet.</li>}
                    {list.map((c, i) => (
                      <li key={c.id} className={i > 0 ? "shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]" : undefined}>
                        <button
                          type="button"
                          onClick={() => open(c.id)}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left outline-none transition-colors duration-150 hover:bg-paper-2 focus-visible:bg-paper-2 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
                        >
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.column === "done" ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_25%,transparent)]"}`} aria-hidden />
                          <span className={`min-w-0 flex-1 truncate text-[13.5px] ${c.column === "done" ? "text-mute line-through" : "text-ink"}`}>{c.title}</span>
                          {c.tag && <span className="rounded-md bg-paper-2 px-1.5 text-[11.5px] leading-5 text-mute max-sm:hidden">{c.tag}</span>}
                          <span className="w-12 text-right text-[12px] tabular-nums text-mute max-sm:hidden">{c.due ?? ""}</span>
                          {c.assignee ? <Avatar name={c.assignee} size="xs" /> : <span className="h-6 w-6" aria-hidden />}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Card detail */}
      <Drawer
        contained
        open={detail && !!card}
        onOpenChange={setDetail}
        title={card?.title ?? ""}
        description={card ? `${colTitle(card.column)} · Website relaunch` : undefined}
        className="sm:w-[min(440px,calc(100%-48px))]"
      >
        {card && (
          <div className="flex flex-col gap-5">
            <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-2.5 text-[13px]">
              <dt className="text-mute">Status</dt>
              <dd>
                <Badge size="sm" tone={card.column === "done" ? "accent" : "neutral"} dot>
                  {colTitle(card.column)}
                </Badge>
              </dd>
              <dt className="text-mute">Assignee</dt>
              <dd className="flex items-center gap-2 text-ink">
                {card.assignee ? (
                  <>
                    <Avatar name={card.assignee} size="xs" />
                    {card.assignee}
                  </>
                ) : (
                  <span className="text-mute">Nobody yet</span>
                )}
              </dd>
              <dt className="text-mute">Due</dt>
              <dd className="tabular-nums text-ink">{card.due ?? <span className="text-mute">No date</span>}</dd>
              <dt className="text-mute">Label</dt>
              <dd className="text-ink">{card.tag ?? <span className="text-mute">None</span>}</dd>
            </dl>
            <p className="text-[13.5px] leading-relaxed text-ink-2">{DETAILS[card.id] ?? "No description yet. Add the goal, links and anything a reviewer should check."}</p>
            <div className="shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] pt-4">
              <Comments key={card.id} title="Comments" defaultComments={THREADS[card.id] ?? []} currentUser={ME} />
            </div>
          </div>
        )}
      </Drawer>

      <Dialog
        contained
        open={people}
        onOpenChange={setPeople}
        title="Share Website relaunch"
        description="Invite people by email and choose what they can do."
        className="!max-w-[600px]"
      >
        <div className="mt-5">
          <TeamMembers title="People" defaultMembers={MEMBERS} defaultInvites={INVITES} defaultInviteRole="member" onInvite={() => new Promise<void>((done) => setTimeout(done, 700))} />
        </div>
      </Dialog>

      <CommandPalette contained open={palette} onOpenChange={setPalette} commands={commands} groups={["Actions", "Tasks"]} placeholder="Search tasks or run a command…" />
    </div>
  );
}
