"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Dialog } from "@/components/kit/dialog";
import { DropdownMenu } from "@/components/kit/dropdown-menu";
import { FileCard } from "@/components/kit/file-card";
import { Inbox, type InboxMessage } from "@/components/kit/inbox";
import { Input } from "@/components/kit/input";
import { Kbd } from "@/components/kit/kbd";
import { Meter } from "@/components/kit/meter";
import { SegmentedControl } from "@/components/kit/segmented-control";
import { TagInput } from "@/components/kit/tag-input";
import { Textarea } from "@/components/kit/textarea";
import { Tooltip } from "@/components/kit/tooltip";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-mail-in { from { opacity: 0; transform: translateY(8px) } }
@media (prefers-reduced-motion: reduce) { .asta-mail-a { animation: none !important } }`;

const I = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const P = {
  inbox: "M2.5 9.5h3l1 1.5h3l1-1.5h3M2.5 9.5 4 3.5h8l1.5 6v3h-11z",
  sent: "M13.5 2.5 2.5 7l4.5 2 2 4.5zM7 9l2.5-2.5",
  drafts: "M10.5 3.5l2 2L6 12H4v-2l6.5-6.5Z",
  archive: "M2.5 3.5h11v3h-11zM3.5 6.5v6h9v-6M6.5 9h3",
  clip: "M10.5 5 6 9.5a1.4 1.4 0 0 0 2 2l5-5a2.8 2.8 0 0 0-4-4l-5 5a4.2 4.2 0 0 0 6 6l4-4",
  pen: "M3 13h3l7-7-3-3-7 7zM9 4l3 3",
  keys: "M2.5 4.5h11v7h-11zM5 7h.01M8 7h.01M11 7h.01M5.5 9.5h5",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  doc: "M4 2.5h5l3 3v8H4zM9 2.5v3h3M6 9h4M6 11h3",
  image: "M2.5 3.5h11v9h-11zM2.5 10.5l3-3 3 3 2-2 3 3M10 6h.01",
  down: "M8 2.5v8M5 7.5l3 3 3-3M3 13.5h10",
  fwd: "M9.5 4.5 13 8l-3.5 3.5M13 8H6a3 3 0 0 0-3 3v1",
  x: "m4 4 8 8M12 4l-8 8",
  gear: "M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4",
  out: "M6 2.5H3v11h3M10.5 5 13.5 8l-3 3M13.5 8h-7",
  user: "M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 13.5c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5",
  read: "M2 8.5 5 11.5l6-7M8 11.5l6-7",
};

type Folder = "inbox" | "sent" | "drafts" | "archive" | "attachments";
type Label = "Client" | "Billing" | "Team";

const INBOX: InboxMessage[] = [
  {
    id: "m1",
    from: "Ingrid Solberg",
    email: "ingrid@junipergoods.example",
    subject: "Homepage review notes",
    preview: "Loved the new hero. Two small things on mobile before we ship…",
    body: [
      "Hi Nadia,",
      "Loved the new hero. Two small things on mobile before we ship: the price row wraps under 360px, and the sticky cart button covers the last FAQ item.",
      "I attached two screenshots and the marked-up PDF. You'll find them under Attachments.",
      "Can we aim for Thursday?",
      "Ingrid",
    ],
    time: "9:41",
    unread: true,
    label: "Client",
  },
  {
    id: "m2",
    from: "Astabyte Billing",
    email: "billing@astabyte.com",
    subject: "Invoice INV-2026-0142 is due Dec 15",
    preview: "Your invoice for $13,697.71 is ready. The PDF is attached…",
    body: ["Your invoice for $13,697.71 is ready.", "The PDF is attached for bank transfer, or you can pay online in a minute. Thanks for working with us."],
    time: "8:12",
    unread: true,
    label: "Billing",
  },
  {
    id: "m3",
    from: "Kwame Asante",
    email: "kwame@astabyte.com",
    subject: "Re: chart colours",
    preview: "Agreed, down stays neutral. I pushed the change to the branch.",
    body: ["Agreed, down stays neutral and up stays blue. I pushed the change to the branch.", "Let me know if the dashed last-period line reads well enough on the projector."],
    time: "Yesterday",
    starred: true,
    label: "Team",
  },
  {
    id: "m4",
    from: "Yuki Tanabe",
    email: "yuki@northpeak.example",
    subject: "Kickoff next week?",
    preview: "We signed off the budget. Does Tuesday 10:00 your time work…",
    body: ["We signed off the budget this morning.", "Does Tuesday 10:00 your time work for a kickoff? I'll bring our product lead and the two engineers who'll pair with you. The brief is attached."],
    time: "Mon",
    unread: true,
    label: "Client",
  },
  {
    id: "m5",
    from: "Tomasz Wrona",
    email: "tomasz@astabyte.com",
    subject: "Deploy is green",
    preview: "Version 0.9.1 is live. Healthz 200 on both replicas.",
    body: ["Version 0.9.1 is live. Healthz 200 on both replicas, and the CDN copy picked up the new build within a minute."],
    time: "Sun",
    label: "Team",
  },
  {
    id: "m6",
    from: "Zainab Okoro",
    email: "zainab@fieldnotes.example",
    subject: "Your talk slides",
    preview: "Thanks again for speaking. Could you send the deck so we can…",
    body: ["Thanks again for speaking on Thursday. Could you send the deck so we can share it with attendees?", "No rush, end of next week is fine."],
    time: "Nov 24",
    starred: true,
  },
];

const SENT: InboxMessage[] = [
  {
    id: "s1",
    from: "Ingrid Solberg",
    email: "ingrid@junipergoods.example",
    subject: "Re: Homepage review notes",
    preview: "Thanks! Both fixes are on staging now.",
    body: ["Thanks Ingrid! Both fixes are on staging now. The price row stacks under 360px and the cart button hides near the footer.", "Thursday works for us.", "Nadia"],
    time: "10:05",
    label: "Client",
  },
  {
    id: "s2",
    from: "Zainab Okoro",
    email: "zainab@fieldnotes.example",
    subject: "Re: Your talk slides",
    preview: "Here's the deck, with speaker notes removed.",
    body: ["Here's the deck, with speaker notes removed. Feel free to share it with attendees.", "Nadia"],
    time: "Nov 25",
  },
];

const DRAFTS: InboxMessage[] = [
  {
    id: "d1",
    from: "Yuki Tanabe",
    email: "yuki@northpeak.example",
    subject: "Re: Kickoff next week?",
    preview: "Tuesday works. I'll send an invite with a call link…",
    body: ["Hi Yuki,", "Tuesday works. I'll send an invite with a call link and a short agenda."],
    time: "Draft",
    label: "Client",
  },
];

const ARCHIVE: InboxMessage[] = [
  {
    id: "a1",
    from: "Astabyte Billing",
    email: "billing@astabyte.com",
    subject: "Receipt for INV-2026-0131",
    preview: "We received your payment of $9,240.00. Thank you.",
    body: ["We received your payment of $9,240.00 for INV-2026-0131. Thank you."],
    time: "Nov 2",
    label: "Billing",
  },
];

const MAIL: Record<Exclude<Folder, "attachments">, InboxMessage[]> = { inbox: INBOX, sent: SENT, drafts: DRAFTS, archive: ARCHIVE };

/** A document page drawn with tokens, standing in for a PDF preview. */
const page = (lines: number, accent?: boolean) => (
  <div className="absolute inset-0 flex items-end justify-center bg-paper-2 px-8 pt-5">
    <div className="flex h-full w-[62%] flex-col gap-1.5 rounded-t-[4px] bg-paper p-3 shadow-[0_6px_18px_-8px_rgb(0_0_0/0.3)]">
      <span className={cx("h-2 w-1/2 rounded-full", accent ? "bg-brand" : "bg-ink/70")} />
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="h-1 rounded-full bg-ink/15" style={{ width: `${92 - ((i * 17) % 40)}%` }} />
      ))}
    </div>
  </div>
);

interface Attachment {
  id: string;
  name: string;
  size: string;
  from: string;
  subject: string;
  kind: "image" | "doc";
  thumb: string | ReactNode;
}

const FILES: Attachment[] = [
  { id: "f1", name: "Hero on mobile.webp", size: "1.8 MB", from: "Ingrid Solberg", subject: "Homepage review notes", kind: "image", thumb: "/lab/art/poppies.webp" },
  { id: "f2", name: "Cart button overlap.webp", size: "1.2 MB", from: "Ingrid Solberg", subject: "Homepage review notes", kind: "image", thumb: "/lab/art/parasol.webp" },
  { id: "f3", name: "Review markup.pdf", size: "640 KB", from: "Ingrid Solberg", subject: "Homepage review notes", kind: "doc", thumb: page(7) },
  { id: "f4", name: "INV-2026-0142.pdf", size: "112 KB", from: "Astabyte Billing", subject: "Invoice INV-2026-0142", kind: "doc", thumb: page(5, true) },
  { id: "f5", name: "Northpeak brief.pdf", size: "2.4 MB", from: "Yuki Tanabe", subject: "Kickoff next week?", kind: "doc", thumb: page(8) },
  { id: "f6", name: "Workshop photo.webp", size: "3.1 MB", from: "Zainab Okoro", subject: "Your talk slides", kind: "image", thumb: "/lab/art/grande-jatte.webp" },
];

const FOLDERS: { id: Folder; name: string; icon: string }[] = [
  { id: "inbox", name: "Inbox", icon: P.inbox },
  { id: "sent", name: "Sent", icon: P.sent },
  { id: "drafts", name: "Drafts", icon: P.drafts },
  { id: "archive", name: "Archive", icon: P.archive },
  { id: "attachments", name: "Attachments", icon: P.clip },
];
const LABELS: { id: Label; dot: string }[] = [
  { id: "Client", dot: "bg-brand" },
  { id: "Billing", dot: "bg-ink" },
  { id: "Team", dot: "bg-mute" },
];

const ME = { name: "Nadia Halim", email: "nadia@astabyte.com" };

export default function App() {
  const [folder, setFolder] = useState<Folder>("inbox");
  const [label, setLabel] = useState<Label | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [keysOpen, setKeysOpen] = useState(false);
  const [preview, setPreview] = useState<Attachment | null>(null);
  const [fileView, setFileView] = useState("grid");
  const [stars, setStars] = useState(() => new Set(["f3"]));
  const [status, setStatus] = useState<{ text: string; n: number } | null>(null);

  const notify = (text: string) => setStatus((s) => ({ text, n: (s?.n ?? 0) + 1 }));
  const go = (f: Folder, l: Label | null = null) => {
    setFolder(f);
    setLabel(l);
  };

  const list = folder === "attachments" ? [] : MAIL[folder].filter((m) => !label || m.label === label);
  const unreadIn = (f: Folder) => (f === "attachments" ? 0 : MAIL[f].filter((m) => m.unread).length);
  const title = FOLDERS.find((f) => f.id === folder)!.name;

  const nav = (
    <nav aria-label="Folders" className="flex flex-col gap-0.5">
      {FOLDERS.map((f) => {
        const on = folder === f.id && !label;
        const n = f.id === "attachments" ? FILES.length : f.id === "drafts" ? DRAFTS.length : unreadIn(f.id);
        return (
          <button
            key={f.id}
            type="button"
            aria-current={on ? "page" : undefined}
            onClick={() => go(f.id)}
            className={cx(
              "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-left text-[13.5px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/50",
              on ? "bg-paper-2 font-medium text-ink" : "text-ink-2 hover:bg-paper-2/70 hover:text-ink",
            )}
          >
            <I d={f.icon} className={cx("h-4 w-4", on ? "text-ink" : "text-mute")} />
            <span className="flex-1">{f.name}</span>
            {n > 0 && <span className={cx("text-[12px] tabular-nums", f.id === "inbox" ? "font-medium text-brand" : "text-mute")}>{n}</span>}
          </button>
        );
      })}
      <p className="mt-5 px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-mute">Labels</p>
      {LABELS.map((l) => {
        const on = label === l.id;
        return (
          <button
            key={l.id}
            type="button"
            aria-current={on ? "page" : undefined}
            onClick={() => go("inbox", l.id)}
            className={cx(
              "flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/50",
              on ? "bg-paper-2 font-medium text-ink" : "text-ink-2 hover:bg-paper-2/70 hover:text-ink",
            )}
          >
            <span className={cx("ml-1 h-2 w-2 rounded-full", l.dot)} aria-hidden />
            <span className="flex-1">{l.id}</span>
            <span className="text-[12px] tabular-nums text-mute">{INBOX.filter((m) => m.label === l.id).length}</span>
          </button>
        );
      })}
    </nav>
  );

  const fileMenu = (f: Attachment) => (
    <DropdownMenu
      variant="ghost"
      align="end"
      label={`Actions for ${f.name}`}
      className="h-7 px-1.5"
      groups={[
        {
          items: [
            { label: "Preview", icon: <I d={P.image} />, onSelect: () => setPreview(f) },
            { label: "Download", icon: <I d={P.down} />, onSelect: () => notify(`Downloading ${f.name}`) },
            { label: "Forward", icon: <I d={P.fwd} />, onSelect: () => setComposeOpen(true) },
          ],
        },
      ]}
    >
      <I d={P.more} />
    </DropdownMenu>
  );

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden bg-paper text-ink"
      onKeyDown={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest("input, textarea, [role=dialog]") || e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "c") setComposeOpen(true);
        else if (e.key === "?") setKeysOpen(true);
        else return;
        e.preventDefault();
      }}
    >
      <style href="asta-mail" precedence="asta">{KEYFRAMES}</style>

      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] md:px-4">
        <div className="flex items-center gap-2 md:w-[212px]">
          <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-ink text-paper">
            <I d={P.inbox} className="h-3.5 w-3.5" />
          </span>
          <span className="text-[14.5px] font-medium tracking-[-0.01em]">Mail</span>
        </div>
        <div className="md:hidden">
          <DropdownMenu
            variant="ghost"
            label="Choose folder"
            className="h-8 px-2 text-[13px]"
            groups={[
              { items: FOLDERS.map((f) => ({ label: f.name, icon: <I d={f.icon} />, onSelect: () => go(f.id) })) },
              { label: "Labels", items: LABELS.map((l) => ({ label: l.id, onSelect: () => go("inbox", l.id) })) },
            ]}
          >
            {label ?? title}
          </DropdownMenu>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <Button size="sm" variant="accent" iconOnly aria-label="Compose" className="md:hidden" onClick={() => setComposeOpen(true)}>
            <I d={P.pen} />
          </Button>
          <Tooltip content="Keyboard shortcuts" shortcut="?">
            <Button size="sm" variant="ghost" iconOnly aria-label="Keyboard shortcuts" className="max-md:hidden" onClick={() => setKeysOpen(true)}>
              <I d={P.keys} />
            </Button>
          </Tooltip>
          <DropdownMenu
            variant="ghost"
            align="end"
            label="Account"
            className="h-9 gap-2 px-1.5"
            groups={[
              { label: ME.email, items: [{ label: "Profile", icon: <I d={P.user} /> }, { label: "Settings", icon: <I d={P.gear} />, shortcut: "⌘," }] },
              { items: [{ label: "Sign out", icon: <I d={P.out} /> }] },
            ]}
          >
            <Avatar name={ME.name} size="xs" status="online" />
            <span className="text-[13px] font-medium max-sm:hidden">{ME.name}</span>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Folders */}
        <aside className="flex w-[228px] shrink-0 flex-col gap-4 p-3 max-md:hidden">
          <Button variant="accent" className="w-full justify-start" iconLeft={<I d={P.pen} />} kbd="C" onClick={() => setComposeOpen(true)}>
            Compose
          </Button>
          <div className="min-h-0 flex-1 overflow-y-auto">{nav}</div>
          <Meter label="Storage" value={4.2} max={15} size="sm" format={(n) => `${n} GB`} className="px-1" />
        </aside>

        {/* Main */}
        <main className="flex min-w-0 flex-1 flex-col md:py-3 md:pr-3">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-paper md:rounded-[14px] md:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
            <div className="flex h-12 shrink-0 items-center gap-2 px-4 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
              <h1 className="text-[15px] font-medium tracking-[-0.01em]">{title}</h1>
              {label && (
                <Badge size="sm" onRemove={() => go("inbox")}>
                  {label}
                </Badge>
              )}
              <span className="text-[12px] tabular-nums text-mute">
                {folder === "attachments" ? `${FILES.length} files` : `${list.length} ${list.length === 1 ? "message" : "messages"}`}
                {folder !== "attachments" && list.some((m) => m.unread) && ` · ${list.filter((m) => m.unread).length} unread`}
              </span>
              <div className="ml-auto flex items-center gap-1">
                {folder === "attachments" ? (
                  <SegmentedControl size="sm" label="View" value={fileView} onChange={setFileView} segments={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} />
                ) : (
                  <DropdownMenu
                    variant="ghost"
                    align="end"
                    className="h-8 px-2.5 text-[13px]"
                    groups={[
                      {
                        items: [
                          { label: "Mark all as read", icon: <I d={P.read} />, onSelect: () => notify("All messages marked as read") },
                          { label: "Archive read messages", icon: <I d={P.archive} />, disabled: folder === "archive", onSelect: () => notify("Read messages archived") },
                        ],
                      },
                    ]}
                  >
                    Actions
                  </DropdownMenu>
                )}
              </div>
            </div>

            {folder === "attachments" ? (
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
                <div className={fileView === "grid" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "flex flex-col gap-0.5"}>
                  {FILES.map((f) => (
                    <FileCard
                      key={f.id}
                      view={fileView as "grid" | "list"}
                      title={f.name}
                      meta={`${f.from.split(" ")[0]} · ${f.size}`}
                      thumbnail={f.thumb}
                      icon={<I d={f.kind === "image" ? P.image : P.doc} />}
                      starred={stars.has(f.id)}
                      onStarChange={(on) =>
                        setStars((s) => {
                          const n = new Set(s);
                          if (on) n.add(f.id);
                          else n.delete(f.id);
                          return n;
                        })
                      }
                      onOpen={() => setPreview(f)}
                      actions={fileMenu(f)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              // Our own header row above names the folder, so the kit's "Inbox" heading row is hidden.
              <div className="min-h-0 flex-1">
                <Inbox
                  key={`${folder}-${label}`}
                  messages={list}
                  onReply={() => notify("Reply sent")}
                  onArchive={() => notify("Message archived")}
                  className="!h-full !rounded-none !shadow-none [&_[aria-label=Messages]>div:first-child>div:first-child]:hidden"
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {status && (
        <div
          key={status.n}
          role="status"
          className="asta-mail-a pointer-events-none absolute bottom-4 left-1/2 z-40 -translate-x-1/2 animate-[asta-mail-in_.35s_cubic-bezier(.16,1,.3,1)_both] rounded-[10px] bg-ink px-3.5 py-2 text-[12.5px] text-paper shadow-[0_12px_28px_-12px_rgb(0_0_0/0.5)]"
        >
          {status.text}
        </div>
      )}

      <Compose open={composeOpen} onOpenChange={setComposeOpen} onSent={(n) => notify(`Message sent to ${n} ${n === 1 ? "person" : "people"}`)} />

      <Dialog contained open={keysOpen} onOpenChange={setKeysOpen} title="Keyboard shortcuts" description="Click into the message list first.">
        <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2.5 text-[13.5px]">
          {[
            ["Next or previous message", "J", "K"],
            ["Archive", "E"],
            ["Star", "S"],
            ["Mark as unread", "U"],
            ["New message", "C"],
            ["Send a reply", "⌘", "Enter"],
          ].map(([k, ...keys]) => (
            <div key={k} className="contents">
              <dt className="text-ink-2">{k}</dt>
              <dd className="flex gap-1">
                {keys.map((x) => (
                  <Kbd key={x} size="sm">
                    {x}
                  </Kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Dialog>

      <Dialog
        contained
        open={!!preview}
        onOpenChange={(o) => !o && setPreview(null)}
        title={preview?.name ?? ""}
        description={preview ? `From ${preview.from} · ${preview.subject} · ${preview.size}` : undefined}
        className="max-w-[640px]"
        footer={
          <>
            <Button variant="outline" onClick={() => setPreview(null)}>
              Close
            </Button>
            <Button
              iconLeft={<I d={P.down} />}
              onClick={() => {
                if (preview) notify(`Downloading ${preview.name}`);
                setPreview(null);
              }}
            >
              Download file
            </Button>
          </>
        }
      >
        {preview && (
          <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-paper-2">
            {typeof preview.thumb === "string" ? (
              <img src={preview.thumb} alt={preview.name} width={1200} height={750} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              preview.thumb
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}

const CONTACTS = ["ingrid@junipergoods.example", "kwame@astabyte.com", "yuki@northpeak.example"];

function Compose({ open, onOpenChange, onSent }: { open: boolean; onOpenChange: (o: boolean) => void; onSent: (n: number) => void }) {
  const [to, setTo] = useState<string[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<{ name: string; size: string }[]>([{ name: "Homepage v3.pdf", size: "820 KB" }]);
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  const reset = () => {
    setTo([]);
    setSubject("");
    setBody("");
    setFiles([{ name: "Homepage v3.pdf", size: "820 KB" }]);
    setError("");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!to.length) {
      setError("Add at least one recipient. Press Enter after each address.");
      form.current?.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus();
      return;
    }
    onSent(to.length);
    onOpenChange(false);
    reset();
  };
  const size = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

  return (
    <Dialog
      contained
      open={open}
      onOpenChange={onOpenChange}
      title="New message"
      className="max-w-[580px]"
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              reset();
              onOpenChange(false);
            }}
          >
            Discard draft
          </Button>
          <Button type="submit" form="mail-compose" variant="accent" iconLeft={<I d={P.sent} />}>
            Send message
          </Button>
        </>
      }
    >
      <form id="mail-compose" ref={form} noValidate onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <TagInput
            label="To"
            name="to"
            value={to}
            max={10}
            placeholder="name@company.com"
            onChange={(t) => {
              setTo(t);
              if (t.length) setError("");
            }}
          />
          {error ? (
            <p className="mt-1.5 text-[12.5px] text-ink" role="alert">
              {error}
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] text-mute">Recent:</span>
              {CONTACTS.filter((c) => !to.includes(c)).map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={to.length >= 10}
                  onClick={() => {
                    setTo([...to, c]);
                    setError("");
                  }}
                  className="h-6 rounded-md px-2 text-[12px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-40"
                >
                  + {c}
                </button>
              ))}
            </div>
          )}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium">Subject</span>
          <Input name="subject" autoComplete="off" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Homepage handoff" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium">Message</span>
          <Textarea name="body" rows={4} maxRows={8} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Hi Ingrid, here's the final build…" />
        </label>
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium">Attachments</span>
            <Button size="xs" variant="ghost" iconLeft={<I d={P.clip} />} onClick={() => picker.current?.click()}>
              Attach file
            </Button>
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              aria-label="Attach file"
              onChange={(e) => {
                const picked = Array.from(e.currentTarget.files ?? []).map((f) => ({ name: f.name, size: size(f.size) }));
                setFiles((l) => [...l, ...picked.filter((p) => !l.some((x) => x.name === p.name))]);
                e.currentTarget.value = "";
              }}
            />
          </div>
          {files.length ? (
            <div className="mt-1.5 flex flex-col gap-0.5">
              {files.map((f) => (
                <FileCard
                  key={f.name}
                  view="list"
                  title={f.name}
                  meta={f.size}
                  thumbnail={page(4)}
                  icon={<I d={P.doc} />}
                  actions={
                    <Button size="xs" variant="ghost" iconOnly aria-label={`Remove ${f.name}`} onClick={() => setFiles((l) => l.filter((x) => x.name !== f.name))}>
                      <I d={P.x} className="h-3.5 w-3.5" />
                    </Button>
                  }
                />
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-[12.5px] text-mute">No files attached.</p>
          )}
        </div>
      </form>
    </Dialog>
  );
}
