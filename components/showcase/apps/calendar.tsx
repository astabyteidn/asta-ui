"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { Avatar, AvatarGroup } from "@/components/kit/avatar";
import { Button } from "@/components/kit/button";
import { Checkbox } from "@/components/kit/checkbox";
import { DatePicker } from "@/components/kit/date-picker";
import { Dialog } from "@/components/kit/dialog";
import { EventCalendar } from "@/components/kit/event-calendar";
import { Field, fieldInputClass } from "@/components/kit/field";
import { Popover } from "@/components/kit/popover";
import { SegmentedControl } from "@/components/kit/segmented-control";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monday = (d: Date) => addDays(day0(d), -((d.getDay() + 6) % 7));
const same = (a: Date, b: Date) => day0(a).getTime() === day0(b).getTime();
const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
const fmt = {
  wd: new Intl.DateTimeFormat("en-US", { weekday: "short" }),
  md: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }),
  long: new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }),
  head: new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }),
};

/* ---------- Data (fake) ---------- */

type Cal = "product" | "design" | "eng" | "away";
const CALS: { id: Cal; label: string; swatch: string; block: string }[] = [
  { id: "product", label: "Product", swatch: "bg-brand", block: "bg-brand text-on-brand" },
  { id: "design", label: "Design", swatch: "bg-[color-mix(in_srgb,var(--color-brand)_30%,var(--color-paper))]", block: "bg-[color-mix(in_srgb,var(--color-brand)_13%,var(--color-paper))] text-ink shadow-[inset_3px_0_0_var(--color-brand)]" },
  { id: "eng", label: "Engineering", swatch: "bg-ink", block: "bg-paper-2 text-ink shadow-[inset_3px_0_0_var(--color-ink)]" },
  {
    id: "away",
    label: "Out of office",
    swatch: "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-mute)]",
    block: "bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-ink)_7%,transparent)_0_5px,transparent_5px_10px)] bg-paper text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]",
  },
];
const calOf = (id: Cal) => CALS.find((c) => c.id === id)!;

const PEOPLE = [
  { name: "Rani Pratama", role: "Product lead" },
  { name: "Dimas Aryo", role: "Engineer" },
  { name: "Sekar Ayu", role: "Designer" },
  { name: "Bima Santoso", role: "Engineer" },
  { name: "Laras Wening", role: "Research" },
  { name: "Yusuf Hakim", role: "Data" },
  { name: "Nadia Putri", role: "Support lead" },
];
const ME = PEOPLE[0].name;

interface Ev {
  id: string;
  title: string;
  date: Date;
  start: number;
  end: number;
  cal: Cal;
  where: string;
  video?: boolean;
  people: string[];
  note?: string;
}

