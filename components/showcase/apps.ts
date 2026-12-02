"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";

const load = (fn: () => Promise<{ default: ComponentType }>) => dynamic(fn, { ssr: false });

/** slug → app. Keep in sync with `lib/showcase.ts`. */
export const showcaseApps: Record<string, ComponentType> = {
  agent: load(() => import("./apps/agent")),
  landing: load(() => import("./apps/landing")),
  analytics: load(() => import("./apps/analytics")),
  projects: load(() => import("./apps/projects")),
  mail: load(() => import("./apps/mail")),
  store: load(() => import("./apps/store")),
  console: load(() => import("./apps/console")),
  calendar: load(() => import("./apps/calendar")),
};
