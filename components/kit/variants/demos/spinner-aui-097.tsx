"use client";

import { useEffect, useRef, useState } from "react";
import { AutosaveIndicator, type AutosaveState } from "@/components/kit/variants/spinner-aui-097";

const TOGGLE =
  "inline-flex h-8 items-center gap-2 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper-2 aria-pressed:text-ink";

export default function Demo() {
  const [text, setText] = useState("Q1 plan for the Astabyte dashboard.\n\nShip usage-based billing to every workspace by March. Rani Putri owns the pricing page, Dimas Arya the metering service.");
  const [state, setState] = useState<AutosaveState>("saved");
  const [savedAt, setSavedAt] = useState<number | undefined>(undefined);
  const [offline, setOffline] = useState(false);
  const [failNext, setFailNext] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const dirty = useRef(false);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const save = (fail: boolean) => {
    setState("saving");
    timers.current.push(
      setTimeout(() => {
        if (fail) {
          setState("error");
          setFailNext(false);
          return;
        }
        dirty.current = false;
        setSavedAt(Date.now());
        setState("saved");
      }, 450),
    );
  };

  const edit = (v: string) => {
    setText(v);
    dirty.current = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (offline) return setState("offline");
    // Save once typing pauses.
    timers.current.push(setTimeout(() => save(failNext), 800));
  };

  const goOffline = () => {
    const next = !offline;
    setOffline(next);
    if (next) setState("offline");
    else if (dirty.current) save(false);
    else setState("saved");
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-5 py-3">
          <p className="text-[14px] font-medium text-ink">Roadmap · Q1 2027</p>
          <AutosaveIndicator state={state} savedAt={savedAt} onRetry={() => save(false)} />
        </div>
        <label htmlFor="aui097-doc" className="sr-only">
          Document
        </label>
        <textarea
          id="aui097-doc"
          name="document"
          value={text}
          onChange={(e) => edit(e.target.value)}
          rows={7}
          className="block w-full resize-none bg-paper px-5 py-4 text-[16px] leading-relaxed text-ink-2 outline-none sm:text-[14px]"
        />
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-4 py-2.5">
          <span className="mr-1 text-[12px] text-mute">Try it:</span>
          <button type="button" aria-pressed={failNext} onClick={() => setFailNext((f) => !f)} className={TOGGLE}>
            Fail the next save
          </button>
          <button type="button" aria-pressed={offline} onClick={goOffline} className={TOGGLE}>
            Work offline
          </button>
        </div>
      </div>
    </div>
  );
}