const seed = (base: Date): Ev[] => {
  const d = (n: number) => addDays(base, n);
  const P = PEOPLE.map((p) => p.name);
  return [
    { id: "e1", title: "Weekly planning", date: d(0), start: 9, end: 10, cal: "product", where: "Room Merapi", people: [P[0], P[1], P[2], P[3], P[5]], note: "Pick the three bets for this week." },
    { id: "e2", title: "Checkout flow review", date: d(0), start: 13, end: 14.5, cal: "design", where: "Video call", video: true, people: [P[0], P[2], P[4]] },
    { id: "e3", title: "Standup", date: d(1), start: 9.5, end: 9.75, cal: "eng", where: "Video call", video: true, people: [P[1], P[3], P[5]] },
    { id: "e4", title: "User interviews", date: d(1), start: 10.5, end: 12, cal: "design", where: "Room Bromo", people: [P[2], P[4], P[0]], note: "Three merchants from the pilot." },
    { id: "e5", title: "API latency deep dive", date: d(1), start: 11, end: 12.5, cal: "eng", where: "Video call", video: true, people: [P[1], P[3], P[5]] },
    { id: "e6", title: "1:1 Rani and Dimas", date: d(1), start: 15, end: 15.5, cal: "product", where: "Coffee corner", people: [P[0], P[1]] },
    { id: "e7", title: "Standup", date: d(2), start: 9.5, end: 9.75, cal: "eng", where: "Video call", video: true, people: [P[1], P[3], P[5]] },
    { id: "e8", title: "Pricing page critique", date: d(2), start: 10, end: 11, cal: "design", where: "Room Merapi", people: [P[2], P[0], P[6]] },
    { id: "e9", title: "Laras, research leave", date: d(2), start: 8, end: 18, cal: "away", where: "Out all day", people: [P[4]] },
    { id: "e10", title: "Support sync", date: d(2), start: 14, end: 15, cal: "product", where: "Video call", video: true, people: [P[6], P[0], P[1], P[3]], note: "Top 5 tickets of the week." },
    { id: "e11", title: "Standup", date: d(3), start: 9.5, end: 9.75, cal: "eng", where: "Video call", video: true, people: [P[1], P[3], P[5]] },
    { id: "e12", title: "Roadmap review", date: d(3), start: 13, end: 15, cal: "product", where: "Room Rinjani", people: [P[0], P[1], P[2], P[3], P[4], P[5], P[6]], note: "Q1 draft, bring numbers." },
    { id: "e13", title: "Design crit", date: d(3), start: 16, end: 17, cal: "design", where: "Room Bromo", people: [P[2], P[4]] },
    { id: "e14", title: "Release 3.2", date: d(4), start: 10, end: 11, cal: "eng", where: "Video call", video: true, people: [P[1], P[3], P[0]] },
    { id: "e15", title: "Demo day", date: d(4), start: 15.5, end: 17, cal: "product", where: "Lounge", people: [P[0], P[1], P[2], P[3], P[4], P[5], P[6]] },
    { id: "e16", title: "Planning", date: d(7), start: 9, end: 10, cal: "product", where: "Room Merapi", people: [P[0], P[1], P[2]] },
    { id: "e17", title: "Retro", date: d(-3), start: 16, end: 17, cal: "eng", where: "Video call", video: true, people: [P[1], P[3], P[5]] },
    { id: "e18", title: "Offsite", date: d(10), start: 9, end: 17, cal: "product", where: "Bandung", people: P },
    { id: "e19", title: "Brand workshop", date: d(-6), start: 10, end: 12, cal: "design", where: "Room Bromo", people: [P[2], P[4], P[0]] },
  ];
};

/* ---------- Week / day grid ---------- */

const FROM = 8;
const TO = 19;
const HOUR = 52;

/** Side-by-side lanes for events that overlap on one day. */
function lanes(list: Ev[]) {
  const sorted = [...list].sort((a, b) => a.start - b.start || b.end - a.end);
  const out = new Map<string, { lane: number; of: number }>();
  let group: Ev[] = [];
  let ends: number[] = [];
  let groupEnd = -1;
  const flush = () => group.forEach((e) => (out.get(e.id)!.of = ends.length));
  for (const e of sorted) {
    if (e.start >= groupEnd && group.length) {
      flush();
      group = [];
      ends = [];
    }
    let lane = ends.findIndex((end) => end <= e.start);
    if (lane < 0) lane = ends.push(e.end) - 1;
    else ends[lane] = e.end;
    out.set(e.id, { lane, of: 1 });
    group.push(e);
    groupEnd = Math.max(groupEnd, e.end);
  }
  flush();
  return out;
}

