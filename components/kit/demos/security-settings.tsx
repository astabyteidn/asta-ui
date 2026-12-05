"use client";

import { useState } from "react";
import { SecuritySettings, type SecurityPasskey, type SecuritySession } from "@/components/kit/security-settings";

const MIN = 60_000;
const ago = (ms: number) => new Date(Date.now() - ms);
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const PASSKEYS: SecurityPasskey[] = [
  { id: "pk1", name: "MacBook Pro Touch ID", created: ago(120 * 24 * 60 * MIN), lastUsed: ago(3 * 60 * MIN) },
  { id: "pk2", name: "iPhone 15 Face ID, the work phone that stays in the office drawer", created: ago(40 * 24 * 60 * MIN), lastUsed: null },
];

const SESSIONS: SecuritySession[] = [
  { id: "s1", device: "MacBook Pro", kind: "desktop", browser: "Chrome 142", city: "Jakarta, Indonesia", lastActive: ago(0), current: true },
  { id: "s2", device: "iPhone 15", kind: "phone", browser: "Safari", city: "Bandung, Indonesia", lastActive: ago(2 * 60 * MIN) },
  { id: "s3", device: "Windows PC", kind: "desktop", browser: "Firefox 133", city: "Surabaya, Indonesia", lastActive: ago(3 * 24 * 60 * MIN) },
  { id: "s4", device: "Galaxy Tab S9", kind: "phone", browser: "Samsung Internet", city: "Singapore", lastActive: ago(19 * 24 * 60 * MIN) },
];

// Pretend server: every call takes a moment. "000000" is the code that fails.
async function verifyCode(code: string) {
  await wait(800);
  if (code === "000000") return false;
  const part = () => Math.random().toString(36).slice(2, 6).padEnd(4, "x");
  return Array.from({ length: 10 }, () => `${part()}-${part()}`);
}

const VIEWS = ["2FA off", "2FA on", "Loading", "Error"] as const;

export default function SecuritySettingsDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("2FA off");

  return (
    <div className="flex min-h-[620px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <SecuritySettings
        key={view}
        defaultTwoFactor={view === "2FA on"}
        defaultPasskeys={view === "2FA on" ? PASSKEYS : PASSKEYS.slice(0, 1)}
        defaultSessions={SESSIONS}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load your security settings" : null}
        onRetry={() => setView("2FA off")}
        onVerifyCode={verifyCode}
        onDisableTwoFactor={() => wait(700)}
        onRemovePasskey={() => wait(600)}
        onSignOutSession={() => wait(700)}
        onSignOutOthers={() => wait(900)}
        onLoginAlertsChange={() => wait(300)}
        className="max-w-[880px]"
      />
      <p className="text-center text-[12px] text-mute">Any 6 digits verify here. 000000 shows the error.</p>
      <div role="group" aria-label="Preview state" className="flex flex-wrap justify-center gap-1 rounded-lg bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className="h-7 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
