# Tag input (`tag-input`)

Install: `pnpm dlx asta-ui@latest add tag-input`. Import from `@/components/astabyte/tag-input`. Page: https://ui.astabyte.com/tag-input

## API

```tsx
export interface TagInputProps {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  /** Most tags allowed. */
  max?: number;
  placeholder?: string;
  label?: string;
  /** Form field name. Each tag is sent as its own hidden input with this name. */
  name?: string;
  className?: string;
}

export function TagInput({ value, defaultValue = [], onChange, max = 8, placeholder = "Add a tag…", label = "Tags", name, className }: TagInputProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { TagInput } from "@/components/astabyte/tag-input";

const IDEAS = ["Motion", "Tailwind", "Accessibility", "Design systems"];

const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export default function TagInputDemo() {
  const [tags, setTags] = useState(["React", "Next.js", "TypeScript"]);
  const left = IDEAS.filter((t) => !tags.some((x) => x.toLowerCase() === t.toLowerCase()));

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-10">
      <div className="w-full max-w-md rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] sm:p-6">
        <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">What do you work with?</p>
        <p className="mt-1 text-[13.5px] text-mute">We match you with projects that need it.</p>
        <TagInput label="Skills" name="skills" value={tags} onChange={setTags} max={6} placeholder="Add a skill…" className="mt-5" />
        <div className="mt-5 flex min-h-[62px] flex-wrap content-start items-center gap-1.5">
          {left.map((t) => (
            <Button key={t} size="xs" variant="outline" iconLeft={<Plus />} disabled={tags.length >= 6} onClick={() => setTags([...tags, t])}>
              {t}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
```
