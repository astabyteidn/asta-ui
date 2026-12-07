"use client";

import { useEffect, useRef, useState } from "react";
import { AutosaveIndicator, type AutosaveState } from "@/components/kit/variants/spinner-aui-097";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const TOGGLE =
  "inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

const PEOPLE = [
  { i: "RP", c: "bg-ink text-paper" },
  { i: "DA", c: "bg-brand text-on-brand" },
];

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
      <div className={`w-full max-w-[560px] overflow-hidden ${CARD}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pb-1 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <p className="text-[12px] text-mute">Product · Planning</p>
            <p className="mt-0.5 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Roadmap · Q1 2027</p>
          </div>
          <div className="flex items-center gap-3">
            <AutosaveIndicator state={state} savedAt={savedAt} onRetry={() => save(false)} />
            <span className="flex -space-x-1.5" aria-label="Rani Putri and Dimas Arya are editing">
              {PEOPLE.map((p) => (
                <span key={p.i} aria-hidden className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-medium shadow-[0_0_0_2px_var(--color-paper)] ${p.c}`}>
                  {p.i}
                </span>
              ))}
            </span>
          </div>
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
          className="block w-full resize-none bg-paper px-5 py-4 text-[16px] leading-relaxed text-ink-2 outline-none sm:px-6 sm:text-[13.5px]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 sm:px-6">
          <span className="text-[12px] text-mute">Try a failure</span>
          <div className="inline-flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <button type="button" aria-pressed={failNext} onClick={() => setFailNext((f) => !f)} className={TOGGLE}>
            Fail the next save
          </button>
          <button type="button" aria-pressed={offline} onClick={goOffline} className={TOGGLE}>
            Work offline
          </button>
          </div>
        </div>
      </div>
    </div>
  );
}
