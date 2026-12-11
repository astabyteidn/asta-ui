# Empty state (`empty-state`)

Install: `pnpm dlx asta-ui@latest add empty-state`. Import from `@/components/astabyte/empty-state`. Page: https://ui.astabyte.com/empty-state

## API

```tsx
export type EmptyStateVariant = "no-data" | "no-results" | "error";

export interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
}

export interface EmptyStateProps {
  variant?: EmptyStateVariant;
  /** Overrides the variant's default title. */
  title?: ReactNode;
  description?: ReactNode;
  /** For "no-results": the search, shown in the default title. */
  query?: string;
  primary?: EmptyStateAction;
  secondary?: EmptyStateAction;
  /** Your own drawing instead of the built-in one. */
  illustration?: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function EmptyState({ variant = "no-data", title, description, query, primary, secondary, illustration, size = "md", className }: EmptyStateProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { EmptyState, type EmptyStateVariant } from "@/components/astabyte/empty-state";
import { SegmentedControl } from "@/components/astabyte/segmented-control";

const plus = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 4v16" />
    <path d="M4 12h16" />
  </svg>
);

export default function EmptyStateDemo() {
  const [variant, setVariant] = useState<EmptyStateVariant>("no-data");

  return (
    <div className="flex min-h-[440px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-8">
      <SegmentedControl
        label="Variant"
        size="sm"
        value={variant}
        onChange={(v) => setVariant(v as EmptyStateVariant)}
        segments={[
          { value: "no-data", label: "No data" },
          { value: "no-results", label: "No results" },
          { value: "error", label: "Error" },
        ]}
      />
      <div className="w-full max-w-[480px] rounded-[14px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {/* The key replays the drawing when the variant changes. */}
        {variant === "no-data" && (
          <EmptyState key="no-data" title="No projects yet" description="Projects keep your files and people in one place." primary={{ label: "New project", icon: plus }} secondary={{ label: "Import files" }} />
        )}
        {variant === "no-results" && <EmptyState key="no-results" variant="no-results" query="quarterly report" primary={{ label: "Clear search" }} />}
        {variant === "error" && <EmptyState key="error" variant="error" primary={{ label: "Try again" }} secondary={{ label: "Status page", href: "#" }} />}
      </div>
    </div>
  );
}
```
