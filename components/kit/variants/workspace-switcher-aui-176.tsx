"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui176-in { from { opacity: 0; transform: translateY(-4px) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui176 * { animation: none !important; transition: none !important } }
`;

export interface SwitcherProject {
  id: string;
  name: string;
  /** A short line, e.g. "Production · 2 min ago". */
  detail?: string;
}

export interface SwitcherTeam {
  id: string;
  name: string;
  /** Plan word, e.g. "Pro". */
  plan?: string;
  projects: SwitcherProject[];
}

export interface ProjectSwitcherProps {
  teams?: SwitcherTeam[];
  /** Current team and project. */
  value?: { team: string; project: string };
  defaultValue?: { team: string; project: string };
  onChange?: (value: { team: string; project: string }) => void;
  onCreateProject?: (teamId: string) => void;
  className?: string;
}

const TEAMS: SwitcherTeam[] = [
  {
    id: "astabyte",
    name: "Astabyte",
    plan: "Pro",
    projects: [
      { id: "web", name: "astabyte-web", detail: "Production · 4 min ago" },
      { id: "api", name: "astabyte-api", detail: "Production · 1 h ago" },
      { id: "canvas", name: "design-canvas", detail: "Preview · yesterday" },
    ],
  },
  {
    id: "rani",
    name: "Studio Rani",
    plan: "Free",
    projects: [
      { id: "folio", name: "portfolio", detail: "Production · 3 days ago" },
      { id: "shop", name: "print-shop", detail: "Preview · 6 days ago" },
    ],
  },
  { id: "kopi", name: "Kopi Senja", plan: "Team", projects: [{ id: "order", name: "order-app", detail: "Production · 20 min ago" }] },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
const Mark = ({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) => (
  <span aria-hidden className={cx("grid shrink-0 place-items-center rounded-[6px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_color-mix(in_srgb,var(--color-ink)_18%,transparent)]", size === "sm" ? "size-5 text-[9.5px]" : "size-6 text-[10.5px]")}>
    {initials(name)}
  </span>
);
const Check = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m4 12 5.5 5.5L20 7" />
  </svg>
);

/**
 * aui-176 · A breadcrumb switcher for team / project apps. Signature: the header reads "Team / Project", and each
 * half opens its own two-pane menu where hovering or arrowing through teams previews their projects on the right.
 * A search filters both panes at once.
 */
export function ProjectSwitcher({ teams = TEAMS, value, defaultValue, onChange, onCreateProject, className }: ProjectSwitcherProps) {
  const id = useId();
  const first = { team: teams[0]?.id ?? "", project: teams[0]?.projects[0]?.id ?? "" };
  const [inner, setInner] = useState(defaultValue ?? first);
  const cur = value ?? inner;
  const [open, setOpen] = useState<null | "team" | "project">(null);
  const [peek, setPeek] = useState(cur.team);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const team = teams.find((t) => t.id === cur.team) ?? teams[0];
  const project = team?.projects.find((p) => p.id === cur.project) ?? team?.projects[0];
  const needle = q.trim().toLowerCase();
  const teamList = teams.filter((t) => !needle || t.name.toLowerCase().includes(needle) || t.projects.some((p) => p.name.includes(needle)));
  const peekTeam = teamList.find((t) => t.id === peek) ?? teamList[0];
  const projList = (peekTeam?.projects ?? []).filter((p) => !needle || p.name.includes(needle) || peekTeam.name.toLowerCase().includes(needle));

  const openMenu = (which: "team" | "project") => {
    setQ("");
    setPeek(cur.team);
    setActive(which === "team" ? Math.max(0, teams.findIndex((t) => t.id === cur.team)) : Math.max(0, team.projects.findIndex((p) => p.id === cur.project)));
    setOpen(which);
  };
  const close = (refocus = true) => {
    const which = open;
    setOpen(null);
    if (refocus && which) root.current?.querySelector<HTMLElement>(`[data-part="${which}"]`)?.focus();
  };
  const choose = (teamId: string, projectId: string) => {
    const next = { team: teamId, project: projectId };
    if (value === undefined) setInner(next);
    onChange?.(next);
    close();
  };

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  // Arrow keys walk teams in the team menu, projects in the project menu. ← → hop between panes.
  const pane = open === "team" ? "team" : "project";
  const items = pane === "team" ? teamList : projList;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!items.length) return;
      const n = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      setActive(n);
      if (pane === "team") setPeek(teamList[n].id);
    } else if (e.key === "ArrowRight" && open === "team" && peekTeam) {
      e.preventDefault();
      setOpen("project");
      setActive(0);
    } else if (e.key === "ArrowLeft" && open === "project") {
      e.preventDefault();
      setOpen("team");
      setActive(Math.max(0, teamList.findIndex((t) => t.id === peekTeam?.id)));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (pane === "team") {
        const t = teamList[active];
        if (t) pickTeam(t);
      } else {
        const p = projList[active];
        if (p && peekTeam) choose(peekTeam.id, p.id);
      }
    }
  };

  const pickTeam = (t: SwitcherTeam) => {
    if (open === "team" && t.projects[0]) {
      choose(t.id, t.id === cur.team ? cur.project : t.projects[0].id);
      return;
    }
    setPeek(t.id);
    setOpen("project");
    setActive(0);
    search.current?.focus();
  };
  const crumb = "inline-flex h-8 min-w-0 items-center gap-2 rounded-[8px] px-2 text-[13.5px] font-medium tracking-[-0.01em] text-ink transition-[background-color,box-shadow] duration-150 hover:bg-paper-2 aria-expanded:bg-paper aria-expanded:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";
  const row = (on: boolean) => cx("flex min-h-10 w-full items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left text-[13px] transition-[background-color] duration-100", on ? "bg-paper-2 text-ink" : "text-ink-2 hover:bg-paper-2/70");

  return (
    <div ref={root} className={cx("aui176 relative inline-flex min-w-0 items-center gap-0.5", className)}>
      <style href="asta-aui176" precedence="asta">
        {CSS}
      </style>
      <button type="button" data-part="team" aria-haspopup="dialog" aria-expanded={open === "team"} onClick={() => (open === "team" ? close() : openMenu("team"))} className={cx(crumb, FOCUS)}>
        <Mark name={team?.name ?? ""} />
        <span className="truncate max-sm:max-w-[90px]">{team?.name}</span>
        {team?.plan && <span className="rounded-[6px] bg-paper-2 px-1.5 py-px text-[11px] font-medium tracking-normal text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] max-sm:hidden">{team.plan}</span>}
      </button>
      <span aria-hidden className="select-none text-[16px] text-[color-mix(in_srgb,var(--color-ink)_22%,transparent)]">
        /
      </span>
      <button type="button" data-part="project" aria-haspopup="dialog" aria-expanded={open === "project"} onClick={() => (open === "project" ? close() : openMenu("project"))} className={cx(crumb, FOCUS)}>
        <span className="truncate max-sm:max-w-[110px]">{project?.name}</span>
        <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m7 9 5-5 5 5" />
          <path d="m7 15 5 5 5-5" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={open === "team" ? "Switch team" : "Switch project"}
          onKeyDown={onKey}
          onBlur={(e) => {
            if (e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) close(false);
          }}
          className="absolute left-0 top-full z-50 mt-2 w-[min(480px,calc(100vw-32px))] origin-top-left overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]"
          style={{ animation: `aui176-in .2s ${EASE} both` }}
        >
          <div className="flex items-center gap-1 border-b border-line px-3">
            <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="10.75" cy="10.75" r="6.75" />
              <path d="m15.75 15.75 4.75 4.75" />
            </svg>
            <label htmlFor={`${id}-q`} className="sr-only">
              Find a team or project
            </label>
            <input
              id={`${id}-q`}
              ref={search}
              type="search"
              name="switcher-search"
              autoComplete="off"
              spellCheck={false}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              placeholder="Find a team or project…"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={`${id}-list`}
              aria-activedescendant={items.length ? `${id}-${pane === "team" ? "t" : "p"}-${Math.min(active, items.length - 1)}` : undefined}
              className="h-11 w-full bg-transparent px-2 text-[16px] text-ink outline-none placeholder:text-mute sm:text-[13.5px]"
            />
          </div>
          <div id={`${id}-list`} className="grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] max-sm:grid-cols-1">
            <div className={cx("border-r border-line bg-[color-mix(in_srgb,var(--color-paper-2)_45%,var(--color-paper))] p-1.5 max-sm:border-r-0 max-sm:border-b", open === "project" && "max-sm:hidden")}>
              <p className="px-2 pb-1.5 pt-1.5 text-[11.5px] text-mute">Teams</p>
              <ul role="listbox" aria-label="Teams" className="max-h-[260px] overflow-y-auto overscroll-contain">
                {teamList.map((t, i) => {
                  const on = pane === "team" && i === active;
                  return (
                    <li
                      key={t.id}
                      id={`${id}-t-${i}`}
                      role="option"
                      aria-selected={on}
                      onPointerEnter={() => setPeek(t.id)}
                      onClick={() => pickTeam(t)}
                      className={cx("cursor-pointer", row(on || (pane !== "team" && t.id === peekTeam?.id)))}
                    >
                      <Mark name={t.name} size="md" />
                      <span className="min-w-0 flex-1 truncate">{t.name}</span>
                      {t.id === cur.team ? (
                        <>
                          <Check />
                          <span className="sr-only">(current)</span>
                        </>
                      ) : (
                        <span className="rounded-[5px] bg-paper px-1.5 text-[11px] leading-[18px] tabular-nums text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">{t.projects.length}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="p-1.5">
              <p className="truncate px-2 pb-1.5 pt-1.5 text-[11.5px] text-mute">{peekTeam ? `Projects in ${peekTeam.name}` : "Projects"}</p>
              {projList.length ? (
                <ul role="listbox" aria-label="Projects" className="max-h-[260px] overflow-y-auto overscroll-contain">
                  {projList.map((p, i) => {
                    const isCur = peekTeam?.id === cur.team && p.id === cur.project;
                    return (
                      <li
                        key={p.id}
                        id={`${id}-p-${i}`}
                        role="option"
                        aria-selected={pane === "project" && i === active}
                        onClick={() => peekTeam && choose(peekTeam.id, p.id)}
                        className={cx("cursor-pointer", row(pane === "project" && i === active))}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-ink">{p.name}</span>
                          {p.detail && <span className="block truncate text-[11.5px] text-mute">{p.detail}</span>}
                        </span>
                        {isCur && (
                          <>
                            <Check />
                            <span className="sr-only">(current)</span>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-2 py-6 text-center text-[12.5px] text-mute">{needle ? `No project matches “${q.trim()}”.` : "No projects yet."}</p>
              )}
              {onCreateProject && peekTeam && (
                <button type="button" onClick={() => onCreateProject(peekTeam.id)} className={cx("mt-1 flex h-10 w-full items-center gap-2 rounded-[8px] px-2 text-left text-[13px] font-medium text-mute transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink", FOCUS)}>
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M12 4v16" />
                    <path d="M4 12h16" />
                  </svg>
                  New project
                </button>
              )}
            </div>
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line bg-[color-mix(in_srgb,var(--color-paper-2)_50%,var(--color-paper))] px-3 py-2 text-[11.5px] text-mute">
            {[
              ["↑↓", "move"],
              ["←→", "panes"],
              ["↵", "open"],
              ["Esc", "close"],
            ].map(([k, w]) => (
              <span key={w} className="inline-flex items-center gap-1">
                <kbd className="rounded-[4px] bg-paper px-1 font-sans leading-[16px] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">{k}</kbd>
                {w}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}

export default ProjectSwitcher;
