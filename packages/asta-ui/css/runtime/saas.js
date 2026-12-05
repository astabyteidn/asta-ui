/* SaaS organisms: usage overview, audit log, roles and permissions, security settings, webhooks, feature flags,
 * integrations, status page, what's new, cancel flow.
 * Event delegation on document, so markup swapped in by htmx works without re-init. Each block below documents its
 * data-* hooks and the "asta:*" events it fires; see css/examples/<slug>.html for the wiring.
 */
(() => {
  if (window.astaSaas) return;
  window.astaSaas = true;
  const el = (e) => (e.target instanceof Element ? e.target : null);
  const near = (e, sel) => el(e)?.closest(sel) ?? null;
  const fire = (node, name, detail) => node.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

  /* ---------- usage-overview ---------- */
/* ---------- Usage overview ----------
 *   [data-asta-usage] (data-start="YYYY-MM-DD", data-days, data-elapsed for the period shown)
 *   [data-asta-usage-period="this|last|prev|next"] sets aria-pressed on the two segment buttons and fires
 *   "asta:usage-period" with detail.period. Put hx-get on those buttons to swap in the other period.
 *   [data-asta-usage-select] picks a meter: aria-pressed, data-selected on its row, and the chart redraws from the
 *   row's data-daily, data-included, data-label, data-unit, data-compact and data-level (a level such as seats).
 *   [data-asta-usage-plot] shows a tip on hover and reads days with ←/→, Home, End. Esc hides the tip.
 *   [data-asta-usage-alert] opens the row's alert form, checked on blur and submit (a whole number 1–200). Without
 *   hx-post or action it saves after a moment; either way it fires "asta:usage-alert" with detail.id and
 *   detail.threshold (null for [data-asta-usage-alert-remove]). Esc closes the form.
 */
{
  const uNear = (e, sel) => (e.target instanceof Element ? e.target.closest(sel) : null);
  const uFire = (node, name, detail) => node.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
  const uFocus = (node) => node && requestAnimationFrame(() => node.focus());
  // Formatters are built once.
  const NUM = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
  const COMPACT = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
  const DAYF = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const W = 20;
  const H = 160;

  const say = (root, text) => {
    const s = root.querySelector("[data-asta-usage-status]");
    if (s) s.textContent = text;
  };
  const niceMax = (v) => {
    if (v <= 0) return 1;
    const p = 10 ** Math.floor(Math.log10(v));
    return ([1, 2, 2.5, 5, 10].find((s) => s * p >= v) ?? 10) * p;
  };

  // Everything the chart needs, read from the row and the root.
  function model(root, li) {
    const d = li.dataset;
    const n = Number(root.dataset.days) || 30;
    const level = d.level !== undefined;
    const included = Number(d.included) || 0;
    const start = Date.parse(root.dataset.start || "") || Date.now();
    return {
      n,
      level,
      label: d.label || "Usage",
      unit: d.unit || "",
      compact: d.compact !== undefined,
      elapsed: Math.min(n, Number(root.dataset.elapsed) || n),
      daily: (d.daily || "").split(",").filter(Boolean).map(Number),
      perDay: level ? included : included / n,
      day: (i) => DAYF.format(new Date(start + i * 86_400_000)),
    };
  }
  const amount = (m, v) => `${(m.compact ? COMPACT : NUM).format(v)}${m.unit ? ` ${m.unit}` : ""}`;
  const short = (m, v) => (m.compact || v >= 10_000 ? COMPACT : NUM).format(v);
  function describe(m, i) {
    const v = m.daily[i];
    if (i >= m.elapsed || v === undefined) return `${m.day(i)}: no data yet`;
    return `${m.day(i)}: ${amount(m, v)}, ${m.perDay > 0 ? Math.round((v / m.perDay) * 100) : 0}% of the daily ${m.level ? "limit" : "pace"}`;
  }

  function draw(root, li) {
    const chart = root.querySelector("[data-asta-usage-chart]");
    const plot = chart?.querySelector("[data-asta-usage-plot]");
    if (!plot) return;
    const m = model(root, li);
    const top = niceMax(Math.max(m.perDay, ...m.daily) * 1.1);
    const y = (v) => H - (v / top) * H;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${m.n * W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const add = (tag, attrs) => {
      const node = document.createElementNS(ns, tag);
      for (const k in attrs) node.setAttribute(k, attrs[k]);
      svg.append(node);
      return node;
    };
    for (const t of [0, 0.5, 1]) add("line", { x1: 0, x2: m.n * W, y1: H * t, y2: H * t, "vector-effect": "non-scaling-stroke" });
    for (let i = 0; i < m.n; i++) {
      const v = m.daily[i];
      const future = i >= m.elapsed || v === undefined;
      const h = future ? 2 : Math.max(2, H - y(v));
      const r = add("rect", { x: i * W + 3, width: W - 6, y: H - h, height: h, rx: 2, "data-day": i });
      if (future) r.setAttribute("data-future", "");
      else {
        if (v > m.perDay) r.setAttribute("data-over", "");
        r.style.animationDelay = `${Math.min(i * 14, 400)}ms`;
      }
    }
    add("line", { x1: 0, x2: m.n * W, y1: y(m.perDay), y2: y(m.perDay), "stroke-width": 1.5, "stroke-dasharray": "5 4", "vector-effect": "non-scaling-stroke", "data-pace": "" });
    for (let i = 0; i < m.n; i++) add("rect", { x: i * W, width: W, height: H, fill: "transparent", "data-hit": i });
    plot.querySelector("svg")?.replaceWith(svg);

    const ys = chart.querySelectorAll(".asta-usage-overview-yaxis > span");
    [top, top / 2, 0].forEach((v, i) => ys[i] && (ys[i].textContent = short(m, v)));
    const pace = plot.querySelector(".asta-usage-overview-pace");
    if (pace) {
      pace.style.top = `${(y(m.perDay) / H) * 100}%`;
      pace.textContent = `${m.level ? "Included" : "Daily pace"} ${short(m, m.perDay)}`;
    }
    const x = plot.querySelector(".asta-usage-overview-xaxis");
    if (x) {
      x.textContent = "";
      const n = m.n;
      for (const d of [0, 7, 14, 21, n - 1].filter((d, i, a) => d < n && a.indexOf(d) === i && (d === n - 1 || n - 1 - d > 3))) {
        const s = document.createElement("span");
        s.style.left = `${((d + 0.5) / n) * 100}%`;
        s.textContent = m.day(d);
        x.append(s);
      }
    }
    const head = chart.querySelector(".asta-usage-overview-chart-head");
    if (head) {
      head.querySelector("h4").textContent = `${m.label} per day`;
      head.querySelector("p").textContent = m.level ? "Included limit" : "Daily pace that stays within the plan";
    }
    const used = li.dataset.used ? Number(li.dataset.used) : m.daily.reduce((a, b) => a + b, 0);
    plot.setAttribute("aria-label", `${m.label} per day. ${amount(m, used)} of ${amount(m, Number(li.dataset.included) || 0)}. Arrow keys move between days.`);
    plot._m = m;
    tip(plot, null);
  }

  // Server-rendered charts read their model on first use.
  function ensure(plot) {
    const root = plot.closest("[data-asta-usage]");
    const li = root?.querySelector(".asta-usage-overview-meter[data-selected]");
    if (!plot._m && li) plot._m = model(root, li);
    return plot._m;
  }

  function tip(plot, i) {
    if (i !== null) ensure(plot);
    const box = plot.querySelector(".asta-usage-overview-tip");
    plot.querySelectorAll("rect[data-on]").forEach((r) => r.removeAttribute("data-on"));
    plot._i = i;
    if (i === null || !plot._m) {
      plot.removeAttribute("data-active");
      if (box) box.hidden = true;
      return;
    }
    const m = plot._m;
    plot.setAttribute("data-active", "");
    plot.querySelector(`rect[data-day="${i}"]`)?.setAttribute("data-on", "");
    if (!box) return;
    box.hidden = false;
    box.textContent = describe(m, i);
    box.style.left = `${((i + 0.5) / m.n) * 100}%`;
    box.style.transform = `translateX(${i < 3 ? -12 : i > m.n - 4 ? -88 : -50}%)`;
  }

  function openAlert(li) {
    const form = li.querySelector("[data-asta-usage-alert-form]");
    const btn = li.querySelector("[data-asta-usage-alert]");
    if (!form) return;
    form.hidden = false;
    btn?.setAttribute("aria-expanded", "true");
    const input = form.querySelector("input[name=threshold]");
    if (input) input.value = btn?.dataset.value || "80";
    showMsg(form, null);
    form.querySelector(".asta-usage-overview-alert-error")?.setAttribute("hidden", "");
    form.querySelector("[data-asta-usage-alert-remove]")?.toggleAttribute("hidden", !btn?.dataset.value);
    uFocus(input);
  }
  function closeAlert(li, focus = true) {
    const form = li.querySelector("[data-asta-usage-alert-form]");
    const btn = li.querySelector("[data-asta-usage-alert]");
    if (form) form.hidden = true;
    btn?.setAttribute("aria-expanded", "false");
    if (focus) uFocus(btn);
  }
  function showMsg(form, error) {
    const input = form.querySelector("input[name=threshold]");
    const msg = form.querySelector(".asta-usage-overview-msg");
    if (error) input?.setAttribute("aria-invalid", "true");
    else input?.removeAttribute("aria-invalid");
    if (!msg) return;
    msg.toggleAttribute("data-error", !!error);
    const text = msg.querySelector("span:last-child") ?? msg;
    text.textContent = error || msg.dataset.hint || "";
  }
  function check(form) {
    const v = form.querySelector("input[name=threshold]")?.value ?? "";
    const n = Number(v);
    const error = v.trim() === "" || !Number.isInteger(n) || n < 1 || n > 200 ? "Enter a whole number from 1 to 200." : null;
    showMsg(form, error);
    return !error;
  }
  function setAlert(root, li, value) {
    const btn = li.querySelector("[data-asta-usage-alert]");
    const label = li.dataset.label || "this meter";
    if (btn) {
      btn.toggleAttribute("data-set", value !== null);
      if (value === null) delete btn.dataset.value;
      else btn.dataset.value = String(value);
      const text = btn.querySelector("span:last-child");
      if (text) text.textContent = value === null ? "Set alert" : `At ${value}%`;
      btn.setAttribute("aria-label", value === null ? `Set alert for ${label}` : `Alert for ${label} at ${value}%. Change alert`);
    }
    closeAlert(li);
    say(root, value === null ? `Alert for ${label} removed.` : `Alert saved. We'll email you when ${label} reaches ${value}%.`);
    uFire(li, "asta:usage-alert", { id: li.dataset.id, threshold: value });
  }
  // Demo save: a short wait so the busy state shows, then the button takes the new value.
  function demoSave(root, li, value) {
    const submit = li.querySelector(".asta-usage-overview-alert button[type=submit]");
    const label = submit?.textContent;
    if (submit) {
      submit.disabled = true;
      submit.setAttribute("aria-busy", "true");
      submit.textContent = "Saving…";
    }
    setTimeout(() => {
      if (submit) {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
        submit.textContent = label;
      }
      setAlert(root, li, value);
    }, 600);
  }

  document.addEventListener("click", (e) => {
    const root = uNear(e, "[data-asta-usage]");
    if (!root) return;
    const li = uNear(e, ".asta-usage-overview-meter");
    const period = uNear(e, "[data-asta-usage-period]");
    if (period) {
      const v = period.getAttribute("data-asta-usage-period");
      if (v === "this" || v === "last") root.querySelectorAll(".asta-usage-overview-segment > button").forEach((b) => b.setAttribute("aria-pressed", String(b === period)));
      uFire(root, "asta:usage-period", { period: v });
    } else if (li && uNear(e, "[data-asta-usage-select]")) {
      root.querySelectorAll(".asta-usage-overview-meter").forEach((row) => {
        row.toggleAttribute("data-selected", row === li);
        row.querySelector("[data-asta-usage-select]")?.setAttribute("aria-pressed", String(row === li));
      });
      draw(root, li);
      say(root, `Showing ${li.dataset.label || "usage"} per day.`);
      uFire(li, "asta:usage-meter", { id: li.dataset.id });
    } else if (li && uNear(e, "[data-asta-usage-alert]")) {
      if (li.querySelector("[data-asta-usage-alert-form]")?.hidden === false) closeAlert(li);
      else openAlert(li);
    } else if (li && uNear(e, "[data-asta-usage-alert-remove]")) demoSave(root, li, null);
  });

  // Capture phase, so an invalid form never reaches htmx or the browser.
  document.addEventListener(
    "submit",
    (e) => {
      const form = e.target instanceof HTMLFormElement && e.target.matches("[data-asta-usage-alert-form]") ? e.target : null;
      const li = form?.closest(".asta-usage-overview-meter");
      const root = form?.closest("[data-asta-usage]");
      if (!li || !root) return;
      if (!check(form)) {
        e.preventDefault();
        e.stopPropagation();
        uFocus(form.querySelector("input[name=threshold]"));
        return;
      }
      const remote = form.hasAttribute("action") || [...form.attributes].some((a) => /^(hx|data-hx)-(post|put)$/.test(a.name));
      if (!remote) {
        e.preventDefault();
        demoSave(root, li, Number(form.querySelector("input[name=threshold]").value));
      }
    },
    true,
  );

  document.addEventListener("focusout", (e) => {
    const form = uNear(e, "[data-asta-usage-alert-form]");
    if (form && e.target.matches("input[name=threshold]")) check(form);
    const plot = uNear(e, "[data-asta-usage-plot]");
    if (plot && e.target === plot) tip(plot, null);
  });

  document.addEventListener("pointerover", (e) => {
    const hit = uNear(e, "[data-asta-usage-plot] rect[data-hit]");
    if (hit) tip(hit.closest("[data-asta-usage-plot]"), Number(hit.getAttribute("data-hit")));
  });
  document.addEventListener("pointerout", (e) => {
    const plot = uNear(e, "[data-asta-usage-plot]");
    if (plot && !(e.relatedTarget instanceof Node && plot.contains(e.relatedTarget))) tip(plot, null);
  });

  document.addEventListener("keydown", (e) => {
    const root = uNear(e, "[data-asta-usage]");
    if (!root) return;
    const form = uNear(e, "[data-asta-usage-alert-form]");
    if (form && e.key === "Escape") {
      e.preventDefault();
      closeAlert(form.closest(".asta-usage-overview-meter"));
      return;
    }
    const plot = e.target instanceof Element && e.target.matches("[data-asta-usage-plot]") ? e.target : null;
    if (!plot) return;
    const m = ensure(plot);
    if (!m) return;
    const last = Math.max(0, m.elapsed - 1);
    const cur = plot._i ?? null;
    const k = e.key;
    const next = k === "ArrowLeft" ? (cur ?? last + 1) - 1 : k === "ArrowRight" ? (cur ?? -1) + 1 : k === "Home" ? 0 : k === "End" ? last : k === "Escape" ? -1 : null;
    if (next === null) return;
    e.preventDefault();
    if (next < 0) return tip(plot, null);
    const i = Math.min(last, next);
    tip(plot, i);
    say(root, describe(m, i));
  });
}

  /* ---------- audit-log ---------- */
  /* ---------- Audit log ----------
   * [data-asta-audit] (data-range-default): rows are li.asta-audit-log-row with data-id, data-type, data-actor and
   * data-at (ISO time). [data-asta-audit-search] (Escape clears), [data-asta-audit-actor], the .asta-audit-log-range
   * buttons (data-range="24h|7d|30d") and the .asta-audit-log-chip toggles (data-type) filter rows in place: day
   * counts, the total, [data-asta-audit-clear] and .asta-audit-log-empty follow, and "asta:audit-filter" fires with
   * detail { query, actor, types, range } (answer it with hx-get if the server filters).
   * .asta-audit-log-summary opens its detail (one at a time). Escape inside closes it, arrows/Home/End move between rows.
   * [data-asta-audit-export] fires cancelable "asta:audit-export" with detail.rows; unless cancelled it downloads a CSV
   * of the shown rows. [data-asta-audit-more]: with hx-get, htmx adds the next page's day sections (hx-target="previous
   * .asta-audit-log-empty" hx-swap="beforebegin") and asta.js re-filters after the swap. Without it, the next template[data-asta-audit-page] is added after a short wait; when none are left the
   * button gives way to the end note. Fires "asta:audit-more".
   * data-now (ISO) on the root anchors the ranges. Without it, ranges count from the viewer's clock and
   * time[data-ago] labels are refreshed from datetime once a minute while the log is on screen. */
  {
    const auEl = (e) => (e.target instanceof Element ? e.target : null);
    const auNear = (e, sel) => auEl(e)?.closest(sel) ?? null;
    const auFire = (node, name, detail, cancelable = false) => node.dispatchEvent(new CustomEvent(name, { bubbles: true, cancelable, detail }));
    const auFocus = (node) => node && requestAnimationFrame(() => node.focus());
    const auRoot = (e) => auNear(e, "[data-asta-audit]");
    const AU_DAY = 86_400_000;
    const AU_RANGE = { "24h": AU_DAY, "7d": 7 * AU_DAY, "30d": 30 * AU_DAY };
    // data-now (ISO) anchors the ranges to the time the server rendered the page.
    const auNow = (root) => Date.parse(root.dataset.now ?? "") || Date.now();
    const auCount = (n) => `${n} ${n === 1 ? "event" : "events"}`;
    const auSay = (root, text) => {
      const s = root.querySelector("[data-asta-audit-status]");
      if (s) s.textContent = text;
    };

    function auFilters(root) {
      return {
        query: (root.querySelector("[data-asta-audit-search]")?.value ?? "").trim().toLowerCase(),
        actor: root.querySelector("[data-asta-audit-actor]")?.value || null,
        types: [...root.querySelectorAll(".asta-audit-log-chip[aria-pressed=true]")].map((c) => c.dataset.type),
        range: root.querySelector(".asta-audit-log-range [aria-pressed=true]")?.dataset.range ?? "30d",
      };
    }

    function auApply(root, announce) {
      const f = auFilters(root);
      const since = auNow(root) - (AU_RANGE[f.range] ?? Infinity);
      let total = 0;
      for (const day of root.querySelectorAll(".asta-audit-log-day")) {
        let n = 0;
        for (const row of day.querySelectorAll(".asta-audit-log-row")) {
          const at = Date.parse(row.dataset.at ?? "");
          const ok =
            (!Number.isFinite(at) || at >= since) &&
            (!f.actor || row.dataset.actor === f.actor) &&
            (!f.types.length || f.types.includes(row.dataset.type)) &&
            (!f.query || row.textContent.toLowerCase().includes(f.query));
          row.hidden = !ok;
          if (ok) n++;
        }
        day.hidden = n === 0;
        const c = day.querySelector(".asta-audit-log-day-head > span");
        if (c) c.textContent = auCount(n);
        total += n;
      }
      const active = !!f.query || !!f.actor || f.types.length > 0 || f.range !== (root.dataset.rangeDefault ?? "30d");
      const count = root.querySelector("[data-asta-audit-count]");
      if (count) count.textContent = auCount(total);
      root.querySelector(".asta-audit-log-tail [data-asta-audit-clear]")?.toggleAttribute("hidden", !active);
      const empty = root.querySelector(".asta-audit-log-empty");
      if (empty) empty.hidden = total > 0;
      const exp = root.querySelector("[data-asta-audit-export]");
      if (exp) exp.disabled = total === 0;
      if (announce) {
        clearTimeout(root._auSay);
        root._auSay = setTimeout(() => auSay(root, `${auCount(total)} match`), 600);
        auFire(root, "asta:audit-filter", { ...f });
      }
      return total;
    }

    function auToggle(root, summary, focusBack) {
      const open = summary.getAttribute("aria-expanded") !== "true";
      for (const s of root.querySelectorAll(".asta-audit-log-summary[aria-expanded=true]")) {
        s.setAttribute("aria-expanded", "false");
        document.getElementById(s.getAttribute("aria-controls"))?.setAttribute("hidden", "");
      }
      summary.setAttribute("aria-expanded", String(open));
      const panel = document.getElementById(summary.getAttribute("aria-controls"));
      if (panel) panel.hidden = !open;
      if (focusBack) auFocus(summary);
    }

    function auClear(root) {
      const search = root.querySelector("[data-asta-audit-search]");
      if (search) search.value = "";
      const actor = root.querySelector("[data-asta-audit-actor]");
      if (actor) actor.value = "";
      root.querySelectorAll(".asta-audit-log-chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
      const def = root.dataset.rangeDefault ?? "30d";
      root.querySelectorAll(".asta-audit-log-range [data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.range === def)));
      auApply(root, true);
      auFocus(search);
    }

    function auCsv(rows) {
      const q = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      const line = (r) => [r.id, r.at, r.actor, r.type, r.text].map((v) => q(String(v ?? ""))).join(",");
      return ["id,time,actor,type,event", ...rows.map(line)].join("\n");
    }

    function auExport(root, btn) {
      const rows = [...root.querySelectorAll(".asta-audit-log-row:not([hidden])")].map((r) => ({
        id: r.dataset.id,
        at: r.dataset.at,
        actor: r.dataset.actor,
        type: r.dataset.type,
        text: r.querySelector(".asta-audit-log-text")?.textContent.trim().replace(/\s+/g, " "),
      }));
      if (!auFire(root, "asta:audit-export", { rows }, true)) return;
      const url = URL.createObjectURL(new Blob([auCsv(rows)], { type: "text/csv;charset=utf-8" }));
      Object.assign(document.createElement("a"), { href: url, download: `audit-log-${new Date().toISOString().slice(0, 10)}.csv` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      auSay(root, `Exported ${auCount(rows.length)} as CSV.`);
      const label = btn.querySelector("[data-label]");
      if (label) {
        label.textContent = "Exported";
        clearTimeout(btn._auT);
        btn._auT = setTimeout(() => (label.textContent = "Export CSV"), 2000);
      }
    }

    function auMore(root, btn) {
      auFire(root, "asta:audit-more");
      const remote = [...btn.attributes].some((a) => /^(hx|data-hx)-(get|post)$/.test(a.name));
      if (remote) return;
      const tpl = root.querySelector("template[data-asta-audit-page]");
      const label = btn.querySelector("[data-label]") ?? btn;
      btn.disabled = true;
      btn.setAttribute("aria-busy", "true");
      label.textContent = "Loading…";
      setTimeout(() => {
        btn.disabled = false;
        btn.removeAttribute("aria-busy");
        label.textContent = "Load older activity";
        const before = new Set(root.querySelectorAll(".asta-audit-log-row"));
        if (tpl) {
          root.querySelector(".asta-audit-log-empty")?.before(tpl.content.cloneNode(true));
          tpl.remove();
        }
        const fresh = [...root.querySelectorAll(".asta-audit-log-row")].filter((r) => !before.has(r));
        auApply(root, false);
        auSay(root, fresh.length ? `Loaded ${auCount(fresh.length)}.` : "No older events.");
        if (!root.querySelector("template[data-asta-audit-page]")) {
          btn.hidden = true;
          root.querySelector("[data-asta-audit-end]")?.removeAttribute("hidden");
        }
        auFocus(fresh.find((r) => !r.hidden)?.querySelector(".asta-audit-log-summary") ?? btn);
      }, 700);
    }

    document.addEventListener("click", (e) => {
      const root = auRoot(e);
      if (!root) return;
      const summary = auNear(e, ".asta-audit-log-summary");
      const chip = auNear(e, ".asta-audit-log-chip");
      const range = auNear(e, ".asta-audit-log-range [data-range]");
      if (summary) auToggle(root, summary, false);
      else if (chip) {
        chip.setAttribute("aria-pressed", String(chip.getAttribute("aria-pressed") !== "true"));
        auApply(root, true);
      } else if (range) {
        root.querySelectorAll(".asta-audit-log-range [data-range]").forEach((b) => b.setAttribute("aria-pressed", String(b === range)));
        auApply(root, true);
      } else if (auNear(e, "[data-asta-audit-clear]")) auClear(root);
      else if (auNear(e, "[data-asta-audit-export]")) auExport(root, auNear(e, "[data-asta-audit-export]"));
      else if (auNear(e, "[data-asta-audit-more]")) auMore(root, auNear(e, "[data-asta-audit-more]"));
    });

    document.addEventListener("input", (e) => {
      const root = auRoot(e);
      if (root && auNear(e, "[data-asta-audit-search],[data-asta-audit-actor]")) auApply(root, true);
    });

    document.addEventListener("keydown", (e) => {
      const root = auRoot(e);
      if (!root) return;
      if (e.key === "Escape") {
        const search = auNear(e, "[data-asta-audit-search]");
        if (search?.value) {
          e.preventDefault();
          search.value = "";
          auApply(root, true);
          return;
        }
        const panel = auNear(e, ".asta-audit-log-detail");
        const summary = panel && root.querySelector(`[aria-controls="${panel.id}"]`);
        if (summary) {
          e.preventDefault();
          auToggle(root, summary, true);
        }
        return;
      }
      const at = auNear(e, ".asta-audit-log-summary");
      if (!at || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      const rows = [...root.querySelectorAll(".asta-audit-log-row:not([hidden]) > .asta-audit-log-summary")];
      const i = rows.indexOf(at);
      e.preventDefault();
      rows[{ ArrowDown: Math.min(i + 1, rows.length - 1), ArrowUp: Math.max(i - 1, 0), Home: 0, End: rows.length - 1 }[e.key]]?.focus();
    });

    // Server pages swapped in by htmx get the current filters.
    document.addEventListener("htmx:afterSettle", (e) => {
      const root = auRoot(e);
      if (root) auApply(root, false);
    });

    // Relative times stay fresh: once a minute, only for logs on screen and only while the tab is visible.
    const auAgo = (ms) => {
      const s = Math.max(0, ms / 1000);
      if (s < 60) return "Just now";
      if (s < 3600) return `${Math.floor(s / 60)} min ago`;
      if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
      return `${Math.floor(s / 86400)} d ago`;
    };
    const auSeen = new Set();
    let auTimer = 0;
    function auTick() {
      if (document.hidden) return;
      for (const root of auSeen) {
        if (!root.isConnected || root.dataset.now) continue;
        root.querySelectorAll("time[data-ago]").forEach((t) => {
          const at = Date.parse(t.getAttribute("datetime") ?? "");
          if (Number.isFinite(at) && Date.now() - at < 30 * AU_DAY) t.textContent = auAgo(Date.now() - at);
        });
      }
    }
    const auIo = new IntersectionObserver((list) => {
      list.forEach((en) => (en.isIntersecting && en.target.isConnected ? auSeen.add(en.target) : auSeen.delete(en.target)));
      if (auSeen.size && !auTimer) auTimer = setInterval(auTick, 60_000);
      else if (!auSeen.size && auTimer) auTimer = (clearInterval(auTimer), 0);
    });
    const auWatch = () =>
      document.querySelectorAll("[data-asta-audit]:not([data-au-watched])").forEach((r) => {
        r.setAttribute("data-au-watched", "");
        auIo.observe(r);
        auApply(r, false);
      });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auWatch);
    else auWatch();
    document.addEventListener("htmx:load", auWatch);
  }

  /* ---------- roles-permissions ---------- */
  /* ---------- Roles and permissions ----------
   * [data-asta-roles] (data-pick): the matrix lives in a [data-asta-roles-matrix] form with checkboxes
   * name="grant" value="<role>:<permission>". The `checked` attribute is the saved state, so changes are counted
   * against it. [data-asta-roles-toggle] collapses a group (data-collapsed on its tbody), [data-asta-roles-all] sets
   * a whole group for one role (data-mixed while partly on), locked boxes (aria-disabled) never change. Arrow keys,
   * Home and End move across the grid. [data-asta-roles-pick] picks the column shown on phones. [data-asta-roles-add]
   * opens the add form: a name and a role to copy, then a new column (data-new). [data-asta-roles-remove] hides a
   * column (data-removed). The bar ([data-asta-roles-bar]) counts changes; Discard puts the saved state back. Save
   * submits the matrix form: with hx-post or action it goes to your server and the bar follows the request, without
   * them it fires "asta:roles-save" with detail { grants, roles, removed } (call preventDefault and dispatch
   * "asta:roles-saved" or "asta:roles-failed" on the section when done) or pretends to save.
   */
  {
    const tgt = (e) => (e.target instanceof Element ? e.target : null);
    const up = (e, sel) => tgt(e)?.closest(sel) ?? null;
    const emit = (node, name, detail) => node.dispatchEvent(new CustomEvent(name, { bubbles: true, cancelable: true, detail }));
    const soon = (node) => node && requestAnimationFrame(() => node.focus());
    const say = (root, text) => {
      const s = root.querySelector("[data-asta-roles-status]");
      if (s) s.textContent = text;
    };
    const tableOf = (root) => root.querySelector(".asta-roles-permissions-table");
    const heads = (root) => [...(tableOf(root)?.tHead?.rows[0]?.cells ?? [])];
    const roleAt = (root, i) => heads(root)[i];
    const roleName = (th) => th?.querySelector(".asta-roles-permissions-role-name")?.textContent.trim() ?? "";
    const boxes = (root) => [...root.querySelectorAll("input[name=grant]")];
    const live = (input) => !input.closest("td")?.hasAttribute("data-removed");

    // A group box mirrors the permission boxes of its column: on, off or mixed.
    function syncGroup(tbody, col) {
      const all = tbody.rows[0]?.cells[col]?.querySelector("[data-asta-roles-all]");
      if (!all) return;
      const ins = [...tbody.querySelectorAll(".asta-roles-permissions-row")].map((tr) => tr.cells[col]?.querySelector("input")).filter(Boolean);
      const on = ins.filter((i) => i.checked).length;
      all.checked = on > 0 && on === ins.length;
      all.indeterminate = on > 0 && on < ins.length;
      all.toggleAttribute("data-mixed", all.indeterminate);
    }
    function syncAll(root) {
      for (const tb of tableOf(root)?.tBodies ?? []) for (let c = 1; c < (tb.rows[0]?.cells.length ?? 0); c++) syncGroup(tb, c);
    }

    // Count changes against the saved state and show the bar while there are any.
    function refresh(root) {
      let n = 0;
      for (const i of boxes(root)) {
        const td = i.closest("td");
        const newCol = roleAt(root, td.cellIndex)?.hasAttribute("data-new");
        const changed = live(i) && !newCol && i.checked !== i.defaultChecked;
        td.toggleAttribute("data-dirty", changed);
        if (changed) n++;
      }
      n += heads(root).filter((th) => th.hasAttribute("data-new") || th.hasAttribute("data-removed")).length;
      const bar = root.querySelector("[data-asta-roles-bar]");
      if (!bar || bar.dataset.state === "saving") return n;
      if (n) {
        bar.dataset.state = "idle";
        bar.hidden = false;
        bar.querySelector("[data-asta-roles-count]").textContent = `${n} unsaved ${n === 1 ? "change" : "changes"}`;
        bar.querySelector(".asta-roles-permissions-save").textContent = "Save changes";
      } else if (bar.dataset.state !== "saved") bar.hidden = true;
      return n;
    }

    function setBar(root, state) {
      const bar = root.querySelector("[data-asta-roles-bar]");
      if (!bar) return;
      clearTimeout(bar._astaT);
      bar.dataset.state = state;
      bar.hidden = false;
      const save = bar.querySelector(".asta-roles-permissions-save");
      bar.querySelectorAll("button").forEach((b) => (b.disabled = state === "saving"));
      save.toggleAttribute("aria-busy", state === "saving");
      save.textContent = state === "saving" ? "Saving…" : state === "failed" ? "Try again" : "Save changes";
      const text = { saved: "Changes saved", failed: "Couldn't save. Your changes are still here." }[state];
      if (text) bar.querySelector("[data-asta-roles-count]").textContent = text;
      say(root, state === "saving" ? "Saving changes…" : text ?? "");
      if (state === "saved") bar._astaT = setTimeout(() => bar.dataset.state === "saved" && (bar.hidden = true), 2400);
    }

    // After a save the current state becomes the saved one: removed columns go, new ones settle.
    function commit(root) {
      for (const i of boxes(root)) i.defaultChecked = i.checked;
      root.querySelectorAll("[data-removed]").forEach((n) => n.remove());
      root.querySelectorAll("option[hidden]").forEach((o) => o.remove());
      heads(root).forEach((th) => th.removeAttribute("data-new"));
      root.querySelectorAll("input[name=removeRole], input[name=newRole]").forEach((n) => n.remove());
      heads(root).forEach((th) => th.querySelector(".asta-roles-permissions-role-meta")?.textContent === "New, not saved" && (th.querySelector(".asta-roles-permissions-role-meta").textContent = "Custom"));
      renumber(root);
      setBar(root, "saved");
      soon(root.querySelector('.asta-roles-permissions-table [tabindex="0"]'));
    }
    function discard(root) {
      for (const i of boxes(root)) i.checked = i.defaultChecked;
      // Right to left, so dropping a column doesn't shift the ones still to check.
      heads(root).reverse().forEach((th) => th.hasAttribute("data-new") && dropColumn(root, th.cellIndex, true));
      root.querySelectorAll("[data-asta-roles-pick] option").forEach((o) => !heads(root).some((th) => th.dataset.role === o.dataset.role) && o.remove());
      root.querySelectorAll("[data-removed]").forEach((n) => n.removeAttribute("data-removed"));
      root.querySelectorAll("option[hidden]").forEach((o) => (o.hidden = false));
      root.querySelectorAll("input[name=removeRole]").forEach((n) => n.remove());
      renumber(root);
      syncAll(root);
      refresh(root);
      say(root, "Changes discarded.");
      soon(root.querySelector('.asta-roles-permissions-table [tabindex="0"]') ?? root.querySelector("[data-asta-roles-pick]"));
    }

    // Picker options carry column numbers; keep them right after columns come and go.
    function renumber(root) {
      const pick = root.querySelector("[data-asta-roles-pick]");
      if (!pick) return;
      const cols = heads(root);
      for (const o of pick.options) {
        const c = cols.findIndex((th) => th.dataset.role === o.dataset.role);
        if (c > 0) o.value = String(c);
      }
      if (!cols[Number(root.dataset.pick)] || cols[Number(root.dataset.pick)].hasAttribute("data-removed")) {
        const first = cols.findIndex((th, c) => c > 0 && !th.hasAttribute("data-locked") && !th.hasAttribute("data-removed"));
        root.dataset.pick = String(first > 0 ? first : 1);
      }
      pick.value = root.dataset.pick;
    }

    function dropColumn(root, c, hard) {
      for (const tr of tableOf(root).rows) {
        const cell = tr.cells[c];
        if (!cell) continue;
        if (hard) cell.remove();
        else cell.setAttribute("data-removed", "");
      }
    }
    function removeRole(root, th) {
      const c = th.cellIndex;
      const name = roleName(th);
      const opt = root.querySelector(`[data-asta-roles-pick] option[data-role="${CSS.escape(th.dataset.role)}"]`);
      if (th.hasAttribute("data-new")) {
        dropColumn(root, c, true);
        opt?.remove();
      } else {
        dropColumn(root, c, false);
        if (opt) opt.hidden = true;
        const hid = Object.assign(document.createElement("input"), { type: "hidden", name: "removeRole", value: th.dataset.role });
        root.querySelector("[data-asta-roles-matrix]")?.append(hid);
      }
      renumber(root);
      refresh(root);
      say(root, `${name} role removed. Discard to bring it back.`);
      soon(root.querySelector("[data-asta-roles-add]"));
    }

    // A new column is a copy of the first editable one, with the boxes of the role it copies (or none).
    function addRole(root, name, from) {
      const cols = heads(root);
      const base = cols.findIndex((th, c) => c > 0 && !th.hasAttribute("data-locked"));
      if (base < 0) return;
      const src = from ? cols.findIndex((th) => th.dataset.role === from) : -1;
      const id = `role-${Date.now().toString(36)}`;
      const at = cols.length;
      for (const tr of tableOf(root).rows) {
        const cell = tr.cells[base].cloneNode(true);
        cell.removeAttribute("data-dirty");
        cell.removeAttribute("data-removed");
        tr.append(cell);
        if (tr.parentElement.tagName === "THEAD") {
          cell.dataset.role = id;
          cell.setAttribute("data-new", "");
          cell.removeAttribute("data-locked");
          cell.querySelector(".asta-roles-permissions-role-name").textContent = name;
          cell.querySelector(".asta-roles-permissions-role-name").title = name;
          cell.querySelector(".asta-roles-permissions-role-meta").textContent = "New, not saved";
          cell.querySelector(".asta-roles-permissions-remove")?.remove();
          const x = root.querySelector("template[data-asta-roles-remove]")?.content.firstElementChild?.cloneNode(true);
          if (x) {
            x.setAttribute("aria-label", `Remove ${name} role`);
            cell.querySelector(".asta-roles-permissions-role").append(x);
          }
          cell.append(Object.assign(document.createElement("input"), { type: "hidden", name: "newRole", value: `${id}:${name}` }));
          continue;
        }
        const input = cell.querySelector("input[type=checkbox]");
        if (!input) continue;
        const was = src > 0 ? tr.cells[src]?.querySelector("input[type=checkbox]") : null;
        input.checked = input.defaultChecked = false;
        input.checked = !!was?.checked;
        input.tabIndex = -1;
        if (input.name === "grant") input.value = `${id}:${input.value.split(":").slice(1).join(":")}`;
        const label = input.getAttribute("aria-label");
        if (label) input.setAttribute("aria-label", label.replace(/ for .*$/, ` for ${name}`));
      }
      const pick = root.querySelector("[data-asta-roles-pick]");
      if (pick) pick.append(Object.assign(document.createElement("option"), { value: String(at), textContent: `${name} · New, not saved` }));
      pick?.lastElementChild?.setAttribute("data-role", id);
      root.dataset.pick = String(at);
      renumber(root);
      syncAll(root);
      refresh(root);
      say(root, `${name} role added${src > 0 ? ` with the permissions of ${roleName(cols[src])}` : ""}.`);
      const head = roleAt(root, at)?.querySelector(".asta-roles-permissions-role-name");
      if (head && head.getClientRects().length) {
        head.tabIndex = -1;
        soon(head);
      } else soon(pick);
    }

    // The add form: a name that is filled in and not taken, checked on submit and again on blur once wrong.
    function checkName(root, form) {
      const input = form.querySelector("input[name=roleName]");
      const msg = document.getElementById(input.getAttribute("aria-describedby"));
      const name = input.value.trim();
      const taken = heads(root).some((th) => !th.hasAttribute("data-removed") && roleName(th).toLowerCase() === name.toLowerCase());
      const err = !name ? msg?.dataset.errorEmpty : taken ? msg?.dataset.errorTaken : "";
      if (err) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      if (msg) {
        msg.toggleAttribute("data-error", !!err);
        msg.querySelector("span").textContent = err || msg.dataset.hint;
      }
      return err ? null : name;
    }
    function openAdd(root, open) {
      const form = root.querySelector("[data-asta-roles-form]");
      const btn = root.querySelector("[data-asta-roles-add]");
      if (!form) return;
      form.hidden = !open;
      btn?.setAttribute("aria-expanded", String(open));
      if (open) {
        const sel = form.querySelector("select[name=copyFrom]");
        if (sel) {
          sel.length = 1;
          for (const th of heads(root).slice(1)) {
            if (th.hasAttribute("data-removed")) continue;
            sel.append(Object.assign(document.createElement("option"), { value: th.dataset.role, textContent: roleName(th) }));
          }
        }
        soon(form.querySelector("input[name=roleName]"));
      } else {
        form.reset();
        const input = form.querySelector("input[name=roleName]");
        if (input) {
          input.removeAttribute("aria-invalid");
          const msg = document.getElementById(input.getAttribute("aria-describedby"));
          msg?.removeAttribute("data-error");
          if (msg) msg.querySelector("span").textContent = msg.dataset.hint;
        }
        soon(btn);
      }
    }

    function toggleGroup(tbody) {
      const btn = tbody.querySelector("[data-asta-roles-toggle]");
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      tbody.toggleAttribute("data-collapsed", !open);
      // Keep one tab stop: if it sat in a hidden row, hand it to the toggle.
      const stop = tableOf(tbody.closest("[data-asta-roles]")).querySelector('[tabindex="0"]');
      if (!stop || !stop.getClientRects().length) {
        if (stop) stop.tabIndex = -1;
        btn.tabIndex = 0;
      }
    }

    document.addEventListener("click", (e) => {
      const root = up(e, "[data-asta-roles]");
      if (!root) return;
      const input = up(e, ".asta-roles-permissions-table input[type=checkbox], .asta-roles-permissions-box input");
      if (input?.getAttribute("aria-disabled") === "true") return e.preventDefault();
      if (up(e, "[data-asta-roles-toggle]")) toggleGroup(up(e, "tbody"));
      else if (up(e, "[data-asta-roles-add]")) openAdd(root, root.querySelector("[data-asta-roles-form]")?.hidden ?? false);
      else if (up(e, "[data-asta-roles-cancel]")) openAdd(root, false);
      else if (up(e, "[data-asta-roles-remove]")) removeRole(root, up(e, "th"));
      else if (up(e, "[data-asta-roles-discard]")) discard(root);
    });

    document.addEventListener("change", (e) => {
      const root = up(e, "[data-asta-roles]");
      if (!root) return;
      const t = tgt(e);
      if (t.matches("[data-asta-roles-pick]")) {
        root.dataset.pick = t.value;
        return;
      }
      if (!(t instanceof HTMLInputElement) || t.type !== "checkbox") return;
      const td = t.closest("td");
      const tbody = t.closest("tbody");
      const role = roleName(roleAt(root, td.cellIndex));
      if (t.matches("[data-asta-roles-all]")) {
        const on = t.checked;
        for (const tr of tbody.querySelectorAll(".asta-roles-permissions-row")) {
          const i = tr.cells[td.cellIndex]?.querySelector("input");
          if (i && i.getAttribute("aria-disabled") !== "true") i.checked = on;
        }
        say(root, `${on ? "All" : "No"} ${tbody.querySelector("[data-asta-roles-toggle]")?.dataset.label ?? ""} permissions for ${role}.`);
      } else {
        const label = t.closest("tr").querySelector(".asta-roles-permissions-label")?.textContent ?? "";
        say(root, `${label} ${t.checked ? "allowed" : "removed"} for ${role}.`);
      }
      syncGroup(tbody, td.cellIndex);
      refresh(root);
    });

    document.addEventListener("focusout", (e) => {
      const form = up(e, "[data-asta-roles-form]");
      if (form && tgt(e).matches("input[name=roleName][aria-invalid]")) checkName(form.closest("[data-asta-roles]"), form);
    });

    // Arrow keys move one cell (skipping hidden rows and empty first cells), Home/End go to the row's ends,
    // Ctrl+Home/End to the grid's corners. Esc closes the add form.
    const focusables = (tr) => [...tr.cells].map((c) => (c.hasAttribute("data-removed") ? null : c.querySelector("button[data-asta-roles-toggle], input[type=checkbox]")));
    document.addEventListener("keydown", (e) => {
      const root = up(e, "[data-asta-roles]");
      if (!root) return;
      if (e.key === "Escape" && up(e, "[data-asta-roles-form]")) {
        e.preventDefault();
        return openAdd(root, false);
      }
      const t = tgt(e);
      const tr = t.closest(".asta-roles-permissions-table tbody tr");
      if (!tr || !/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(e.key)) return;
      const rows = [...tableOf(root).tBodies].flatMap((tb) => [...tb.rows]).filter((r) => r.getClientRects().length);
      let r = rows.indexOf(tr);
      let c = focusables(tr).indexOf(t);
      if (r < 0 || c < 0) return;
      e.preventDefault();
      const at = (ri, ci) => (rows[ri] ? focusables(rows[ri])[ci] : null);
      let next = null;
      if (e.key === "Home" || e.key === "End") {
        if (e.ctrlKey) r = e.key === "Home" ? 0 : rows.length - 1;
        const list = focusables(rows[r]);
        next = e.key === "Home" ? list.find(Boolean) : list.findLast(Boolean);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const d = e.key === "ArrowLeft" ? -1 : 1;
        for (c += d; c >= 0 && c < tr.cells.length && !next; c += d) next = at(r, c);
      } else {
        const d = e.key === "ArrowUp" ? -1 : 1;
        for (r += d; r >= 0 && r < rows.length && !next; r += d) next = at(r, c);
      }
      if (!next || !next.getClientRects().length) return;
      root.querySelectorAll('.asta-roles-permissions-table [tabindex="0"]').forEach((n) => (n.tabIndex = -1));
      next.tabIndex = 0;
      next.focus();
    });

    // Capture phase, so an invalid add form never reaches htmx, and the matrix shows its saving state first.
    document.addEventListener(
      "submit",
      (e) => {
        const form = e.target instanceof HTMLFormElement ? e.target : null;
        const root = form?.closest("[data-asta-roles]");
        if (!root) return;
        const remote = form.hasAttribute("action") || [...form.attributes].some((a) => /^(hx|data-hx)-(post|put|patch)$/.test(a.name));
        if (form.matches("[data-asta-roles-form]")) {
          const name = checkName(root, form);
          if (!name) {
            e.preventDefault();
            e.stopPropagation();
            soon(form.querySelector("input[name=roleName]"));
            return;
          }
          if (remote) return;
          e.preventDefault();
          const from = form.querySelector("select[name=copyFrom]")?.value;
          form.hidden = true;
          form.reset();
          root.querySelector("[data-asta-roles-add]")?.setAttribute("aria-expanded", "false");
          addRole(root, name, from);
          return;
        }
        if (!form.matches("[data-asta-roles-matrix]")) return;
        setBar(root, "saving");
        if (remote) return;
        e.preventDefault();
        const grants = {};
        for (const i of boxes(root)) {
          if (!live(i) || !i.checked) continue;
          const [role, ...p] = i.value.split(":");
          (grants[role] ??= []).push(p.join(":"));
        }
        const roles = heads(root).slice(1).filter((th) => !th.hasAttribute("data-removed")).map((th) => ({ id: th.dataset.role, name: roleName(th), new: th.hasAttribute("data-new") }));
        const removed = heads(root).filter((th) => th.hasAttribute("data-removed")).map((th) => th.dataset.role);
        if (emit(root, "asta:roles-save", { grants, roles, removed })) setTimeout(() => commit(root), 700);
      },
      true,
    );
    document.addEventListener("asta:roles-saved", (e) => e.target.matches?.("[data-asta-roles]") && commit(e.target));
    document.addEventListener("asta:roles-failed", (e) => e.target.matches?.("[data-asta-roles]") && setBar(e.target, "failed"));
    document.addEventListener("htmx:afterRequest", (e) => {
      const form = e.detail?.elt;
      if (!(form instanceof Element) || !form.matches("[data-asta-roles-matrix]")) return;
      const root = form.closest("[data-asta-roles]");
      if (e.detail.successful) commit(root);
      else setBar(root, "failed");
    });

    // Group boxes start mixed from data-mixed; the property only exists in JS.
    const mixed = () => document.querySelectorAll("[data-asta-roles] input[data-mixed]").forEach((i) => (i.indeterminate = true));
    document.addEventListener("htmx:load", mixed);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mixed, { once: true });
    else mixed();
  }

  /* ---------- security-settings ---------- */
  /* ---------- Security settings ----------
   * [data-asta-security]: the two-factor card ([data-state] off|setup|codes|on) shows the [data-show~=state] parts.
   * [data-asta-security-2fa-start] opens setup, the [data-asta-security-verify] form checks for 6 digits (spaces and
   * dashes from a paste are dropped), [data-asta-security-codes-done] finishes, [data-asta-security-codes-download]
   * saves the codes as .txt. [data-asta-security-ask] (aria-controls) opens a confirm strip whose
   * [data-asta-security-go] runs its data-action: 2fa-off, passkey-remove or signout-others. [data-asta-security-signout]
   * signs one session out, [data-asta-security-passkey-add] adds one. Each fires "asta:security" with detail.action
   * (and detail.id / detail.code). A form or button with hx-* or action is left to the server; without one the demo
   * runs locally after a short wait. Uses near() and fire() from the shared runtime helpers.
   */
  const ssRoot = (e) => near(e, "[data-asta-security]");
  const ssFocus = (node) => node && requestAnimationFrame(() => node.focus());
  const ssServer = (node) => !!node && [...node.attributes].some((a) => a.name.startsWith("hx-") || a.name === "action");
  const ssAlnum = "abcdefghjkmnpqrstuvwxyz23456789";
  const ssPick = (n) => Array.from({ length: n }, () => ssAlnum[Math.floor(Math.random() * ssAlnum.length)]).join("");
  const ssSay = (root, text) => {
    const live = root.querySelector("[data-asta-security-status]");
    if (live) live.textContent = text;
  };
  // Mark a button busy for the demo wait, swapping in its data-busy-text and putting its content back after.
  const ssIdle = new WeakMap();
  function ssBusy(btn, on) {
    if (!btn) return;
    if (on && btn.dataset.busyText) {
      ssIdle.set(btn, btn.innerHTML);
      btn.textContent = btn.dataset.busyText;
    } else if (!on && ssIdle.has(btn)) {
      btn.innerHTML = ssIdle.get(btn);
      ssIdle.delete(btn);
    }
    btn.toggleAttribute("aria-busy", on);
    btn.disabled = on;
  }
  const ssLater = (btn, ms, done) => {
    ssBusy(btn, true);
    setTimeout(() => {
      ssBusy(btn, false);
      done();
    }, ms);
  };

  function ssState(card, state) {
    card.dataset.state = state;
    card.querySelectorAll("[data-show]").forEach((n) => (n.hidden = !n.dataset.show.split(" ").includes(state)));
    card.querySelectorAll(".asta-security-settings-status").forEach((s) => s.toggleAttribute("data-on", state === "on" || state === "codes"));
  }
  function ssMsg(msg, error) {
    if (!msg) return;
    msg.toggleAttribute("data-error", !!error);
    const text = msg.querySelector("span:last-child") ?? msg;
    text.textContent = error || msg.dataset.hint || "";
  }
  function ssAsk(btn, open) {
    const strip = btn && document.getElementById(btn.getAttribute("aria-controls"));
    if (!strip) return;
    strip.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    ssFocus(open ? strip.querySelector("[data-asta-security-keep]") : btn);
  }
  const ssAsker = (strip) => strip && strip.id && document.querySelector(`[data-asta-security-ask][aria-controls="${strip.id}"]`);

  function ssCount(root) {
    const list = root.querySelector("[data-asta-security-sessions]");
    const n = list ? list.querySelectorAll(".asta-security-settings-row:not([data-current])").length : 0;
    const slot = root.querySelector("[data-slot=others]");
    if (slot) slot.textContent = n ? `${n} other ${n === 1 ? "session" : "sessions"}` : "Only this device is signed in.";
    const ask = root.querySelector('[data-asta-security-ask][aria-controls][data-for="others"]');
    if (ask) ask.disabled = !n;
  }

  function ssGo(root, strip) {
    const card = strip.closest(".asta-security-settings-2fa");
    const row = strip.closest(".asta-security-settings-row");
    const action = strip.dataset.action;
    const id = row?.dataset.id;
    fire(root, "asta:security", { action, id });
    const go = strip.querySelector("[data-asta-security-go]");
    if (ssServer(go)) return;
    ssLater(go, 700, () => {
      strip.hidden = true;
      if (action === "2fa-off" && card) {
        ssAsker(strip)?.setAttribute("aria-expanded", "false");
        ssState(card, "off");
        ssSay(root, "Two-factor authentication is off.");
        ssFocus(card.querySelector("[data-asta-security-2fa-start]"));
      } else if (action === "passkey-remove" && row) {
        const list = row.parentElement;
        row.remove();
        if (list && !list.children.length) list.closest(".asta-security-settings-card")?.querySelector(".asta-security-settings-empty")?.removeAttribute("hidden");
        ssSay(root, "Passkey removed.");
        ssFocus(root.querySelector("[data-asta-security-passkey-add]"));
      } else if (action === "signout-others") {
        root.querySelectorAll("[data-asta-security-sessions] > .asta-security-settings-row:not([data-current])").forEach((r) => r.remove());
        ssAsker(strip)?.setAttribute("aria-expanded", "false");
        ssCount(root);
        ssSay(root, "Signed out of the other sessions.");
        ssFocus(root.querySelector("[data-asta-security-sessions-heading]"));
      }
    });
  }

  function ssVerify(root, form, e) {
    const input = form.querySelector("input[name=code]");
    const msg = input && document.getElementById(input.getAttribute("aria-describedby"));
    const code = (input?.value ?? "").replace(/\D/g, "");
    if (code.length !== 6) {
      // Capture phase, so htmx never sees an invalid submit.
      e.preventDefault();
      e.stopImmediatePropagation();
      input?.setAttribute("aria-invalid", "true");
      ssMsg(msg, msg?.dataset.errorText ?? "Enter the 6 digits from your authenticator app.");
      return input?.focus();
    }
    fire(root, "asta:security", { action: "2fa-verify", code });
    if (ssServer(form)) return;
    e.preventDefault();
    ssLater(form.querySelector("[type=submit]"), 700, () => {
      if (code === "000000") {
        input.setAttribute("aria-invalid", "true");
        ssMsg(msg, msg?.dataset.mismatchText ?? "That code didn't match. Try the newest code in your app.");
        ssSay(root, "That code didn't match.");
        return input.focus();
      }
      const card = form.closest(".asta-security-settings-2fa");
      const list = card?.querySelector(".asta-security-settings-codes-list");
      if (list) {
        list.textContent = "";
        const codes = Array.from({ length: 10 }, () => `${ssPick(4)}-${ssPick(4)}`);
        for (const c of codes) list.append(Object.assign(document.createElement("li"), { textContent: c }));
        card.querySelector(".asta-security-settings-codes [data-asta-copy]")?.setAttribute("data-asta-copy", codes.join("\n"));
      }
      if (card) ssState(card, "codes");
      ssSay(root, "Two-factor is on. Save your recovery codes now, they won't be shown again.");
      ssFocus(card?.querySelector(".asta-security-settings-codes [data-asta-copy]"));
    });
  }

  document.addEventListener("click", (e) => {
    const root = ssRoot(e);
    if (!root) return;
    const card = near(e, ".asta-security-settings-2fa");
    const row = near(e, ".asta-security-settings-row");
    let btn;
    if (card && (btn = near(e, "[data-asta-security-2fa-start]"))) {
      fire(root, "asta:security", { action: "2fa-start" });
      const open = () => {
        ssState(card, "setup");
        ssSay(root, "Scan the code, then type the 6-digit code from your app.");
        ssFocus(card.querySelector("input[name=code]"));
      };
      // With hx-* the server swaps a fresh secret into the setup panel while it opens.
      if (ssServer(btn)) open();
      else ssLater(btn, 500, open);
    } else if (card && near(e, "[data-asta-security-cancel]")) {
      ssState(card, "off");
      ssFocus(card.querySelector("[data-asta-security-2fa-start]"));
    } else if (card && near(e, "[data-asta-security-codes-done]")) {
      ssState(card, "on");
      ssSay(root, "Recovery codes hidden.");
      ssFocus(card.querySelector("[data-asta-security-ask]"));
    } else if (card && near(e, "[data-asta-security-codes-download]")) {
      const codes = [...card.querySelectorAll(".asta-security-settings-codes-list li")].map((li) => li.textContent);
      fire(root, "asta:security", { action: "codes-download", codes });
      const url = URL.createObjectURL(new Blob([`Recovery codes. Each one works once.\n\n${codes.join("\n")}\n`], { type: "text/plain" }));
      Object.assign(document.createElement("a"), { href: url, download: "recovery-codes.txt" }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if ((btn = near(e, "[data-asta-security-ask]"))) {
      ssAsk(btn, btn.getAttribute("aria-expanded") !== "true");
    } else if ((btn = near(e, "[data-asta-security-keep]"))) {
      ssAsk(ssAsker(btn.closest(".asta-security-settings-confirm")), false);
    } else if ((btn = near(e, "[data-asta-security-go]"))) {
      ssGo(root, btn.closest(".asta-security-settings-confirm"));
    } else if (row && (btn = near(e, "[data-asta-security-signout]"))) {
      fire(root, "asta:security", { action: "signout", id: row.dataset.id });
      if (ssServer(btn)) return;
      row.setAttribute("data-busy", "");
      ssLater(btn, 700, () => {
        const next = row.nextElementSibling ?? row.previousElementSibling;
        row.remove();
        ssCount(root);
        ssSay(root, "Session signed out.");
        ssFocus(next?.querySelector("[data-asta-security-signout]") ?? root.querySelector("[data-asta-security-sessions-heading]"));
      });
    } else if ((btn = near(e, "[data-asta-security-passkey-add]"))) {
      fire(root, "asta:security", { action: "passkey-add" });
      if (ssServer(btn)) return;
      ssLater(btn, 900, () => {
        const tpl = root.querySelector("template[data-asta-security-passkey]");
        const list = root.querySelector("[data-asta-security-passkeys]");
        if (!tpl || !list) return;
        const li = tpl.content.firstElementChild.cloneNode(true);
        const uid = `ss-pk-${Date.now().toString(36)}`;
        li.dataset.id = uid;
        li.querySelector("[data-asta-security-ask]")?.setAttribute("aria-controls", `${uid}-confirm`);
        const strip = li.querySelector(".asta-security-settings-confirm");
        if (strip) strip.id = `${uid}-confirm`;
        const date = li.querySelector("[data-slot=added]");
        if (date) date.textContent = `Added ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })} · Not used yet`;
        list.append(li);
        list.closest(".asta-security-settings-card")?.querySelector(".asta-security-settings-empty")?.setAttribute("hidden", "");
        ssSay(root, "Passkey added.");
      });
    }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target instanceof HTMLFormElement && e.target.matches("[data-asta-security-verify]") ? e.target : null;
    const root = form?.closest("[data-asta-security]");
    if (form && root) ssVerify(root, form, e);
  }, true);
  // Digits only, but never block a paste: spaces and dashes are dropped as they come in.
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement) || !t.matches("[data-asta-security-verify] input[name=code]")) return;
    const clean = t.value.replace(/\D/g, "").slice(0, 6);
    if (clean !== t.value) t.value = clean;
    if (t.hasAttribute("aria-invalid")) {
      t.removeAttribute("aria-invalid");
      ssMsg(document.getElementById(t.getAttribute("aria-describedby")), null);
    }
  });
  // Escape closes a confirm strip, or leaves setup.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const strip = near(e, "[data-asta-security] .asta-security-settings-confirm");
    if (strip) {
      e.preventDefault();
      return ssAsk(ssAsker(strip), false);
    }
    const setup = near(e, "[data-asta-security] .asta-security-settings-setup");
    const card = setup?.closest(".asta-security-settings-2fa");
    if (card) {
      e.preventDefault();
      ssState(card, "off");
      ssFocus(card.querySelector("[data-asta-security-2fa-start]"));
    }
  });

  /* ---------- webhooks ---------- */
  /* ---------- Webhooks ----------
   *   Webhooks  [data-asta-webhooks]: [data-asta-webhooks-create|cancel] open and close the add form, checked on submit
   *             (an https URL, one event at least). Group boxes [data-asta-webhooks-all="invoice"] tick their events and
   *             show a dash when only some are ticked. Without hx-post or action the form adds a demo endpoint from
   *             <template data-asta-webhooks-item> and <template data-asta-webhooks-detail>, then fires
   *             "asta:webhook-create". Items (.asta-webhooks-item, arrows move) pick the detail panel they control.
   *             The switch fires "asta:webhook-toggle" {id, enabled}. [data-asta-webhooks-reveal] swaps the masked secret
   *             for data-secret. [data-asta-webhooks-test] and [data-asta-webhooks-retry] are async: without hx-* they
   *             fake a result, otherwise the server answers. [data-asta-webhooks-delete|keep|confirm] ask, then fire
   *             "asta:webhook-delete" {id} and remove the endpoint.
   * Uses near, fire and el from the top of this file. */

  const whRoot = (e) => near(e, "[data-asta-webhooks]");
  const whSoon = (node) => node && requestAnimationFrame(() => node.focus());
  const whRemote = (n) => !!n && (n.hasAttribute("action") || [...n.attributes].some((a) => /^(hx|data-hx)-(get|post|put|patch|delete)$/.test(a.name)));
  const whHost = (u) => u.replace(/^https?:\/\//, "");
  const whWait = (ms) => new Promise((r) => setTimeout(r, ms));
  const WH_ICON = {
    enabled: "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM5.5 8.3l1.7 1.7 3.3-3.4",
    disabled: "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM6.75 6v4M9.25 6v4",
    failing: "M8 2.5 14 13H2zM8 6.5v3M8 11.2h.01",
  };
  const WH_WORD = { enabled: "Enabled", disabled: "Disabled", failing: "Failing" };
  const whSvg = (d) => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

  function whStatus(node, s) {
    if (!node) return;
    node.dataset.status = s;
    node.innerHTML = `${whSvg(WH_ICON[s])}${WH_WORD[s]}`;
  }

  /* Form */
  const whForm = (root) => root.querySelector("[data-asta-webhooks-form]");
  const whCreate = (root) => root.querySelector("[data-asta-webhooks-create]");
  function whMsg(msg, text) {
    if (!msg) return;
    msg.toggleAttribute("data-error", !!text);
    msg.querySelector("span:last-child").textContent = text || msg.dataset.hint;
  }
  const msgOf = (n) => n && document.getElementById(n.getAttribute("aria-describedby"));
  function whOpen(root) {
    const form = whForm(root);
    if (!form) return;
    form.hidden = false;
    whCreate(root)?.setAttribute("aria-expanded", "true");
    whSoon(form.querySelector("input[name=url]"));
  }
  function whClose(root, focus = true) {
    const form = whForm(root);
    if (!form) return;
    form.hidden = true;
    form.reset();
    form.querySelectorAll("[data-asta-webhooks-all]").forEach((b) => (b.indeterminate = false));
    form.querySelectorAll("[aria-invalid]").forEach((n) => n.removeAttribute("aria-invalid"));
    form.querySelectorAll(".asta-webhooks-msg").forEach((m) => whMsg(m, ""));
    form.querySelector(".asta-webhooks-alert")?.setAttribute("hidden", "");
    whCreate(root)?.setAttribute("aria-expanded", "false");
    if (focus) whSoon(whCreate(root));
  }
  function whUrlError(root, value) {
    const s = value.trim();
    if (!s) return "Enter the URL that should receive events.";
    let u;
    try {
      u = new URL(s);
    } catch {
      return "Enter a full URL, like https://api.yourapp.com/webhooks.";
    }
    if (u.protocol !== "https:") return "Use an https:// URL. Events carry customer data.";
    if ([...root.querySelectorAll(".asta-webhooks-item")].some((b) => b.dataset.url === u.href)) return "This URL already has an endpoint.";
    return "";
  }
  function whShowUrl(root, input) {
    const err = whUrlError(root, input.value);
    if (err) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    whMsg(msgOf(input), err);
    return err;
  }
  function whCheck(root, form) {
    const url = form.querySelector("input[name=url]");
    const events = [...form.querySelectorAll("input[name=events]")];
    const urlErr = url ? whShowUrl(root, url) : "";
    const noEvent = events.length > 0 && !events.some((n) => n.checked);
    whMsg(msgOf(form.querySelector(".asta-webhooks-events")), noEvent ? "Pick at least one event." : "");
    if (urlErr) url.focus();
    else if (noEvent) form.querySelector("[data-asta-webhooks-all]")?.focus();
    return !urlErr && !noEvent;
  }
  // A group box reflects its events: ticked, empty or a dash.
  function whSync(group) {
    const all = group.querySelector("[data-asta-webhooks-all]");
    const evs = [...group.querySelectorAll("input[name=events]")];
    const n = evs.filter((x) => x.checked).length;
    if (all) {
      all.checked = n === evs.length;
      all.indeterminate = n > 0 && n < evs.length;
    }
    const form = group.closest("form");
    const msg = form && msgOf(form.querySelector(".asta-webhooks-events"));
    if (msg && !msg.hasAttribute("data-error")) {
      const total = form.querySelectorAll("input[name=events]:checked").length;
      msg.querySelector("span:last-child").textContent = `${total ? `${total} selected. ` : ""}${msg.dataset.hint}`;
    }
  }

  function whFill(node, map) {
    node.querySelectorAll("[data-slot]").forEach((n) => (n.textContent = map[n.dataset.slot] ?? n.textContent));
  }
  function whDemoCreate(root, form) {
    const itemTpl = root.querySelector("template[data-asta-webhooks-item]");
    const detailTpl = root.querySelector("template[data-asta-webhooks-detail]");
    const list = root.querySelector(".asta-webhooks-list");
    if (!itemTpl || !detailTpl || !list) return;
    const url = new URL(form.querySelector("input[name=url]").value.trim()).href;
    const description = form.querySelector("input[name=description]")?.value.trim() ?? "";
    const events = [...form.querySelectorAll("input[name=events]:checked")].map((n) => n.value);
    const id = `we${Date.now().toString(36)}`;
    const secret = `whsec_demo_${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 14)}`;
    const map = { url, host: whHost(url), description: description || "No description", meta: `${events.length} ${events.length === 1 ? "event" : "events"}${description ? ` · ${description}` : ""}`, count: `${events.length} events subscribed`, secret: `${secret.slice(0, 6)}${"•".repeat(14)}${secret.slice(-4)}` };
    const li = itemTpl.content.firstElementChild.cloneNode(true);
    const detail = detailTpl.content.firstElementChild.cloneNode(true);
    whFill(li, map);
    whFill(detail, map);
    const btn = li.querySelector(".asta-webhooks-item");
    btn.dataset.url = url;
    btn.setAttribute("aria-controls", `${id}-d`);
    btn.querySelector(".asta-webhooks-url")?.setAttribute("title", url);
    detail.id = `${id}-d`;
    detail.dataset.id = id;
    detail.hidden = true;
    const code = detail.querySelector("[data-secret]");
    if (code) code.dataset.secret = secret;
    detail.querySelector("[data-asta-copy]")?.setAttribute("data-asta-copy", secret);
    list.prepend(li);
    list.parentElement.append(detail);
    whClose(root, false);
    fire(root, "asta:webhook-create", { url, events, description });
    whSelect(root, btn);
    whSoon(detail.querySelector("h4"));
  }

  /* List and detail */
  function whSelect(root, btn, reveal = false) {
    root.querySelectorAll(".asta-webhooks-item").forEach((b) => {
      const on = b === btn;
      b.toggleAttribute("aria-current", on);
      if (on) b.setAttribute("aria-current", "true");
      const panel = document.getElementById(b.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    // Stacked layout: bring the detail into view.
    if (reveal && panel && root.clientWidth < 760) {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => panel.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" }));
    }
  }
  const itemFor = (root, detail) => root.querySelector(`.asta-webhooks-item[aria-controls="${detail.id}"]`);

  function whToggle(root, sw) {
    const detail = sw.closest(".asta-webhooks-detail");
    const on = sw.getAttribute("aria-checked") !== "true";
    sw.setAttribute("aria-checked", String(on));
    const failing = detail.dataset.failing !== undefined;
    const s = !on ? "disabled" : failing ? "failing" : "enabled";
    whStatus(detail.querySelector(".asta-webhooks-status"), s);
    whStatus(itemFor(root, detail)?.querySelector(".asta-webhooks-status"), s);
    const test = detail.querySelector("[data-asta-webhooks-test]");
    if (test) test.disabled = !on;
    fire(detail, "asta:webhook-toggle", { id: detail.dataset.id, enabled: on });
  }

  const WH_CODE = { 200: "OK", 201: "Created", 202: "Accepted", 204: "No content", 400: "Bad request", 401: "Unauthorized", 404: "Not found", 429: "Too many requests", 500: "Server error", 502: "Bad gateway", 503: "Unavailable", 504: "Gateway timeout" };
  const whWord = (c) => (c ? WH_CODE[c] ?? (c < 300 ? "Success" : c < 500 ? "Client error" : "Server error") : "No response");

  function whDelivery(event, status, ms) {
    const li = document.createElement("li");
    li.className = "asta-webhooks-delivery";
    if (!(status >= 200 && status < 300)) li.setAttribute("data-failed", "");
    li.innerHTML = `<code></code><span class="asta-webhooks-dmeta"><span class="asta-webhooks-code">${whSvg(WH_ICON.enabled)}${whSvg(WH_ICON.failing)}<span></span></span><span>${ms} ms</span><span>Just now</span></span><span class="asta-webhooks-daction"><button type="button" class="asta-btn asta-btn-ghost asta-btn-xs" data-asta-webhooks-retry><span class="asta-btn-label">Retry</span><span class="asta-btn-spinner" aria-hidden="true">${whSvg("M8 2a6 6 0 1 0 6 6")}</span></button><span data-when="failed">Still failing</span><span data-when="ok">${whSvg("m3.5 8.5 3 3 6-7")}Retried</span></span>`;
    li.querySelector("code").textContent = event;
    li.querySelector(".asta-webhooks-code > span").textContent = `${status ?? "—"} ${whWord(status)}`;
    li.querySelector("[data-asta-webhooks-retry]").setAttribute("aria-label", `Retry ${event}`);
    return li;
  }

  async function whTest(root, btn) {
    const detail = btn.closest(".asta-webhooks-detail");
    const out = detail.querySelector(".asta-webhooks-result");
    btn.setAttribute("aria-busy", "true");
    btn.disabled = true;
    await whWait(900);
    const failing = detail.dataset.failing !== undefined;
    const status = failing ? 502 : 200;
    const ms = failing ? 1204 : 90 + Math.round(Math.random() * 120);
    btn.removeAttribute("aria-busy");
    btn.disabled = false;
    if (out) {
      out.innerHTML = `<span${failing ? "" : " data-ok"}>${whSvg(failing ? WH_ICON.failing : WH_ICON.enabled)}<span></span></span>`;
      out.querySelector("span > span").textContent = `${failing ? "Test failed" : "Test delivered"}: ${status} ${whWord(status)} in ${ms} ms`;
    }
    detail.querySelector(".asta-webhooks-dlist")?.prepend(whDelivery("test.ping", status, ms));
    fire(detail, "asta:webhook-test", { id: detail.dataset.id, status });
  }

  async function whRetry(btn) {
    const li = btn.closest(".asta-webhooks-delivery");
    const detail = btn.closest(".asta-webhooks-detail");
    li.dataset.retry = "pending";
    btn.setAttribute("aria-busy", "true");
    btn.disabled = true;
    await whWait(900);
    // Demo: a failing endpoint fails its first retry, then succeeds.
    const n = Number(li.dataset.tries || 0) + 1;
    li.dataset.tries = String(n);
    const ok = !(detail?.dataset.failing !== undefined && n === 1);
    const status = ok ? 200 : 500;
    btn.removeAttribute("aria-busy");
    btn.disabled = false;
    li.dataset.retry = ok ? "ok" : "failed";
    li.toggleAttribute("data-failed", !ok);
    const code = li.querySelector(".asta-webhooks-code > span:last-child");
    if (code) code.textContent = `${status} ${whWord(status)}`;
    const meta = li.querySelectorAll(".asta-webhooks-dmeta > span");
    if (meta[1]) meta[1].textContent = `${ok ? 156 : 912} ms`;
    if (meta[2]) meta[2].textContent = "Just now";
    fire(li, "asta:webhook-retry", { id: detail?.dataset.id, delivery: li.dataset.id, status });
    if (!ok) whSoon(btn);
    else whSoon(detail?.querySelector("h4"));
  }

  function whAsk(detail, open) {
    const confirm = detail.querySelector(".asta-webhooks-confirm");
    const btn = detail.querySelector("[data-asta-webhooks-delete]");
    if (!confirm) return;
    confirm.hidden = !open;
    btn?.setAttribute("aria-expanded", String(open));
    whSoon(open ? confirm.querySelector("[data-asta-webhooks-keep]") : btn);
  }
  function whDelete(root, detail) {
    const item = itemFor(root, detail);
    const li = item?.closest("li");
    const next = (li?.nextElementSibling ?? li?.previousElementSibling)?.querySelector(".asta-webhooks-item");
    fire(root, "asta:webhook-delete", { id: detail.dataset.id });
    li?.remove();
    detail.remove();
    if (next) {
      whSelect(root, next);
      whSoon(next);
    } else whSoon(whCreate(root));
  }

  document.addEventListener("click", (e) => {
    const root = whRoot(e);
    if (!root) return;
    const detail = near(e, ".asta-webhooks-detail");
    const item = near(e, ".asta-webhooks-item");
    if (near(e, "[data-asta-webhooks-create]")) {
      const form = whForm(root);
      if (form && !form.hidden) form.querySelector("input[name=url]")?.focus();
      else whOpen(root);
    } else if (near(e, "[data-asta-webhooks-cancel]")) whClose(root);
    else if (item) whSelect(root, item, true);
    else if (!detail) return;
    else if (near(e, ".asta-webhooks-switch")) whToggle(root, near(e, ".asta-webhooks-switch"));
    else if (near(e, "[data-asta-webhooks-reveal]")) {
      const btn = near(e, "[data-asta-webhooks-reveal]");
      const code = detail.querySelector("[data-secret]");
      const show = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(show));
      btn.querySelector(".asta-btn-label").textContent = show ? "Hide" : "Reveal";
      if (code) {
        code.dataset.masked ??= code.textContent;
        code.textContent = show ? code.dataset.secret : code.dataset.masked;
      }
    } else if (near(e, "[data-asta-webhooks-test]") && !whRemote(near(e, "[data-asta-webhooks-test]"))) whTest(root, near(e, "[data-asta-webhooks-test]"));
    else if (near(e, "[data-asta-webhooks-retry]") && !whRemote(near(e, "[data-asta-webhooks-retry]"))) whRetry(near(e, "[data-asta-webhooks-retry]"));
    else if (near(e, "[data-asta-webhooks-delete]")) whAsk(detail, true);
    else if (near(e, "[data-asta-webhooks-keep]")) whAsk(detail, false);
    else if (near(e, "[data-asta-webhooks-confirm]")) whDelete(root, detail);
  });

  document.addEventListener("change", (e) => {
    if (!whRoot(e)) return;
    const t = el(e);
    const group = t?.closest(".asta-webhooks-group");
    if (!group) return;
    if (t.matches("[data-asta-webhooks-all]")) group.querySelectorAll("input[name=events]").forEach((n) => (n.checked = t.checked));
    whSync(group);
  });

  // Errors show on blur and submit, never while typing; a shown error clears once the value is fixed.
  document.addEventListener("focusout", (e) => {
    const root = whRoot(e);
    const t = el(e);
    if (root && t?.matches("[data-asta-webhooks-form] input[name=url]") && t.value.trim()) whShowUrl(root, t);
  });
  document.addEventListener("input", (e) => {
    const root = whRoot(e);
    const t = el(e);
    if (root && t?.matches("[data-asta-webhooks-form] input[name=url][aria-invalid]") && !whUrlError(root, t.value)) {
      t.removeAttribute("aria-invalid");
      whMsg(msgOf(t), "");
    }
  });

  // Capture phase, so an invalid form never reaches htmx or the browser.
  document.addEventListener(
    "submit",
    (e) => {
      const form = e.target instanceof HTMLFormElement && e.target.matches("[data-asta-webhooks-form]") ? e.target : null;
      const root = form?.closest("[data-asta-webhooks]");
      if (!root) return;
      if (!whCheck(root, form)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (!whRemote(form)) {
        e.preventDefault();
        whDemoCreate(root, form);
      }
    },
    true,
  );

  document.addEventListener("keydown", (e) => {
    const root = whRoot(e);
    if (!root) return;
    if (e.key === "Escape") {
      if (near(e, "[data-asta-webhooks-form]")) {
        e.preventDefault();
        whClose(root);
      } else if (near(e, ".asta-webhooks-confirm")) {
        e.preventDefault();
        whAsk(near(e, ".asta-webhooks-detail"), false);
      }
      return;
    }
    const item = near(e, ".asta-webhooks-item");
    if (!item || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const items = [...root.querySelectorAll(".asta-webhooks-item")];
    const i = items.indexOf(item);
    const n = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : items.length - 1;
    const next = items[Math.max(0, Math.min(items.length - 1, n))];
    e.preventDefault();
    whSelect(root, next);
    next.focus();
  });

  /* ---------- feature-flags ---------- */
  /* ---------- Feature flags ----------
   *   Feature flags  [data-asta-flags data-env="staging" data-url?]: rows keep their state in data-development,
   *             data-staging and data-production ("on 25"). The environment radios [data-asta-flags-env] re-render every
   *             switch, bar, env strip and rollout field. [data-asta-flags-search] and the [data-asta-flags-filter] radios
   *             (all, on, off, stale) hide rows, update [data-count] and show [data-asta-flags-empty]. [data-asta-flags-expand]
   *             opens the row panel. The switch [data-asta-flags-switch] and [data-asta-flags-save] change the current
   *             environment; in production they ask first in .asta-feature-flags-confirm ([data-asta-flags-keep|confirm],
   *             Esc keeps). Changes are optimistic: with data-url asta.js POSTs JSON {key, env, on|rollout|rules} and rolls
   *             back on a non-2xx answer; it always fires "asta:flag-change" {key, env, change, rollback()}. Rules are added
   *             by [data-asta-flags-addrule] and removed by [data-asta-flags-rule-remove]. [data-asta-flags-create|cancel]
   *             open and close the new flag form, checked on submit. Without hx-post or action it adds a row from
   *             <template data-asta-flags-row> and fires "asta:flag-create" {key, name}.
   * Uses near, fire and el from the top of this file. */

  const ffRoot = (e) => near(e, "[data-asta-flags]");
  const ffSoon = (node) => node && requestAnimationFrame(() => node.focus());
  const ffRemote = (n) => !!n && (n.hasAttribute("action") || [...n.attributes].some((a) => /^(hx|data-hx)-(get|post|put|patch|delete)$/.test(a.name)));
  const ffEsc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const FF_ENV = { development: ["Development", "Dev"], staging: ["Staging", "Staging"], production: ["Production", "Prod"] };
  const FF_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const FF_ATTRS = [
    ["Workspace plan", ["is", "is not"], "Growth"],
    ["Email", ["ends with", "is"], "@astabyte.com"],
    ["Country", ["is", "is not"], "ID"],
  ];
  const ffSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  const ffEnv = (root) => root.dataset.env || "staging";
  const ffGet = (row, env) => {
    const [s, n] = (row.dataset[env] || "off 100").split(" ");
    return { on: s === "on", rollout: Math.max(0, Math.min(100, Number(n) || 0)) };
  };
  const ffSet = (row, env, st) => (row.dataset[env] = `${st.on ? "on" : "off"} ${st.rollout}`);
  const ffRules = (row) =>
    [...row.querySelectorAll(".asta-feature-flags-rule")].map((li) => ({ attribute: li.dataset.attribute, operator: li.dataset.operator, value: li.dataset.value }));

  function ffSay(root, msg) {
    const s = root.querySelector("[data-asta-flags-status]");
    if (s) s.textContent = msg;
  }

  // Paint one row for the current environment.
  function ffPaint(row) {
    const root = row.closest("[data-asta-flags]");
    const env = ffEnv(root);
    const { on, rollout } = ffGet(row, env);
    const sw = row.querySelector("[data-asta-flags-switch]");
    if (sw) {
      sw.checked = on;
      sw.setAttribute("aria-label", `${row.dataset.key} in ${FF_ENV[env][0]}`);
    }
    const bar = row.querySelector(".asta-feature-flags-bar > span");
    if (bar) {
      bar.style.setProperty("--value", String(rollout / 100));
      bar.toggleAttribute("data-on", on);
    }
    const text = row.querySelector("[data-asta-flags-amount-text]");
    if (text) text.innerHTML = `${rollout}%${on ? "" : "<span> · off</span>"}`;
    row.querySelectorAll(".asta-feature-flags-envs > [data-env]").forEach((s) => {
      const st = ffGet(row, s.dataset.env);
      s.toggleAttribute("data-on", st.on);
      s.setAttribute("aria-current", String(s.dataset.env === env));
      s.textContent = `${FF_ENV[s.dataset.env][1]} ${st.on ? "on" : "off"}`;
    });
    const label = row.querySelector("[data-env-label]");
    if (label) label.textContent = FF_ENV[env][0];
    ffDraft(row, rollout);
  }

  // Put the rollout fields back to a value and hide Save / Reset.
  function ffDraft(row, n) {
    const amount = row.querySelector(".asta-feature-flags-amount");
    if (!amount) return;
    const range = amount.querySelector("[data-asta-flags-range]");
    const num = amount.querySelector("[data-asta-flags-percent]");
    if (range) {
      range.value = String(n);
      range.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (num) num.value = String(n);
    amount.removeAttribute("data-dirty");
  }

  // Hide rows that don't match the search and filter, then update the counts and the empty state.
  function ffApply(root) {
    const env = ffEnv(root);
    const q = (root.querySelector("[data-asta-flags-search]")?.value || "").trim().toLowerCase();
    const filter = root.querySelector("[data-asta-flags-filter] input:checked")?.value || "all";
    const rows = [...root.querySelectorAll(".asta-feature-flags-row")];
    const counts = { all: 0, on: 0, off: 0, stale: 0 };
    let shown = 0;
    for (const row of rows) {
      const match = !q || row.textContent.toLowerCase().includes(q);
      const on = ffGet(row, env).on;
      const test = { all: true, on, off: !on, stale: row.hasAttribute("data-stale") };
      if (match) for (const k in counts) counts[k] += test[k] ? 1 : 0;
      const show = match && test[filter];
      row.hidden = !show;
      shown += show ? 1 : 0;
    }
    root.querySelectorAll("[data-count]").forEach((c) => (c.textContent = String(counts[c.dataset.count] ?? 0)));
    const empty = root.querySelector("[data-asta-flags-empty]");
    if (empty) {
      const none = rows.length === 0;
      const [title, line] = empty.querySelectorAll("p");
      if (title) title.textContent = none ? "No feature flags yet" : "No flags match";
      if (line) line.textContent = none ? "Create one to ship code dark." : "Try another search or filter.";
      empty.querySelector("[data-asta-flags-clear]")?.toggleAttribute("hidden", none);
      empty.hidden = shown > 0;
    }
  }

  const ffWhat = (row, env, change) =>
    change.rules
      ? `save targeting for ${row.dataset.key}`
      : change.on !== undefined
        ? `turn ${change.on ? "on" : "off"} ${row.dataset.key} in ${FF_ENV[env][0]}`
        : `set ${row.dataset.key} to ${change.rollout}% in ${FF_ENV[env][0]}`;

  // Optimistic save: apply now, put the old state back if the server says no.
  function ffCommit(row, change, before) {
    const root = row.closest("[data-asta-flags]");
    const env = ffEnv(root);
    const key = row.dataset.key;
    const old = before ?? { state: row.dataset[env], rules: row.querySelector(".asta-feature-flags-rules > ul")?.innerHTML };
    if (!change.rules) ffSet(row, env, { ...ffGet(row, env), ...change });
    const err = row.querySelector(".asta-feature-flags-error");
    if (err) err.hidden = true;
    row.setAttribute("data-saving", "");
    ffPaint(row);
    ffApply(root);
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      row.removeAttribute("data-saving");
      if (ok) return ffSay(root, `Saved changes to ${key}.`);
      row.dataset[env] = old.state;
      const ul = row.querySelector(".asta-feature-flags-rules > ul");
      if (change.rules && ul && old.rules !== undefined) ul.innerHTML = old.rules;
      ffPaint(row);
      ffApply(root);
      const msg = `Couldn't ${ffWhat(row, env, change)}. It's back to how it was. Try again.`;
      if (err) {
        err.querySelector("span").textContent = msg;
        err.hidden = false;
      }
      ffSay(root, msg);
    };
    fire(row, "asta:flag-change", { key, env, change, rollback: () => finish(false) });
    const url = root.dataset.url;
    if (!url) return setTimeout(() => finish(true), 400);
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, env, ...change }) })
      .then((r) => finish(r.ok))
      .catch(() => finish(false));
  }

  // Production asks first.
  function ffRequest(row, change) {
    const root = row.closest("[data-asta-flags]");
    if (ffEnv(root) !== "production") return ffCommit(row, change);
    const box = row.querySelector(".asta-feature-flags-confirm");
    if (!box) return ffCommit(row, change);
    const key = row.dataset.key;
    box._ffChange = change;
    box.querySelector("[data-asta-flags-question]").textContent =
      change.on !== undefined ? `Turn ${change.on ? "on" : "off"} ${key} in Production?` : `Set ${key} to ${change.rollout}% in Production?`;
    box.querySelector("[data-asta-flags-confirm]").textContent = change.on !== undefined ? `Turn ${change.on ? "on" : "off"}` : `Set to ${change.rollout}%`;
    box.hidden = false;
    row.querySelector("[data-asta-flags-switch]")?.setAttribute("disabled", "");
    ffSoon(box.querySelector("[data-asta-flags-keep]"));
  }

  function ffSettle(row, go) {
    const box = row.querySelector(".asta-feature-flags-confirm");
    if (!box || box.hidden) return;
    const change = box._ffChange;
    box.hidden = true;
    box._ffChange = null;
    const sw = row.querySelector("[data-asta-flags-switch]");
    sw?.removeAttribute("disabled");
    if (go && change) ffCommit(row, change);
    ffSoon(change && change.rollout !== undefined ? row.querySelector("[data-asta-flags-percent]") : sw);
  }

  function ffAmount(row) {
    const amount = row.querySelector(".asta-feature-flags-amount");
    const num = amount?.querySelector("[data-asta-flags-percent]");
    const n = Math.max(0, Math.min(100, Math.round(Number(num?.value) || 0)));
    const cur = ffGet(row, ffEnv(row.closest("[data-asta-flags]"))).rollout;
    const save = amount?.querySelector("[data-asta-flags-save]");
    if (save) save.textContent = `Save ${n}%`;
    amount?.toggleAttribute("data-dirty", n !== cur);
    return n;
  }

  function ffRuleHtml(a, o, v) {
    return `<li class="asta-feature-flags-rule" data-new data-attribute="${ffEsc(a)}" data-operator="${ffEsc(o)}" data-value="${ffEsc(v)}"><span>${ffEsc(a)} <i>${ffEsc(o)}</i> <code>${ffEsc(v)}</code></span><button type="button" class="asta-btn asta-btn-ghost asta-btn-xs asta-btn-icon" data-asta-flags-rule-remove aria-label="Remove rule ${ffEsc(`${a} ${o} ${v}`)}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg></button></li>`;
  }

  function ffMsg(input, text) {
    const msg = input && document.getElementById(input.getAttribute("aria-describedby") || "");
    if (!input) return;
    input.setAttribute("aria-invalid", String(!!text));
    if (!msg) return;
    msg.toggleAttribute("data-error", !!text);
    if (msg.hasAttribute("data-hint")) msg.hidden = false;
    else msg.hidden = !text;
    msg.querySelector("span").textContent = text || msg.dataset.hint || "";
  }

  function ffCheckKey(root, key) {
    if (!key) return "Enter a key.";
    if (!FF_KEY.test(key)) return "Use lowercase letters, numbers and single dashes, like new-checkout.";
    if ([...root.querySelectorAll(".asta-feature-flags-row")].some((r) => r.dataset.key === key)) return "A flag with this key already exists.";
    return "";
  }

  function ffOpen(root, open) {
    const form = root.querySelector("[data-asta-flags-form]");
    const btn = root.querySelector("[data-asta-flags-create]");
    if (!form) return;
    form.hidden = !open;
    btn?.setAttribute("aria-expanded", String(open));
    if (open) return ffSoon(form.querySelector("[name=name]"));
    form.reset();
    delete form.dataset.touched;
    form.querySelectorAll("input").forEach((i) => ffMsg(i, ""));
    const alert = form.querySelector("[data-asta-flags-alert]");
    if (alert) alert.hidden = true;
    ffSoon(btn);
  }

  document.addEventListener("change", (e) => {
    const root = ffRoot(e);
    if (!root) return;
    const t = el(e);
    if (near(e, "[data-asta-flags-env]") && t.checked) {
      root.dataset.env = t.value;
      root.querySelectorAll(".asta-feature-flags-confirm:not([hidden])").forEach((b) => ffSettle(b.closest(".asta-feature-flags-row"), false));
      root.querySelectorAll(".asta-feature-flags-row").forEach(ffPaint);
      ffApply(root);
      return ffSay(root, `Showing ${FF_ENV[t.value][0]}.`);
    }
    if (near(e, "[data-asta-flags-filter]")) return ffApply(root);
    if (t.matches("[data-asta-flags-switch]")) {
      const row = t.closest(".asta-feature-flags-row");
      const want = t.checked;
      t.checked = !want; // stays put until the change is saved or confirmed
      return ffRequest(row, { on: want });
    }
    if (t.matches("[data-asta-flags-attr]")) {
      const [, ops, ph] = FF_ATTRS[Number(t.value)] || FF_ATTRS[0];
      const form = t.closest("form");
      form.elements.operator.innerHTML = ops.map((o) => `<option>${ffEsc(o)}</option>`).join("");
      form.elements.value.placeholder = `e.g. ${ph}`;
      ffMsg(form.elements.value, "");
    }
  });

  document.addEventListener("input", (e) => {
    const root = ffRoot(e);
    if (!root) return;
    const t = el(e);
    if (t.matches("[data-asta-flags-search]")) return ffApply(root);
    if (t.matches("[data-asta-flags-range]") && e.isTrusted) {
      const row = t.closest(".asta-feature-flags-row");
      row.querySelector("[data-asta-flags-percent]").value = t.value;
      return ffAmount(row);
    }
    if (t.matches("[data-asta-flags-percent]")) return ffAmount(t.closest(".asta-feature-flags-row"));
    const form = t.closest("[data-asta-flags-form]");
    if (!form) return;
    if (t.name === "key") form.dataset.touched = "";
    if (t.name === "name" && !("touched" in form.dataset)) form.elements.key.value = ffSlug(t.value);
  });

  document.addEventListener(
    "blur",
    (e) => {
      const root = ffRoot(e);
      const t = el(e);
      if (!root || !t) return;
      if (t.matches("[data-asta-flags-percent]")) {
        const row = t.closest(".asta-feature-flags-row");
        const n = ffAmount(row);
        t.value = String(n);
        const range = row.querySelector("[data-asta-flags-range]");
        range.value = String(n);
        range.dispatchEvent(new Event("input", { bubbles: true }));
        return;
      }
      const form = t.closest("[data-asta-flags-form]");
      if (form && t.name === "key" && t.value) ffMsg(t, ffCheckKey(root, t.value));
      if (form && t.name === "name" && t.value.trim() && t.getAttribute("aria-invalid") === "true") ffMsg(t, "");
    },
    true,
  );

  document.addEventListener("click", (e) => {
    const root = ffRoot(e);
    if (!root) return;
    const row = near(e, ".asta-feature-flags-row");
    if (near(e, "[data-asta-flags-create]")) return ffOpen(root, root.querySelector("[data-asta-flags-form]")?.hidden ?? false);
    if (near(e, "[data-asta-flags-cancel]")) return ffOpen(root, false);
    if (near(e, "[data-asta-flags-clear]")) {
      const s = root.querySelector("[data-asta-flags-search]");
      if (s) s.value = "";
      const all = root.querySelector("[data-asta-flags-filter] input[value=all]");
      if (all) all.checked = true;
      all?.dispatchEvent(new Event("change", { bubbles: true }));
      ffApply(root);
      return ffSoon(s);
    }
    if (!row) return;
    const expand = near(e, "[data-asta-flags-expand]");
    if (expand) {
      const open = expand.getAttribute("aria-expanded") !== "true";
      expand.setAttribute("aria-expanded", String(open));
      const panel = row.querySelector(".asta-feature-flags-panel");
      if (panel) panel.hidden = !open;
      return;
    }
    if (near(e, "[data-asta-flags-keep]")) return ffSettle(row, false);
    if (near(e, "[data-asta-flags-confirm]")) return ffSettle(row, true);
    if (near(e, "[data-asta-flags-dismiss]")) {
      row.querySelector(".asta-feature-flags-error").hidden = true;
      return ffSoon(row.querySelector("[data-asta-flags-switch]"));
    }
    if (near(e, "[data-asta-flags-save]")) return ffRequest(row, { rollout: ffAmount(row) });
    if (near(e, "[data-asta-flags-reset]")) {
      ffDraft(row, ffGet(row, ffEnv(root)).rollout);
      return ffSoon(row.querySelector("[data-asta-flags-percent]"));
    }
    const remove = near(e, "[data-asta-flags-rule-remove]");
    if (remove) {
      const ul = remove.closest("ul");
      const before = { state: row.dataset[ffEnv(root)], rules: ul.innerHTML };
      const li = remove.closest("li");
      const next = li.nextElementSibling || li.previousElementSibling;
      li.remove();
      ffCommit(row, { rules: ffRules(row) }, before);
      ffSoon(next?.querySelector("button") || row.querySelector("[data-asta-flags-addrule] [name=value]"));
    }
  });

  document.addEventListener("submit", (e) => {
    const root = ffRoot(e);
    if (!root) return;
    const add = near(e, "[data-asta-flags-addrule]");
    if (add) {
      e.preventDefault();
      const row = add.closest(".asta-feature-flags-row");
      const input = add.elements.value;
      const v = input.value.trim();
      const [attr, , ph] = FF_ATTRS[Number(add.elements.attribute.value)] || FF_ATTRS[0];
      if (!v) {
        ffMsg(input, `Enter a value, like ${ph}.`);
        return ffSoon(input);
      }
      ffMsg(input, "");
      const ul = row.querySelector(".asta-feature-flags-rules > ul");
      const before = { state: row.dataset[ffEnv(root)], rules: ul.innerHTML };
      ul.insertAdjacentHTML("beforeend", ffRuleHtml(attr, add.elements.operator.value, v));
      input.value = "";
      ffCommit(row, { rules: ffRules(row) }, before);
      return ffSoon(input);
    }
    const form = near(e, "[data-asta-flags-form]");
    if (!form) return;
    const name = form.elements.name;
    const key = form.elements.key;
    const nameErr = name.value.trim() ? "" : "Give the flag a name.";
    const keyErr = ffCheckKey(root, key.value);
    ffMsg(name, nameErr);
    ffMsg(key, keyErr);
    if (nameErr || keyErr) {
      e.preventDefault();
      return ffSoon(nameErr ? name : key);
    }
    if (ffRemote(form)) return; // the server answers with the new row
    e.preventDefault();
    const tpl = root.querySelector("template[data-asta-flags-row]");
    const list = root.querySelector(".asta-feature-flags-list");
    if (!tpl || !list) {
      form.querySelector("[data-asta-flags-alert]").hidden = false;
      return;
    }
    const k = key.value;
    const n = ffEsc(name.value.trim());
    list.insertAdjacentHTML(
      "afterbegin",
      tpl.innerHTML.replaceAll("__key__", k).replaceAll("__name__", n).replaceAll("__owner__", ffEsc(root.dataset.owner || "You")),
    );
    const row = list.firstElementChild;
    row.setAttribute("data-new", "");
    const s = root.querySelector("[data-asta-flags-search]");
    if (s) s.value = "";
    const all = root.querySelector("[data-asta-flags-filter] input[value=all]");
    if (all) all.checked = true;
    ffPaint(row);
    ffApply(root);
    fire(root, "asta:flag-create", { key: k, name: name.value.trim() });
    ffSay(root, `Flag ${k} created, off everywhere.`);
    ffOpen(root, false);
    ffSoon(row.querySelector("[data-asta-flags-switch]"));
  });

  document.addEventListener("keydown", (e) => {
    const root = ffRoot(e);
    if (!root || e.key !== "Escape") return;
    if (near(e, "[data-asta-flags-form]")) {
      e.preventDefault();
      return ffOpen(root, false);
    }
    const confirm = near(e, ".asta-feature-flags-confirm");
    if (confirm) {
      e.preventDefault();
      ffSettle(confirm.closest(".asta-feature-flags-row"), false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !el(e)?.matches("[data-asta-flags-percent]")) return;
    e.preventDefault();
    const row = near(e, ".asta-feature-flags-row");
    const n = ffAmount(row);
    if (n !== ffGet(row, ffEnv(row.closest("[data-asta-flags]"))).rollout) ffRequest(row, { rollout: n });
  });

  /* ---------- integrations ---------- */
  /* ---------- Integrations ----------
   * [data-asta-integrations]: [data-asta-integrations-search] filters by name and description (Escape clears),
   * [role=tab][data-category] picks a category (arrows, Home, End), [data-asta-integrations-filter] (aria-pressed)
   * keeps connected apps only. Counts, the sr-only heading and the empty state follow.
   * Cards (.asta-integrations-card, data-id, data-connected, data-state):
   *   Connect fires "asta:integration-connect" (cancelable, detail.id, detail.resolve({ account }), detail.reject(msg)).
   *   Call preventDefault() and settle it yourself, or put hx-post on the button and swap the card from the server.
   *   Otherwise it pretends: waits and connects (data-demo-fail on the card fails the first try).
   *   Disconnect asks inline, then fires "asta:integration-disconnect" the same way. Manage fires
   *   "asta:integration-manage" with detail.id. */
  {
    const igEl = (e) => (e.target instanceof Element ? e.target : null);
    const igNear = (e, sel) => igEl(e)?.closest(sel) ?? null;
    const igFire = (node, name, detail, cancelable = false) => node.dispatchEvent(new CustomEvent(name, { bubbles: true, cancelable, detail }));
    const igFocus = (node) => node && requestAnimationFrame(() => node.focus());
    const say = (root, text) => {
      const s = root.querySelector("[data-asta-integrations-status]");
      if (s) s.textContent = text;
    };
    const nameOf = (card) => card.dataset.name || card.querySelector(".asta-integrations-name")?.textContent?.trim() || "App";
    const remote = (btn) => !!btn && [...btn.attributes].some((a) => /^(hx|data-hx)-(post|put|delete|get)$/.test(a.name));

    function filter(root) {
      const input = root.querySelector("[data-asta-integrations-search]");
      const raw = input?.value.trim() ?? "";
      const q = raw.toLowerCase();
      const only = root.querySelector("[data-asta-integrations-filter]")?.getAttribute("aria-pressed") === "true";
      const tab = root.querySelector('[role=tab][aria-selected="true"]')?.dataset.category ?? "all";
      const cards = [...root.querySelectorAll(".asta-integrations-card")];
      const match = (c) => (!q || c.textContent.toLowerCase().includes(q)) && (!only || c.hasAttribute("data-connected"));
      const counts = { all: 0 };
      let shown = 0;
      for (const c of cards) {
        const ok = match(c);
        if (ok) {
          counts.all++;
          counts[c.dataset.category] = (counts[c.dataset.category] ?? 0) + 1;
        }
        const show = ok && (tab === "all" || c.dataset.category === tab);
        c.hidden = !show;
        if (show) shown++;
      }
      root.querySelectorAll("[role=tab][data-category] [data-count]").forEach((n) => (n.textContent = String(counts[n.closest("[role=tab]").dataset.category] ?? 0)));
      const conn = root.querySelector("[data-asta-integrations-filter] .asta-integrations-num");
      if (conn) conn.textContent = String(cards.filter((c) => c.hasAttribute("data-connected")).length);
      root.querySelector("[data-asta-integrations-clear]")?.toggleAttribute("hidden", !raw);
      const tabLabel = root.querySelector('[role=tab][aria-selected="true"]')?.firstChild?.textContent?.trim();
      const heading = root.querySelector("[data-asta-integrations-heading]");
      if (heading) heading.textContent = `${shown} ${shown === 1 ? "integration" : "integrations"}${tab !== "all" && tabLabel ? ` in ${tabLabel}` : ""}${raw ? ` matching ${raw}` : ""}`;
      const empty = root.querySelector(".asta-integrations-empty");
      if (empty) {
        empty.hidden = shown > 0;
        empty.dataset.reason = q ? "search" : only ? "connected" : "none";
        empty.querySelectorAll("[data-slot=query]").forEach((n) => (n.textContent = raw));
      }
    }

    function setState(card, state) {
      if (state) card.dataset.state = state;
      else card.removeAttribute("data-state");
      const btn = card.querySelector("[data-asta-integrations-connect]");
      if (btn) {
        const busy = state === "connecting";
        for (const a of ["aria-busy", "aria-disabled"]) {
          if (busy) btn.setAttribute(a, "true");
          else btn.removeAttribute(a);
        }
      }
    }
    function fail(root, card, message) {
      const p = card.querySelector(".asta-integrations-alert [data-slot=message]");
      const text = message || `Couldn't reach ${nameOf(card)}. Check that you're signed in there, then try again.`;
      if (p) p.textContent = text;
      setState(card, "error");
      say(root, `${nameOf(card)} didn't connect. ${text}`);
      igFocus(card.querySelector("[data-asta-integrations-retry]"));
    }
    function connected(root, card, account) {
      card.setAttribute("data-connected", "");
      if (account) {
        const slot = card.querySelector(".asta-integrations-meta > span");
        if (slot) slot.textContent = ` · ${account}`;
      }
      setState(card, null);
      say(root, `${nameOf(card)} connected.`);
      filter(root);
      igFocus(card.querySelector("[data-asta-integrations-manage]"));
    }
    function disconnected(root, card) {
      card.removeAttribute("data-connected");
      setState(card, null);
      say(root, `${nameOf(card)} disconnected.`);
      filter(root);
      igFocus(card.hidden ? root.querySelector("[data-asta-integrations-heading]") : card.querySelector("[data-asta-integrations-connect]"));
    }

    // Runs one side of the flow: an event a server can take over, htmx, or the demo.
    function run(root, card, kind) {
      const out = kind === "connect";
      const btn = card.querySelector(out ? "[data-asta-integrations-connect]" : "[data-asta-integrations-confirm]");
      setState(card, out ? "connecting" : "disconnecting");
      say(root, `${out ? "Connecting" : "Disconnecting"} ${nameOf(card)}…`);
      if (!out) igFocus(card.querySelector(".asta-integrations-busy button"));
      let settled = false;
      const resolve = (r) => {
        if (settled || !card.isConnected) return;
        settled = true;
        if (out) connected(root, card, r?.account);
        else disconnected(root, card);
      };
      const reject = (msg) => {
        if (settled || !card.isConnected) return;
        settled = true;
        if (out) return fail(root, card, msg);
        fail(root, card, msg || `Couldn't disconnect ${nameOf(card)}. It's still connected. Try again in a moment.`);
      };
      const taken = !igFire(card, `asta:integration-${kind}`, { id: card.dataset.id, resolve, reject }, true);
      if (taken || remote(btn)) return;
      setTimeout(() => {
        if (out && card.hasAttribute("data-demo-fail")) {
          card.removeAttribute("data-demo-fail");
          return reject(card.dataset.demoFail || "");
        }
        resolve();
      }, out ? 900 : 700);
    }

    document.addEventListener("click", (e) => {
      const root = igNear(e, "[data-asta-integrations]");
      if (!root) return;
      const card = igNear(e, ".asta-integrations-card");
      const tab = igNear(e, "[role=tab][data-category]");
      if (tab) {
        root.querySelectorAll("[role=tab][data-category]").forEach((t) => {
          const on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
        });
        root.querySelector("[role=tabpanel]")?.setAttribute("aria-labelledby", tab.id);
        filter(root);
      } else if (igNear(e, "[data-asta-integrations-filter]")) {
        const f = igNear(e, "[data-asta-integrations-filter]");
        f.setAttribute("aria-pressed", String(f.getAttribute("aria-pressed") !== "true"));
        filter(root);
      } else if (igNear(e, "[data-asta-integrations-clear]")) {
        const input = root.querySelector("[data-asta-integrations-search]");
        if (input) input.value = "";
        filter(root);
        say(root, "Search cleared.");
        igFocus(input);
      } else if (igNear(e, "[data-asta-integrations-showall]")) {
        const f = root.querySelector("[data-asta-integrations-filter]");
        f?.setAttribute("aria-pressed", "false");
        filter(root);
        igFocus(f);
      } else if (!card) return;
      else if (igNear(e, "[data-asta-integrations-connect]")) {
        if (card.dataset.state !== "connecting") run(root, card, "connect");
      } else if (igNear(e, "[data-asta-integrations-retry]")) {
        run(root, card, card.hasAttribute("data-connected") ? "disconnect" : "connect");
        if (!card.hasAttribute("data-connected")) igFocus(card.querySelector("[data-asta-integrations-connect]"));
      } else if (igNear(e, "[data-asta-integrations-dismiss]")) {
        setState(card, null);
        igFocus(card.querySelector(card.hasAttribute("data-connected") ? "[data-asta-integrations-disconnect]" : "[data-asta-integrations-connect]"));
      } else if (igNear(e, "[data-asta-integrations-disconnect]")) {
        setState(card, "confirm");
        igFocus(card.querySelector("[data-asta-integrations-keep]"));
      } else if (igNear(e, "[data-asta-integrations-keep]")) {
        setState(card, null);
        igFocus(card.querySelector("[data-asta-integrations-disconnect]"));
      } else if (igNear(e, "[data-asta-integrations-confirm]")) run(root, card, "disconnect");
      else if (igNear(e, "[data-asta-integrations-manage]")) {
        say(root, `Opening ${nameOf(card)} settings.`);
        igFire(card, "asta:integration-manage", { id: card.dataset.id });
      }
    });

    document.addEventListener("input", (e) => {
      const root = igNear(e, "[data-asta-integrations]");
      if (root && igNear(e, "[data-asta-integrations-search]")) filter(root);
    });

    document.addEventListener("keydown", (e) => {
      const root = igNear(e, "[data-asta-integrations]");
      if (!root) return;
      const search = igNear(e, "[data-asta-integrations-search]");
      if (search && e.key === "Escape" && search.value) {
        e.preventDefault();
        search.value = "";
        filter(root);
        say(root, "Search cleared.");
        return;
      }
      if (e.key === "Escape" && igNear(e, ".asta-integrations-confirm")) {
        e.preventDefault();
        const card = igNear(e, ".asta-integrations-card");
        setState(card, null);
        igFocus(card.querySelector("[data-asta-integrations-disconnect]"));
        return;
      }
      const tab = igNear(e, "[role=tab][data-category]");
      if (!tab) return;
      const tabs = [...root.querySelectorAll("[role=tab][data-category]")];
      const i = tabs.indexOf(tab);
      const n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (n < 0) return;
      e.preventDefault();
      tabs[n].click();
      tabs[n].focus();
    });

    // htmx swapped a card or the whole section: recount.
    document.addEventListener("htmx:afterSettle", (e) => {
      const root = igNear(e, "[data-asta-integrations]") ?? (e.target instanceof Element ? e.target.querySelector("[data-asta-integrations]") : null);
      if (root) filter(root);
    });
  }

  /* ---------- status-page ---------- */
  /* ---------- Status page ----------
   * [data-asta-status] (data-today="YYYY-MM-DD", the newest bar's day in UTC):
   *   [data-asta-status-strip] is one tab stop. Arrows move a day, PageUp/PageDown a week, Home/End the ends,
   *   skipping bars hidden by the range or the narrow view. Hover or focus shows .asta-status-page-tip with the date,
   *   uptime and incident from each <i>'s data-s, data-u and data-t. Labels are written on first use.
   *   [data-asta-status-subscribe] checks the email on blur and submit. With hx-post or action it goes to your server
   *   (swap in the .asta-status-page-done markup); without, it waits a moment, shows the done state and fires
   *   "asta:status-subscribe" with detail.email. [data-asta-status-again] brings the form back. */
  {
    const sel = (e, s) => (e.target instanceof Element ? e.target.closest(s) : null);
    const WORD = { "": "Operational", d: "Degraded", x: "Outage", m: "Maintenance", n: "No data" };
    const UPTIME = { "": 100, d: 99.5, x: 97, m: 100 };
    const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
    const bars = (strip) => [...strip.children].filter((n) => n.tagName === "I");
    // Only on key presses and pointer entry, never per frame.
    const visible = (strip) => bars(strip).filter((b) => b.offsetParent !== null);
    const tipOf = (strip) => strip.parentElement?.querySelector(".asta-status-page-tip");

    function info(bar) {
      const s = bar.dataset.s ?? "";
      const all = bars(bar.parentElement);
      const today = Date.parse(`${bar.closest("[data-asta-status]")?.dataset.today ?? ""}T00:00:00Z`);
      const age = all.length - 1 - all.indexOf(bar);
      const date = dayFmt.format(new Date((Number.isNaN(today) ? Date.now() : today) - age * 86_400_000));
      const u = Number(bar.dataset.u ?? UPTIME[s]);
      const pct = u >= 99.995 ? "100%" : `${(Math.floor(u * 100) / 100).toFixed(2)}%`;
      return { date, word: WORD[s] ?? WORD[""], pct: s === "n" ? "" : pct, incident: bar.dataset.t ?? (s === "n" ? "Not tracked yet" : "No incidents") };
    }

    function label(strip) {
      if (strip.dataset.labelled) return;
      strip.dataset.labelled = "";
      const id = strip.id || (strip.id = `asta-sp-${Math.random().toString(36).slice(2, 8)}`);
      bars(strip).forEach((b, i) => {
        const d = info(b);
        b.id ||= `${id}-${i}`;
        b.setAttribute("aria-label", `${d.date}: ${d.word}${d.pct && `, ${d.pct} uptime`}${b.dataset.t ? `, ${b.dataset.t}` : ""}`);
      });
    }

    function show(strip, bar) {
      const tip = tipOf(strip);
      if (!tip) return;
      if (!bar) {
        tip.hidden = true;
        return;
      }
      const d = info(bar);
      const b = document.createElement("b");
      b.textContent = d.date;
      const w = document.createElement("span");
      w.textContent = d.pct ? `${d.word} · ${d.pct} uptime` : d.word;
      const t = document.createElement("span");
      t.textContent = d.incident;
      tip.replaceChildren(b, w, t);
      const vis = visible(strip);
      const frac = vis.indexOf(bar) / Math.max(1, vis.length - 1);
      tip.dataset.align = frac < 0.2 ? "start" : frac > 0.8 ? "end" : "";
      tip.style.left = `${frac < 0.2 ? bar.offsetLeft : frac > 0.8 ? bar.offsetLeft + bar.offsetWidth : bar.offsetLeft + bar.offsetWidth / 2}px`;
      tip.hidden = false;
    }

    function select(strip, bar) {
      bars(strip).forEach((b) => b.setAttribute("aria-selected", String(b === bar)));
      strip.setAttribute("aria-activedescendant", bar.id);
      show(strip, bar);
    }
    const current = (strip) => {
      const vis = visible(strip);
      const on = strip.querySelector('i[aria-selected="true"]');
      return on && vis.includes(on) ? on : vis[vis.length - 1];
    };

    document.addEventListener("focusin", (e) => {
      const strip = sel(e, "[data-asta-status-strip]");
      if (!strip || e.target !== strip) return;
      label(strip);
      const bar = current(strip);
      if (bar) select(strip, bar);
    });
    document.addEventListener("focusout", (e) => {
      const strip = sel(e, "[data-asta-status-strip]");
      if (strip && e.target === strip && !strip.hasAttribute("data-hover")) show(strip, null);
      const input = sel(e, "[data-asta-status-subscribe] input[type=email]");
      if (input?.value) check(input);
    });
    document.addEventListener("keydown", (e) => {
      const strip = sel(e, "[data-asta-status-strip]");
      if (!strip || e.target !== strip) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[e.key];
      if (!step && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      const vis = visible(strip);
      const at = vis.indexOf(current(strip));
      const next = step ? Math.min(Math.max(at + step, 0), vis.length - 1) : e.key === "Home" ? 0 : vis.length - 1;
      strip.removeAttribute("data-hover");
      vis.forEach((b) => b.removeAttribute("data-shown"));
      if (vis[next]) select(strip, vis[next]);
    });
    document.addEventListener("pointerover", (e) => {
      const bar = sel(e, "[data-asta-status-strip] > i");
      if (!bar) return;
      const strip = bar.parentElement;
      label(strip);
      strip.setAttribute("data-hover", "");
      strip.querySelector("i[data-shown]")?.removeAttribute("data-shown");
      bar.setAttribute("data-shown", "");
      show(strip, bar);
    });
    document.addEventListener(
      "pointerleave",
      (e) => {
        if (!(e.target instanceof Element) || !e.target.matches("[data-asta-status-strip]")) return;
        const strip = e.target;
        strip.removeAttribute("data-hover");
        strip.querySelector("i[data-shown]")?.removeAttribute("data-shown");
        show(strip, document.activeElement === strip ? current(strip) : null);
      },
      true,
    );

    // Subscribe. The hint line keeps its texts in data-hint, data-error-empty, data-error-invalid and data-error-failed.
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function say(msg, key) {
      if (!msg) return;
      msg.toggleAttribute("data-error", key !== "hint");
      const text = msg.querySelector("span:last-child") ?? msg;
      text.textContent = msg.dataset[key === "hint" ? "hint" : `error${key[0].toUpperCase()}${key.slice(1)}`] ?? "";
    }
    function check(input) {
      const v = input.value.trim();
      const bad = !v ? "empty" : EMAIL.test(v) ? null : "invalid";
      if (bad) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      say(document.getElementById(input.getAttribute("aria-describedby")), bad ?? "hint");
      return !bad;
    }

    document.addEventListener("input", (e) => {
      const input = sel(e, "[data-asta-status-subscribe] input[type=email]");
      if (input?.getAttribute("aria-invalid") === "true" && EMAIL.test(input.value.trim())) check(input);
    });

    // Capture phase, so an invalid address never reaches htmx or the browser.
    document.addEventListener(
      "submit",
      (e) => {
        const form = e.target instanceof HTMLFormElement && e.target.matches("[data-asta-status-subscribe]") ? e.target : null;
        const input = form?.querySelector("input[type=email]");
        if (!input) return;
        if (!check(input)) {
          e.preventDefault();
          e.stopPropagation();
          input.focus();
          return;
        }
        const remote = form.hasAttribute("action") || [...form.attributes].some((a) => /^(hx|data-hx)-(post|put)$/.test(a.name));
        if (remote) return;
        e.preventDefault();
        const btn = form.querySelector("[type=submit]");
        const idle = btn?.textContent;
        if (btn) {
          btn.disabled = true;
          btn.setAttribute("aria-busy", "true");
          btn.textContent = btn.dataset.busy ?? "Subscribing…";
        }
        const email = input.value.trim();
        setTimeout(() => {
          if (btn) {
            btn.disabled = false;
            btn.removeAttribute("aria-busy");
            btn.textContent = idle;
          }
          const done = form.parentElement?.querySelector(".asta-status-page-done");
          if (done) {
            done.querySelectorAll("[data-slot=email]").forEach((n) => (n.textContent = email));
            form.hidden = true;
            done.hidden = false;
          }
          const live = form.parentElement?.querySelector("[data-asta-status-live]");
          if (live) live.textContent = `Subscribed. We sent a confirmation link to ${email}.`;
          form.dispatchEvent(new CustomEvent("asta:status-subscribe", { bubbles: true, detail: { email } }));
        }, 700);
      },
      true,
    );

    document.addEventListener("click", (e) => {
      const again = sel(e, "[data-asta-status-again]");
      const done = again?.closest(".asta-status-page-done");
      const form = done?.parentElement?.querySelector("[data-asta-status-subscribe]");
      if (!form) return;
      done.hidden = true;
      form.hidden = false;
      form.reset();
      const input = form.querySelector("input[type=email]");
      if (input) {
        input.removeAttribute("aria-invalid");
        say(document.getElementById(input.getAttribute("aria-describedby")), "hint");
        requestAnimationFrame(() => input.focus());
      }
    });
  }

  /* ---------- what's new ---------- */
  /* ---------- Changelog ----------
   * [data-asta-whats-new] (data-page-size): [data-asta-whats-new-tag] buttons and the [data-asta-whats-new-search]
   * field filter entries by data-tags and text. .asta-whats-new-more expands a long entry. .asta-whats-new-react
   * toggles a thumbs-up and fires "asta:whats-new-react" with detail.id and detail.reacted.
   * [data-asta-whats-new-read] clears data-unread and fires "asta:whats-new-read" with detail.ids.
   * [data-asta-whats-new-load] reveals the next li[data-later] entries, or fires "asta:whats-new-more" when none are
   * left (answer it with hx-get + hx-swap="beforeend" on the list).
   * [data-asta-whats-new-pop]: the .asta-whats-new-trigger opens the panel; Esc, an outside click or tabbing away
   * closes it and focus goes back to the trigger.
   * Uses near() and fire() from the top of this file. */

  const clRoot = (e) => near(e, "[data-asta-whats-new]");
  const clFocus = (node) => node && requestAnimationFrame(() => node.focus());
  const clEntries = (root) => [...root.querySelectorAll(".asta-whats-new-entry")];

  function clApply(root) {
    const tag = root.querySelector("[data-asta-whats-new-tag][aria-pressed=true]")?.dataset.astaChangelogTag ?? "all";
    const q = (root.querySelector("[data-asta-whats-new-search]")?.value ?? "").trim().toLowerCase();
    let shown = 0;
    for (const li of clEntries(root)) {
      const ok = (tag === "all" || (li.dataset.tags ?? "").split(" ").includes(tag)) && (!q || li.textContent.toLowerCase().includes(q));
      li.hidden = !ok || li.hasAttribute("data-later");
      if (ok) shown++;
    }
    const none = root.querySelector(".asta-whats-new-nomatch");
    if (none) {
      none.hidden = shown > 0;
      const text = none.querySelector("[data-slot=query]");
      if (text) text.textContent = q ? `No updates match “${q}”` : "No updates with this tag yet";
    }
    const load = root.querySelector(".asta-whats-new-loadmore");
    if (load) load.hidden = shown === 0 || ((tag !== "all" || q) && !clEntries(root).some((li) => li.hasAttribute("data-later")));
    const live = root.querySelector("[data-asta-whats-new-status]");
    if (live) live.textContent = `${shown} ${shown === 1 ? "update" : "updates"}`;
  }

  // Marks read everywhere on the page, so a header popover and the full list stay in step.
  function clMarkRead(scope) {
    const all = [...document.querySelectorAll("[data-asta-whats-new], [data-asta-whats-new-pop]")];
    const items = [...scope.querySelectorAll("[data-unread]")];
    all.forEach((r) => {
      r.querySelectorAll("[data-unread]").forEach((n) => n.removeAttribute("data-unread"));
      r.querySelectorAll("[data-asta-whats-new-read], .asta-whats-new-count, .asta-whats-new-badge").forEach((n) => (n.hidden = true));
    });
    const live = scope.querySelector("[data-asta-whats-new-status]");
    if (live) live.textContent = `${items.length} ${items.length === 1 ? "update" : "updates"} marked as read.`;
    fire(scope, "asta:whats-new-read", { ids: items.map((n) => n.dataset.id).filter(Boolean) });
  }

  function clLoad(root, btn) {
    const size = Number(root.dataset.pageSize) || 4;
    const later = clEntries(root).filter((li) => li.hasAttribute("data-later")).slice(0, size);
    if (!later.length) return fire(root, "asta:whats-new-more", {});
    later.forEach((li) => li.removeAttribute("data-later"));
    clApply(root);
    clFocus(later.find((li) => !li.hidden)?.querySelector(".asta-whats-new-entry-title"));
    if (!clEntries(root).some((li) => li.hasAttribute("data-later")) && !btn.hasAttribute("hx-get")) btn.closest(".asta-whats-new-loadmore").hidden = true;
  }

  function clPop(pop, open, focus = true) {
    const trigger = pop.querySelector(".asta-whats-new-trigger");
    const panel = pop.querySelector(".asta-whats-new-panel");
    if (!trigger || !panel || panel.hidden === !open) return;
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) clFocus(panel);
    else if (focus) clFocus(trigger);
  }

  document.addEventListener("click", (e) => {
    const pop = near(e, "[data-asta-whats-new-pop]");
    document.querySelectorAll("[data-asta-whats-new-pop]").forEach((p) => p !== pop && clPop(p, false, false));
    if (pop) {
      if (near(e, ".asta-whats-new-trigger")) clPop(pop, pop.querySelector(".asta-whats-new-panel")?.hidden ?? false);
      else if (near(e, "[data-asta-whats-new-read]")) {
        clMarkRead(pop);
        clFocus(pop.querySelector(".asta-whats-new-panel"));
      }
      return;
    }
    const root = clRoot(e);
    if (!root) return;
    const filter = near(e, "[data-asta-whats-new-tag]");
    const more = near(e, ".asta-whats-new-more");
    const react = near(e, ".asta-whats-new-react");
    if (filter) {
      root.querySelectorAll("[data-asta-whats-new-tag]").forEach((b) => b.setAttribute("aria-pressed", String(b === filter)));
      clApply(root);
    } else if (more) {
      const open = more.getAttribute("aria-expanded") !== "true";
      more.setAttribute("aria-expanded", String(open));
      const rest = document.getElementById(more.getAttribute("aria-controls"));
      if (rest) rest.hidden = !open;
    } else if (react) {
      const on = react.getAttribute("aria-pressed") !== "true";
      const n = react.querySelector("[data-slot=count]");
      const count = Math.max(0, Number(n?.textContent || 0) + (on ? 1 : -1));
      react.setAttribute("aria-pressed", String(on));
      if (n) n.textContent = String(count);
      react.setAttribute("aria-label", `Helpful, ${count} ${count === 1 ? "person" : "people"}`);
      fire(react, "asta:whats-new-react", { id: react.closest("[data-id]")?.dataset.id, reacted: on });
    } else if (near(e, "[data-asta-whats-new-read]")) {
      clMarkRead(root);
      clFocus(root.querySelector(".asta-whats-new-title"));
    } else if (near(e, "[data-asta-whats-new-clear]")) {
      root.querySelectorAll("[data-asta-whats-new-tag]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.astaChangelogTag === "all")));
      const field = root.querySelector("[data-asta-whats-new-search]");
      if (field) field.value = "";
      clApply(root);
      clFocus(field);
    } else if (near(e, "[data-asta-whats-new-load]")) clLoad(root, near(e, "[data-asta-whats-new-load]"));
  });

  document.addEventListener("input", (e) => {
    const root = clRoot(e);
    if (root && e.target.matches?.("[data-asta-whats-new-search]")) clApply(root);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const pop = near(e, "[data-asta-whats-new-pop]");
    if (pop && !pop.querySelector(".asta-whats-new-panel")?.hidden) {
      e.preventDefault();
      clPop(pop, false);
      return;
    }
    const field = near(e, "[data-asta-whats-new-search]");
    if (field?.value) {
      e.preventDefault();
      field.value = "";
      clApply(clRoot(e));
    }
  });

  // Tabbing out of the popover closes it without pulling focus back.
  document.addEventListener("focusout", (e) => {
    const pop = near(e, "[data-asta-whats-new-pop]");
    if (pop && e.relatedTarget instanceof Node && !pop.contains(e.relatedTarget)) clPop(pop, false, false);
  });

  /* ---------- cancel-flow ---------- */
  /* ---------- Cancel subscription ----------
   * [data-asta-cancel]: [data-asta-cancel-next] checks a reason is picked and shows the offer named by the radio's
   * data-offer. [data-asta-cancel-back|continue] move between steps. [data-asta-cancel-accept|confirm|resubscribe|export]
   * fire the cancelable "asta:cancel-accept", "asta:cancel", "asta:cancel-resubscribe" and "asta:cancel-export" with
   * detail.done(ok). Unhandled, the demo waits a moment and succeeds. [data-asta-cancel-keep] fires "asta:cancel-keep".
   * Uses near() and fire() from the shared helpers above. Block-scoped so its names stay local. */
  {
    const ORDER = ["reason", "offer", "confirm", "done"];
    const cfFocus = (node) => node && requestAnimationFrame(() => node.focus());
    const cfPanels = (root) => [...root.querySelectorAll(".asta-cancel-flow-panel")];
    const cfPanel = (root) => cfPanels(root).find((p) => !p.hidden);
    const cfSay = (root, text) => {
      const s = root.querySelector("[data-asta-cancel-status]");
      if (s) s.textContent = text;
    };

    function cfChoice(root) {
      const r = root.querySelector("input[name=reason]:checked");
      const detail = root.querySelector(".asta-cancel-flow-other textarea")?.value.trim();
      const months = Number(root.querySelector("select[name=months]")?.value) || 1;
      return { reason: r?.value ?? "", offer: r?.dataset.offer ?? "talk", months, ...(r?.value === "other" && detail ? { detail } : {}) };
    }

    // Show one panel, sync the step list and land focus on the new heading.
    function cfShow(root, name, dir = "next") {
      root.querySelector(".asta-cancel-flow-stage")?.setAttribute("data-dir", dir);
      cfPanels(root).forEach((p) => (p.hidden = p.dataset.panel !== name));
      const step = ORDER.includes(name) ? name : "done";
      const at = ORDER.indexOf(step);
      root.querySelectorAll(".asta-cancel-flow-steps > li").forEach((li, i) => {
        const state = i < at || (step === "done" && i === at) ? "done" : i === at ? "current" : "todo";
        li.dataset.state = state;
        if (i === at) li.setAttribute("aria-current", "step");
        else li.removeAttribute("aria-current");
        const sr = li.querySelector("[data-slot=state]");
        if (sr) sr.textContent = state === "done" ? ", completed" : state === "current" ? ", current step" : "";
      });
      root.querySelectorAll(".asta-cancel-flow-alert").forEach((a) => (a.hidden = true));
      cfFocus(cfPanel(root)?.querySelector(".asta-cancel-flow-heading"));
    }

    // The offer panel shows the block for the picked reason and borrows its heading and accept label.
    function cfOffer(root) {
      const { offer } = cfChoice(root);
      const panel = root.querySelector('[data-panel="offer"]');
      if (!panel) return;
      let shown = null;
      panel.querySelectorAll("[data-offer-panel]").forEach((o) => {
        o.hidden = o.dataset.offerPanel !== offer;
        if (!o.hidden) shown = o;
      });
      const heading = panel.querySelector(".asta-cancel-flow-heading");
      if (shown && heading) heading.textContent = shown.dataset.title || heading.textContent;
      const label = panel.querySelector("[data-asta-cancel-accept] .asta-btn-label");
      if (shown && label) label.textContent = shown.dataset.accept || label.textContent;
    }

    function cfMsg(root, on) {
      const msg = root.querySelector(".asta-cancel-flow-msg");
      if (!msg) return;
      msg.toggleAttribute("data-error", on);
      const text = msg.querySelector("span:last-child");
      if (text) text.textContent = on ? msg.dataset.errorText : msg.dataset.hint;
    }

    // Busy button, the rest of the panel disabled, then hand done(ok) to whoever handles the event.
    function cfRun(root, btn, name, then) {
      const panel = cfPanel(root);
      const buttons = [...(panel?.querySelectorAll("button") ?? [])];
      const alert = panel?.querySelector(".asta-cancel-flow-alert");
      if (alert) alert.hidden = true;
      btn.setAttribute("aria-busy", "true");
      buttons.forEach((b) => (b.disabled = true));
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        btn.removeAttribute("aria-busy");
        buttons.forEach((b) => (b.disabled = false));
        if (ok !== false) return then();
        if (alert) alert.hidden = false;
        cfFocus(btn);
      };
      const ev = new CustomEvent(name, { bubbles: true, cancelable: true, detail: { ...cfChoice(root), done } });
      root.dispatchEvent(ev);
      if (!ev.defaultPrevented) setTimeout(() => done(true), 800);
    }

    document.addEventListener("click", (e) => {
      const root = near(e, "[data-asta-cancel]");
      if (!root) return;
      const btn = near(e, "button");
      if (!btn || btn.disabled) return;
      const at = cfPanel(root)?.dataset.panel;
      if (btn.matches("[data-asta-cancel-next]")) {
        if (!cfChoice(root).reason) {
          cfMsg(root, true);
          cfSay(root, "Pick a reason to continue.");
          root.querySelector("input[name=reason]")?.focus();
          return;
        }
        cfOffer(root);
        cfShow(root, "offer");
      } else if (btn.matches("[data-asta-cancel-back]")) cfShow(root, at === "confirm" ? "offer" : "reason", "back");
      else if (btn.matches("[data-asta-cancel-continue]")) cfShow(root, "confirm");
      else if (btn.matches("[data-asta-cancel-keep]")) fire(root, "asta:cancel-keep", cfChoice(root));
      else if (btn.matches("[data-asta-cancel-accept]"))
        cfRun(root, btn, "asta:cancel-accept", () => {
          const { offer, months } = cfChoice(root);
          root.querySelectorAll('[data-panel="kept-pause"] [data-slot=months]').forEach((n) => (n.textContent = `${months} ${months === 1 ? "month" : "months"}`));
          cfShow(root, `kept-${offer}`);
        });
      else if (btn.matches("[data-asta-cancel-confirm]")) cfRun(root, btn, "asta:cancel", () => cfShow(root, "done"));
      else if (btn.matches("[data-asta-cancel-resubscribe]")) cfRun(root, btn, "asta:cancel-resubscribe", () => cfShow(root, "back"));
      else if (btn.matches("[data-asta-cancel-export]"))
        cfRun(root, btn, "asta:cancel-export", () => {
          const label = btn.querySelector(".asta-btn-label");
          if (label && btn.dataset.doneLabel) label.textContent = btn.dataset.doneLabel;
          btn.disabled = true;
          const note = cfPanel(root)?.querySelector("small[data-done-text]");
          if (note) note.textContent = note.dataset.doneText;
          cfSay(root, "Export started. We'll email you a download link.");
        });
    });

    // Picking a reason clears the error.
    document.addEventListener("change", (e) => {
      const root = near(e, "[data-asta-cancel]");
      if (root && e.target instanceof HTMLInputElement && e.target.name === "reason") cfMsg(root, false);
    });
  }
})();