function EventDetail({ ev, onDelete, close }: { ev: Ev; onDelete: () => void; close: () => void }) {
  const cal = calOf(ev.cal);
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="flex items-center gap-1.5 text-[12px] text-mute">
          <span aria-hidden className={cx("h-2 w-2 rounded-full", cal.swatch)} />
          {cal.label}
        </p>
        <p className="mt-1 text-[15px] font-medium tracking-[-0.01em] text-ink">{ev.title}</p>
        <p className="mt-0.5 text-[13px] tabular-nums text-ink-2">
          {fmt.head.format(ev.date)} · {hhmm(ev.start)}–{hhmm(ev.end)}
        </p>
        <p className="mt-0.5 text-[13px] text-mute">{ev.where}</p>
      </div>
      {ev.note && <p className="rounded-lg bg-paper-2 px-3 py-2 text-[13px] leading-relaxed text-ink-2">{ev.note}</p>}
      <div>
        <p className="mb-1.5 text-[12px] font-medium text-mute">
          {ev.people.length} {ev.people.length === 1 ? "person" : "people"}
        </p>
        <ul className="flex max-h-[168px] flex-col gap-1.5 overflow-y-auto overscroll-contain">
          {ev.people.map((n, i) => (
            <li key={n} className="flex items-center gap-2.5">
              <Avatar name={n} size="xs" />
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{n}</span>
              <span className="text-[12px] text-mute">{i === 0 ? "Organizer" : i % 4 === 3 ? "Maybe" : "Going"}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            close();
            onDelete();
          }}
        >
          Delete event
        </Button>
        {ev.video && (
          <Button size="sm" variant="accent" onClick={close}>
            Join call
          </Button>
        )}
      </div>
    </div>
  );
}

