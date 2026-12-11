/* Astabyte UI runtime for the HTML + CSS layer. One small script, no dependencies.
 * Everything is wired with event delegation on document, so markup swapped in by htmx works without re-init.
 *   Dialog  <dialog class="asta-dialog">, opened by [data-asta-open="id"], closed by [data-asta-close]
 *   Toast   asta.toast({ title, description, tone, duration, action: { label, href | event, detail } }),
 *           HX-Trigger "asta:toast", <template data-asta-toast>
 *   Tabs    [data-asta-tabs] with [role=tab][aria-controls] and [role=tabpanel]
 *   Menu    [data-asta-menu] with [data-asta-menu-trigger] and [role=menu] holding [role=menuitem]
 */
(() => {
  if (window.asta) return;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const byId = (id) => (id ? document.getElementById(id) : null);

  /* ---------- Dialog ---------- */

  function open(d) {
    if (d && !d.open) d.showModal();
  }
  function close(d) {
    if (!d || !d.open || d.dataset.closing) return;
    // Let the CSS exit transition run before the dialog leaves the top layer.
    if (reduce()) return d.close();
    d.dataset.closing = "";
    const done = () => {
      delete d.dataset.closing;
      d.close();
    };
    const t = setTimeout(done, 320);
    d.addEventListener("transitionend", function end(e) {
      if (e.target !== d || e.propertyName !== "opacity") return;
      d.removeEventListener("transitionend", end);
      clearTimeout(t);
      done();
    });
  }

  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    const opener = t.closest("[data-asta-open]");
    if (opener) {
      e.preventDefault();
      open(byId(opener.getAttribute("data-asta-open")));
      return;
    }
    const closer = t.closest("[data-asta-close]");
    if (closer) {
      close(closer.closest("dialog"));
      return;
    }
    // A click on the backdrop lands on the <dialog> itself, outside the panel's box.
    if (t.matches("dialog.asta-dialog[open]")) {
      const r = t.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(t);
    }
  });
  document.addEventListener(
    "cancel",
    (e) => {
      if (e.target.matches?.("dialog.asta-dialog")) {
        e.preventDefault();
        close(e.target);
      }
    },
    true,
  );
  document.addEventListener("asta:open", (e) => open(byId(e.detail?.id)));
  document.addEventListener("asta:close", (e) => close(byId(e.detail?.id)));

  /* ---------- Toast ---------- */

  const TONE = {
    success: { color: "var(--brand)", on: "var(--on-brand)", path: "M4.5 8.5l2.2 2.2L11.5 5.5" },
    error: { color: "color-mix(in srgb, var(--ink) 14%, transparent)", on: "var(--ink)", path: "M8 4.5v4M8 11h.01" },
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // The pile sits bottom right, toasts tucked behind each other. Hover, focus or a tap opens it (a tap keeps it
  // open) and pauses every timer, and so does a hidden tab. Escape or a press outside closes it. Swipe a toast
  // sideways to dismiss it. Three show when closed, five when open; the rest wait behind.
  const MAX = 3;
  const OPEN_MAX = 5;
  const GAP = 8;
  let fanned = false;
  let list = null;
  let bar = null;
  let cover = null;

  function stack() {
    if (list?.isConnected) return list;
    fanned = false;
    const section = document.createElement("section");
    section.id = "asta-toasts";
    section.setAttribute("aria-label", "Notifications");
    section.className = "fixed bottom-4 left-4 right-4 z-[60] sm:left-auto sm:w-[350px]";
    list = document.createElement("ol");
    list.setAttribute("aria-live", "polite");
    list.className = "relative";
    // Covers the gaps while open, so moving between toasts never closes the pile.
    cover = document.createElement("div");
    cover.className = "absolute inset-x-0 bottom-0";
    cover.hidden = true;
    const small = "asta-btn asta-btn-outline asta-btn-sm";
    bar = document.createElement("div");
    bar.className = "asta-toast-bar absolute bottom-0 right-0 flex gap-1.5";
    bar.innerHTML = `<button type="button" class="${small}">Show less</button><button type="button" class="${small}">Clear all</button>`;
    bar.inert = true;
    bar.children[0].addEventListener("click", () => fan(false));
    bar.children[1].addEventListener("click", () => {
      live().forEach((li, i) => setTimeout(() => leave(li, "right"), Math.min(i, OPEN_MAX) * 40));
      fan(false);
    });
    section.append(cover, list, bar);
    section.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && fan(true));
    section.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && !section.contains(document.activeElement) && fan(false));
    section.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && fan(true));
    section.addEventListener("focusout", (e) => section.contains(e.relatedTarget) || fan(false));
    document.body.append(section);
    return list;
  }

  // On document and once: htmx can swap the whole body, and the pile is then built again.
  document.addEventListener("pointerdown", (e) => e.target.closest?.("#asta-toasts") || fan(false));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || !fanned) return;
    const li = document.activeElement?.closest("#asta-toasts li");
    if (li) leave(li, "down");
    else fan(false);
  });
  document.addEventListener("visibilitychange", () => live().forEach((li) => (document.hidden ? pause(li) : run(li))));

  const live = () => (list ? [...list.children].filter((li) => !li.dataset.leaving) : []); // newest first, so Tab goes front to back

  function fan(on) {
    if (fanned === on || (on && !live().length)) return;
    if (on) for (const li of live()) pause(li);
    fanned = on;
    if (!on) for (const li of live()) run(li);
    layout();
  }

  function place(li, dx = 0) {
    const ty = !li._shown ? 32 : li.dataset.leaving === "down" ? li._y + 12 : li._y;
    li.style.transform = `translate3d(${dx}px, ${ty}px, 0) scale(${li._shown ? li._scale : 0.96})`;
  }

  function layout() {
    const items = live();
    const front = items[0]?.firstElementChild.offsetHeight;
    const limit = fanned ? OPEN_MAX : MAX;
    let above = 0;
    let tall = 0;
    items.forEach((li, i) => {
      const tucked = !fanned && i > 0;
      li._y = i === 0 ? 0 : fanned ? -above : -i * 11;
      li._scale = tucked ? 1 - i * 0.05 : 1;
      above += li.firstElementChild.offsetHeight + GAP;
      if (i < limit) tall = above;
      li.style.zIndex = String(100 - i);
      li.style.height = tucked ? `${front}px` : "";
      li.firstElementChild.style.opacity = tucked ? "0" : "";
      const off = !li._shown || i >= limit;
      li.style.opacity = off ? "0" : "";
      li.style.pointerEvents = off ? "none" : "";
      li.inert = off || tucked;
      place(li);
    });
    if (!items.length) fanned = false;
    const many = fanned && items.length > 1;
    cover.hidden = !fanned;
    cover.style.height = `${tall + (many ? 40 : 0)}px`;
    bar.inert = !many;
    bar.style.opacity = many ? "1" : "0";
    bar.style.transform = `translate3d(0, ${many ? -tall : -24}px, 0)`;
  }

  function run(li) {
    clearTimeout(li._timer);
    if (fanned || document.hidden || li.dataset.leaving) return;
    li._start = Date.now();
    li._timer = setTimeout(() => leave(li, "down"), li._left);
  }
  function pause(li) {
    clearTimeout(li._timer);
    if (fanned || !li._start) return;
    li._left = Math.max(800, li._left - (Date.now() - li._start));
  }

  function toast(t) {
    if (!t || !t.title) return;
    const tone = TONE[t.tone];
    const li = document.createElement("li");
    li.className =
      "asta-toast absolute bottom-0 left-0 right-0 origin-bottom touch-pan-y select-none overflow-hidden rounded-xl bg-paper shadow-[inset_0_1px_0_var(--highlight),0_0_0_1px_color-mix(in_srgb,var(--ink)_9%,transparent),0_2px_4px_rgb(0_0_0/0.06),0_16px_36px_-14px_rgb(0_0_0/0.38)]";
    const a = t.action;
    const safe = (u) => /^(https?:\/\/|\/(?!\/)|\.{0,2}\/|\?|#)/i.test(String(u ?? ""));
    const action = a?.label
      ? a.href && safe(a.href)
        ? `<a href="${esc(a.href)}" data-asta-toast-action class="flex h-7 shrink-0 items-center rounded-lg bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] px-2.5 text-[12px] font-medium text-brand outline-none transition-colors hover:bg-[color-mix(in_srgb,var(--brand)_20%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50">${esc(a.label)}</a>`
        : `<button type="button" data-asta-toast-action class="h-7 shrink-0 rounded-lg bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] px-2.5 text-[12px] font-medium text-brand outline-none transition-colors hover:bg-[color-mix(in_srgb,var(--brand)_20%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50">${esc(a.label)}</button>`
      : `<button type="button" data-asta-toast-close aria-label="Dismiss" class="-my-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-mute outline-none transition-colors hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"><svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg></button>`;
    li.innerHTML = `<div class="flex items-start gap-3 p-3.5 pr-3 transition-opacity">${
      tone
        ? `<span class="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style="background:${tone.color};color:${tone.on}"><svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${tone.path}"/></svg></span>`
        : ""
    }<div class="min-w-0 flex-1"><p class="text-[13.5px] font-medium leading-5 tracking-[-0.01em] text-ink">${esc(t.title)}</p>${
      t.description ? `<p class="mt-0.5 text-[12.5px] leading-snug text-mute">${esc(t.description)}</p>` : ""
    }</div>${action}</div>`;

    li._left = t.duration || 4000;
    li._scale = 1;
    li._y = 0;
    stack().prepend(li);
    layout();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        li._shown = true;
        layout();
      }),
    );
    run(li);

    li.querySelector("[data-asta-toast-close]")?.addEventListener("click", () => leave(li, "down"));
    li.querySelector("[data-asta-toast-action]")?.addEventListener("click", () => {
      // An action names an event (dispatched on document, with the toast's data) or a link.
      if (a.event) document.dispatchEvent(new CustomEvent(a.event, { detail: a.detail ?? null, bubbles: true }));
      leave(li, "down");
    });

    // Swipe sideways to dismiss.
    let drag = null;
    li.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      li.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, t: Date.now() };
      li.style.transition = "none";
    });
    li.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      place(li, dx);
      li.style.opacity = String(1 - Math.min(0.7, Math.abs(dx) / 260));
    });
    const drop = (e, cancel) => {
      if (!drag) return;
      const dx = cancel ? 0 : e.clientX - drag.x;
      const v = Math.abs(dx) / Math.max(1, Date.now() - drag.t);
      drag = null;
      li.style.transition = "";
      if (Math.abs(dx) > 90 || (Math.abs(dx) > 12 && v > 0.6)) leave(li, dx < 0 ? "left" : "right");
      else {
        layout();
        if (!cancel && Math.abs(dx) < 6) fan(true);
      }
    };
    li.addEventListener("pointerup", (e) => drop(e, false));
    li.addEventListener("pointercancel", (e) => drop(e, true));
  }

  function leave(li, dir = "down") {
    if (!li || li.dataset.leaving) return;
    clearTimeout(li._timer);
    // A keyboard user keeps their place: focus moves to the next toast.
    if (li.contains(document.activeElement)) live().find((x) => x !== li && !x.inert)?.querySelector("button, a")?.focus();
    li.dataset.leaving = dir;
    li.inert = true;
    li.style.opacity = "0";
    li.style.pointerEvents = "none";
    place(li, dir === "left" ? -380 : dir === "right" ? 380 : 0);
    layout();
    setTimeout(() => li.remove(), reduce() ? 0 : 200);
  }

  // htmx hands a non-object HX-Trigger value over as { value }, so a list of toasts arrives wrapped.
  const toasts = (d) => {
    if (d && !d.title && d.value !== undefined) d = d.value;
    (Array.isArray(d) ? d : [d]).forEach(toast);
  };
  document.addEventListener("asta:toast", (e) => toasts(e.detail));

  /* ---------- Tabs ---------- */

  // A shown panel gets "asta:show", so hx-trigger="asta:show once" loads it lazily.
  function select(tab, focus) {
    const root = tab.closest("[data-asta-tabs]");
    if (!root) return;
    for (const t of root.querySelectorAll('[role="tab"]')) {
      if (t.closest("[data-asta-tabs]") !== root) continue;
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = byId(t.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !on;
        if (on) panel.dispatchEvent(new CustomEvent("asta:show", { bubbles: true }));
      }
    }
    if (focus) tab.focus();
    slide(tab.closest('[role="tablist"]'), true);
    root.dispatchEvent(new CustomEvent("asta:tab", { bubbles: true, detail: { tab } }));
  }

  // The indicator moves with transform only. Its width is set once per change, and a scaleX from the old width
  // to the new one (FLIP) hides the jump.
  function slide(list, animate) {
    const bar = list?.querySelector(":scope > [data-asta-tab-indicator]");
    const tab = list?.querySelector('[role="tab"][aria-selected="true"]');
    if (!bar || !tab) return;
    const x = tab.offsetLeft;
    const w = tab.offsetWidth;
    const px = parseFloat(bar.dataset.x ?? "");
    const pw = parseFloat(bar.dataset.w ?? "");
    bar.dataset.x = x;
    bar.dataset.w = w;
    bar.style.width = `${w}px`;
    if (!animate || reduce() || !pw || (px === x && pw === w)) {
      bar.style.transition = "none";
      bar.style.transform = `translateX(${x}px)`;
      bar.style.opacity = "1";
      void bar.offsetWidth;
      bar.style.transition = "";
      return;
    }
    bar.style.transition = "none";
    bar.style.transform = `translateX(${px}px) scaleX(${pw / w})`;
    void bar.offsetWidth;
    bar.style.transition = "";
    bar.style.transform = `translateX(${x}px)`;
  }

  // Re-measure when a tab list or a tab changes size (layout, fonts), never per frame.
  const sized = new ResizeObserver((entries) => {
    const lists = new Set(entries.map((e) => e.target.closest('[role="tablist"]')));
    for (const list of lists) slide(list, false);
  });
  function watchTabs(el) {
    for (const bar of el.querySelectorAll("[data-asta-tab-indicator]")) {
      const list = bar.parentElement;
      if (list.dataset.astaWatched !== undefined) continue;
      list.dataset.astaWatched = "";
      sized.observe(list);
      for (const t of list.querySelectorAll('[role="tab"]')) sized.observe(t);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => watchTabs(document));
  else watchTabs(document);
  document.addEventListener("htmx:afterSettle", (e) => watchTabs(e.detail?.elt?.parentElement || document));

  document.addEventListener("click", (e) => {
    const tab = e.target instanceof Element && e.target.closest('[data-asta-tabs] [role="tab"]');
    if (tab && !tab.disabled) select(tab, false);
  });
  document.addEventListener("keydown", (e) => {
    const tab = e.target instanceof Element && e.target.closest('[data-asta-tabs] [role="tab"]');
    if (!tab) return;
    const list = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]:not([disabled])')];
    const i = list.indexOf(tab);
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    // A click, so hx-get on a tab fires from the keyboard too. The click handler selects it.
    const to = list[(next + list.length) % list.length];
    to.focus();
    to.click();
  });

  /* ---------- Menu ---------- */

  // The nearest ancestor that cuts off overflow, if any.
  function clipper(el) {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p);
      if (/auto|scroll|hidden|clip/.test(o.overflowX + o.overflowY)) return p;
    }
    return null;
  }
  // A pinned menu doesn't follow its trigger, so close it when anything scrolls.
  addEventListener(
    "scroll",
    () => {
      for (const m of document.querySelectorAll("[data-asta-menu][data-pinned][data-open]")) setMenu(m, false);
    },
    { capture: true, passive: true },
  );
  const items = (m) => [...m.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"]):not([disabled])')];
  function setMenu(root, on, focusFirst) {
    const trigger = root.querySelector("[data-asta-menu-trigger]");
    const menu = root.querySelector('[role="menu"]');
    if (!trigger || !menu) return;
    if (on) {
      for (const other of document.querySelectorAll("[data-asta-menu][data-open]")) if (other !== root) setMenu(other, false);
      root.setAttribute("data-open", "");
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      menu.style.cssText = "";
      const r = menu.getBoundingClientRect();
      const box = clipper(root)?.getBoundingClientRect();
      if (box && (r.bottom > box.bottom || r.right > box.right || r.left < box.left)) {
        // Inside a scroll box (a table, a card) the menu would be cut off, so pin it to the viewport instead.
        const t = trigger.getBoundingClientRect();
        const up = t.bottom + r.height + 6 > innerHeight - 8 && t.top - r.height - 6 > 8;
        const left = root.getAttribute("data-align") === "end" ? t.right - r.width : t.left;
        Object.assign(menu.style, {
          position: "fixed",
          margin: "0",
          right: "auto",
          bottom: "auto",
          top: `${up ? t.top - r.height - 6 : t.bottom + 6}px`,
          left: `${Math.max(8, Math.min(left, innerWidth - r.width - 8))}px`,
        });
        root.toggleAttribute("data-up", up);
        root.setAttribute("data-pinned", "");
      } else {
        // Flip up when there's no room below.
        root.toggleAttribute("data-up", r.bottom > innerHeight - 8 && r.top - r.height > 8);
        root.removeAttribute("data-pinned");
      }
      if (focusFirst) items(menu)[0]?.focus({ preventScroll: true });
    } else if (root.hasAttribute("data-open")) {
      root.removeAttribute("data-open");
      trigger.setAttribute("aria-expanded", "false");
      setTimeout(() => {
        if (!root.hasAttribute("data-open")) menu.hidden = true;
      }, reduce() ? 0 : 160);
    }
  }
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    const trigger = t?.closest("[data-asta-menu-trigger]");
    if (trigger) {
      const root = trigger.closest("[data-asta-menu]");
      setMenu(root, !root.hasAttribute("data-open"), e.detail === 0);
      return;
    }
    const item = t?.closest('[data-asta-menu] [role="menuitem"]');
    for (const root of document.querySelectorAll("[data-asta-menu][data-open]")) {
      if (item && root.contains(item)) {
        if (!item.hasAttribute("data-keep-open")) setMenu(root, false);
      } else if (!root.contains(t)) setMenu(root, false);
    }
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    const root = t?.closest("[data-asta-menu]");
    if (!root) return;
    const menu = root.querySelector('[role="menu"]');
    const trigger = root.querySelector("[data-asta-menu-trigger]");
    if (t === trigger && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setMenu(root, true, true);
      return;
    }
    if (!root.hasAttribute("data-open")) return;
    const list = items(menu);
    const i = list.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.preventDefault();
      setMenu(root, false);
      trigger.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      list[(i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      list[e.key === "Home" ? 0 : list.length - 1]?.focus();
    } else if (e.key === "Tab") setMenu(root, false);
  });

  /* ---------- Boot and htmx ---------- */

  function scan(el) {
    for (const d of el.querySelectorAll("dialog.asta-dialog[data-asta-autoopen]")) {
      d.removeAttribute("data-asta-autoopen");
      open(d);
    }
    for (const tpl of el.querySelectorAll("template[data-asta-toast]")) {
      try {
        toasts(JSON.parse(tpl.getAttribute("data-asta-toast")));
      } catch {}
      tpl.remove();
    }
  }
  const boot = () => scan(document);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  document.addEventListener("htmx:afterSettle", (e) => scan(e.detail?.elt?.parentElement || document));

  window.asta = { toast, open: (id) => open(byId(id)), close: (id) => close(byId(id)), version: "0.7.0" };
})();
