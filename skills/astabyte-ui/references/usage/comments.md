# Comments (`comments`)

Install: `pnpm dlx asta-ui@latest add comments`. Import from `@/components/astabyte/comments`. Page: https://ui.astabyte.com/comments

## API

```tsx
export interface CommentAuthor {
  name: string;
  src?: string;
}

export interface CommentItem {
  id: string;
  author: CommentAuthor;
  /** Already formatted, e.g. "2h" or "Yesterday". */
  time: string;
  body: string;
  likes?: number;
  liked?: boolean;
  /** One level only. Replying to a reply adds to the same list. */
  replies?: CommentItem[];
}

export interface CommentsProps {
  defaultComments: CommentItem[];
  currentUser: CommentAuthor;
  title?: string;
  /** Called after a comment is added. `parentId` is set for replies. */
  onPost?: (body: string, parentId?: string) => void;
  className?: string;
}

export function Comments({ defaultComments, currentUser, title = "Discussion", onPost, className }: CommentsProps)
```

## Example

```tsx
"use client";

import { Comments, type CommentItem } from "@/components/astabyte/comments";

const THREAD: CommentItem[] = [
  {
    id: "1",
    author: { name: "Sekar Ayu" },
    time: "2h",
    body: "The new pricing layout reads much better. Could we move the yearly toggle above the cards?",
    likes: 3,
    replies: [
      { id: "1a", author: { name: "Dimas Arya" }, time: "1h", body: "Agreed. I'll try it on the staging build.", likes: 1 },
      { id: "1b", author: { name: "Rani Pratama" }, time: "45m", body: "Keep it sticky on mobile too, please.", likes: 0 },
    ],
  },
  {
    id: "2",
    author: { name: "Bima Santoso" },
    time: "20m",
    body: "Copy is final from my side. Shipping Thursday.",
    likes: 5,
    liked: true,
  },
];

export default function CommentsDemo() {
  return (
    <div className="flex min-h-[480px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[600px] rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] sm:p-6">
        <Comments className="!max-w-none" defaultComments={THREAD} currentUser={{ name: "Rani Pratama" }} />
      </div>
    </div>
  );
}
```