function TimeGrid({ days, events, now, onDelete }: { days: Date[]; events: Ev[]; now: Date; onDelete: (id: string) => void }) {
  const hours = Array.from({ length: TO - FROM }, (_, i) => FROM + i);
  const cols = days.length === 1 ? "grid-cols-[56px_minmax(0,1fr)]" : "grid-cols-[56px_repeat(7,minmax(96px,1fr))]";
  const nowH = now.getHours() + now.getMinutes() / 60;
  return (
    <div className={cx("relative grid min-h-full", cols)}>
      {/* Day heads */}
      <div className="sticky left-0 top-0 z-30 bg-paper shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
        <span className="flex h-full items-end justify-end pb-2 pr-2 text-[10.5px] text-mute">GMT+7</span>
      </div>
      {days.map((d) => {
        const today = same(d, now);
        return (
          <div key={d.getTime()} className="sticky top-0 z-20 flex items-center gap-2 bg-paper px-3 py-2.5 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
            <span className={cx("text-[12px]", today ? "text-brand" : "text-mute")}>{fmt.wd.format(d)}</span>
            <span className={cx("grid h-7 min-w-7 place-items-center rounded-full px-1 text-[14px] font-medium tabular-nums", today ? "bg-brand text-on-brand" : "text-ink")}>{d.getDate()}</span>
            {today && <span className="sr-only">Today</span>}
          </div>
        );
      })}

      {/* Hour gutter */}
      <div className="sticky left-0 z-10 bg-paper">
        {hours.map((h) => (
          <div key={h} style={{ height: HOUR }} className="relative pr-2 text-right">
            <span className="absolute -top-2 right-2 text-[10.5px] tabular-nums text-mute">{h === FROM ? "" : hhmm(h)}</span>
          </div>
        ))}
      </div>

      {/* Day columns */}
      {days.map((d) => {
        const list = events.filter((e) => same(e.date, d));
        const lane = lanes(list);
        const today = same(d, now);
        return (
          <div
            key={d.getTime()}
            className="relative shadow-[inset_1px_0_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]"
            style={{
              height: hours.length * HOUR,
              backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${HOUR - 1}px, color-mix(in srgb, var(--color-ink) 7%, transparent) ${HOUR - 1}px ${HOUR}px)`,
            }}
          >
            {list.map((e) => {
              const { lane: l, of } = lane.get(e.id)!;
              const top = (Math.max(e.start, FROM) - FROM) * HOUR;
              const h = Math.max(22, (Math.min(e.end, TO) - Math.max(e.start, FROM)) * HOUR - 3);
              const short = h < 40;
              return (
                <Popover
                  key={e.id}
                  side="right"
                  align="start"
                  label={e.title}
                  className="w-[300px] p-4"
                  trigger={(props, open) => (
                    <button
                      {...props}
                      type="button"
                      aria-label={`${e.title}, ${fmt.head.format(e.date)}, ${hhmm(e.start)} to ${hhmm(e.end)}`}
                      style={{ top: top + 1, height: h, left: `calc(${(l / of) * 100}% + 3px)`, width: `calc(${100 / of}% - 6px)` }}
                      className={cx(
                        "absolute flex flex-col overflow-hidden rounded-md px-2 text-left outline-none transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(.16,1,.3,1)] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-1 focus-visible:ring-offset-paper active:scale-[0.98]",
                        short ? "justify-center py-0.5" : "py-1.5",
                        calOf(e.cal).block,
                        open && "z-10 ring-2 ring-brand/40",
                      )}
                    >
                      <span className="truncate text-[12px] font-medium leading-tight">
                        {e.title}
                        {short && <span className="font-normal opacity-80"> · {hhmm(e.start)}</span>}
                      </span>
                      {!short && (
                        <span className="truncate text-[11px] tabular-nums leading-tight opacity-80">
                          {hhmm(e.start)}–{hhmm(e.end)} · {e.where}
                        </span>
                      )}
                      {h > 72 && e.people.length > 1 && (
                        <span className="mt-auto flex -space-x-1.5 pb-0.5" aria-hidden>
                          {e.people.slice(0, 4).map((n) => (
                            <span key={n} className="rounded-full shadow-[0_0_0_1.5px_var(--color-paper)]">
                              <Avatar name={n} size="xs" />
                            </span>
                          ))}
                        </span>
                      )}
                    </button>
                  )}
                >
                  {({ close }) => <EventDetail ev={e} close={close} onDelete={() => onDelete(e.id)} />}
                </Popover>
              );
            })}
            {today && nowH >= FROM && nowH <= TO && (
              <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-brand" style={{ top: (nowH - FROM) * HOUR }}>
                <span className="absolute -left-1 -top-[3px] h-2 w-2 rounded-full bg-brand" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- New event dialog ---------- */

const TIMES = Array.from({ length: (TO - FROM) * 2 + 1 }, (_, i) => FROM + i / 2);

function NewEvent({ open, onOpenChange, date, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; date: Date; onCreate: (e: Ev) => void }) {
  const [title, setTitle] = useState("");
  const [day, setDay] = useState<Date | null>(date);
  const [start, setStart] = useState(10);
  const [end, setEnd] = useState(11);
  const [cal, setCal] = useState<Cal>("product");
  const [people, setPeople] = useState<string[]>([ME]);
  const [errors, setErrors] = useState<{ title?: string; end?: string }>({});
  const [was, setWas] = useState(open);
  const form = useRef<HTMLFormElement>(null);
  if (open !== was) {
    setWas(open);
    if (open) {
      setTitle("");
      setDay(date);
      setErrors({});
      setPeople([ME]);
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = { title: title.trim() ? undefined : "Give the event a title, like Pricing review.", end: end > start ? undefined : "End after it starts. Pick a later end time." };
    setErrors(next);
    const first = next.title ? "title" : next.end ? "end" : null;
    if (first) return (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
    onCreate({ id: `n${Date.now()}`, title: title.trim(), date: day ?? date, start, end, cal, where: "Video call", video: true, people });
    onOpenChange(false);
  };

  return (
    <Dialog contained open={open} onOpenChange={onOpenChange} title="New event" description="Everyone you invite gets an email with a video link." className="max-w-[440px]">
      <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Title" required error={errors.title}>
          <input
            data-autofocus
            name="title"
            type="text"
            autoComplete="off"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title && e.target.value.trim()) setErrors((x) => ({ ...x, title: undefined }));
            }}
            placeholder="Pricing review"
            className={fieldInputClass}
          />
        </Field>
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium tracking-[-0.01em] text-ink">Date</span>
          <DatePicker label="Date" name="date" weekStartsOn={1} value={day} onChange={setDay} className="w-full" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts">
            <select name="start" value={start} onChange={(e) => setStart(Number(e.target.value))} className={cx(fieldInputClass, "cursor-pointer tabular-nums")}>
              {TIMES.slice(0, -1).map((t) => (
                <option key={t} value={t}>
                  {hhmm(t)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Ends" error={errors.end}>
            <select
              name="end"
              value={end}
              onChange={(e) => {
                setEnd(Number(e.target.value));
                if (Number(e.target.value) > start) setErrors((x) => ({ ...x, end: undefined }));
              }}
              className={cx(fieldInputClass, "cursor-pointer tabular-nums")}
            >
              {TIMES.slice(1).map((t) => (
                <option key={t} value={t}>
                  {hhmm(t)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Calendar">
          <select name="calendar" value={cal} onChange={(e) => setCal(e.target.value as Cal)} className={cx(fieldInputClass, "cursor-pointer")}>
            {CALS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium tracking-[-0.01em] text-ink">
            Invite <span className="font-normal text-mute">· {people.length} selected</span>
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {PEOPLE.map((p) => {
              const on = people.includes(p.name);
              return (
                <button
                  key={p.name}
                  type="button"
                  aria-pressed={on}
                  disabled={p.name === ME}
                  onClick={() => setPeople((x) => (on ? x.filter((n) => n !== p.name) : [...x, p.name]))}
                  className={cx(
                    "flex h-8 items-center gap-1.5 rounded-full pl-1 pr-2.5 text-[12.5px] outline-none transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:cursor-default",
                    on ? "bg-[color-mix(in_srgb,var(--color-brand)_12%,var(--color-paper))] text-ink shadow-[inset_0_0_0_1px_var(--color-brand)]" : "bg-paper-2 text-ink-2 hover:text-ink",
                  )}
                >
                  <Avatar name={p.name} size="xs" />
                  {p.name.split(" ")[0]}
                  {on && <span className="sr-only">, invited</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit">Create event</Button>
        </div>
      </form>
    </Dialog>
  );
}

/* ---------- App ---------- */

const Chevron = ({ dir }: { dir: 1 | -1 }) => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={dir === 1 ? "m6 3.5 4.5 4.5L6 12.5" : "m10 3.5L5.5 8l4.5 4.5"} />
  </svg>
);

export default function App() {
  const [now] = useState(() => new Date());
  const [events, setEvents] = useState(() => seed(monday(now)));
  const [focus, setFocus] = useState(() => day0(now));
  const [view, setView] = useState("week");
  const [shown, setShown] = useState<Cal[]>(CALS.map((c) => c.id));
  const [newOpen, setNewOpen] = useState(false);

  const visible = useMemo(() => events.filter((e) => shown.includes(e.cal)), [events, shown]);
  const start = monday(focus);
  const days = view === "day" ? [focus] : Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const step = (dir: 1 | -1) => setFocus((f) => addDays(f, view === "day" ? dir : dir * 7));
  const title =
    view === "day" ? fmt.long.format(focus) : `${fmt.md.format(start)} – ${fmt.md.format(addDays(start, 6))}, ${addDays(start, 6).getFullYear()}`;
  const upNext = visible
    .filter((e) => e.date.getTime() + e.end * 3_600_000 > now.getTime() && e.people.includes(ME))
    .sort((a, b) => a.date.getTime() + a.start * 3_600_000 - (b.date.getTime() + b.start * 3_600_000))
    .slice(0, 3);
  const del = (id: string) => setEvents((x) => x.filter((e) => e.id !== id));

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-paper text-ink">
      {/* Side panel */}
      <aside aria-label="Calendars" className="flex w-[264px] shrink-0 flex-col gap-6 overflow-y-auto overscroll-contain bg-paper-2 px-4 py-4 shadow-[inset_-1px_0_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] max-lg:hidden">
        <p className="flex items-center gap-2 px-1 text-[15px] font-semibold tracking-[-0.02em]">
          <span aria-hidden className="grid h-6 w-6 place-items-center rounded-md bg-ink text-[11px] text-paper">
            A
          </span>
          Astabyte Calendar
        </p>
        <Button variant="solid" className="w-full" onClick={() => setNewOpen(true)}>
          New event
        </Button>
        <div className="flex flex-col gap-1.5">
          <span className="px-1 text-[12px] font-medium text-mute">Go to date</span>
          <DatePicker label="Go to date" size="sm" weekStartsOn={1} value={focus} onChange={(d) => d && setFocus(day0(d))} className="w-full" />
        </div>
        <section>
          <h2 className="mb-2 px-1 text-[12px] font-medium text-mute">My calendars</h2>
          <div className="flex flex-col gap-2.5 px-1">
            {CALS.map((c) => (
              <Checkbox
                key={c.id}
                name={`cal-${c.id}`}
                className="[&>span]:flex-1"
                checked={shown.includes(c.id)}
                onCheckedChange={(on) => setShown((x) => (on ? [...x, c.id] : x.filter((y) => y !== c.id)))}
                label={
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={cx("h-2.5 w-2.5 rounded-[3px]", c.swatch)} />
                    {c.label}
                    <span aria-hidden className="ml-auto text-[12px] tabular-nums text-mute">{events.filter((e) => e.cal === c.id && same(monday(e.date), start)).length}</span>
                  </span>
                }
              />
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-2 px-1 text-[12px] font-medium text-mute">Up next for you</h2>
          {upNext.length ? (
            <ul className="flex flex-col gap-2">
              {upNext.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setFocus(day0(e.date));
                      setView("day");
                    }}
                    className="flex w-full flex-col gap-2 rounded-[10px] bg-paper p-3 text-left shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] outline-none transition-[box-shadow,transform] duration-150 hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_18%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.99]"
                  >
                    <span>
                      <span className="block truncate text-[13px] font-medium text-ink">{e.title}</span>
                      <span className="block text-[12px] tabular-nums text-mute">
                        {same(e.date, now) ? "Today" : fmt.head.format(e.date)} · {hhmm(e.start)}
                      </span>
                    </span>
                    <AvatarGroup people={e.people.map((name) => ({ name }))} max={4} size="xs" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-[10px] bg-paper px-3 py-4 text-[13px] text-mute">Nothing else this week.</p>
          )}
        </section>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:px-5">
          <h1 className="mr-auto min-w-0 truncate text-[17px] font-medium tracking-[-0.02em]" aria-live="polite">
            {view === "month" ? "Month" : title}
          </h1>
          {view !== "month" && (
            <div className="flex items-center gap-1">
              <Button size="sm" variant="outline" onClick={() => setFocus(day0(now))}>
                Today
              </Button>
              <Button size="sm" variant="ghost" iconOnly aria-label={view === "day" ? "Previous day" : "Previous week"} onClick={() => step(-1)}>
                <Chevron dir={-1} />
              </Button>
              <Button size="sm" variant="ghost" iconOnly aria-label={view === "day" ? "Next day" : "Next week"} onClick={() => step(1)}>
                <Chevron dir={1} />
              </Button>
            </div>
          )}
          <SegmentedControl
            size="sm"
            label="View"
            value={view}
            onChange={setView}
            segments={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
            ]}
          />
          <Button size="sm" variant="solid" className="lg:hidden" onClick={() => setNewOpen(true)}>
            New event
          </Button>
        </header>

        <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
          {view === "month" ? (
            <div className="p-4 sm:p-6">
              <EventCalendar
                events={visible.map((e) => ({ id: e.id, title: e.title, date: e.date, time: hhmm(e.start), accent: e.cal === "product", note: e.where }))}
                selected={focus}
                onSelect={(d) => setFocus(day0(d))}
                today={day0(now)}
                onEventClick={(e) => {
                  setFocus(day0(e.date));
                  setView("day");
                }}
              />
            </div>
          ) : (
            <TimeGrid days={days} events={visible} now={now} onDelete={del} />
          )}
        </div>
      </div>

      <NewEvent
        open={newOpen}
        onOpenChange={setNewOpen}
        date={focus}
        onCreate={(e) => {
          setEvents((x) => [...x, e]);
          setShown((x) => (x.includes(e.cal) ? x : [...x, e.cal]));
          setFocus(day0(e.date));
        }}
      />
    </div>
  );
}
