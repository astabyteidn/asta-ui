# File manager (`file-manager`)

Install: `pnpm dlx asta-ui@latest add file-manager`. Import from `@/components/astabyte/file-manager`. Page: https://ui.astabyte.com/file-manager

## API

```tsx
export interface FileItem {
  id: string;
  name: string;
  kind: "folder" | "image" | "doc" | "sheet" | "video" | "archive";
  /** The folder it sits in. Omit for the root. */
  parent?: string;
  /** Bytes. Folders add up their contents. */
  size?: number;
  /** Already formatted, e.g. "Edited 2 h ago". */
  modified?: string;
  /** Image URL for the preview. */
  thumbnail?: string;
  starred?: boolean;
}

export interface FileManagerProps {
  items: FileItem[];
  /** Name of the root folder. */
  rootLabel?: string;
  /** Storage limit in bytes. Shows a meter in the sidebar. */
  quota?: number;
  defaultView?: "grid" | "list";
  /** Called with the ids that were deleted. */
  onDelete?: (ids: string[]) => void;
  onOpenFile?: (item: FileItem) => void;
  /** Extra buttons in the toolbar, e.g. Upload. */
  actions?: ReactNode;
  className?: string;
}

export function formatBytes(n: number)

export const FileKindIcon

export function FileManager({ items: initial, rootLabel = "My files", quota, defaultView = "grid", onDelete, onOpenFile, actions, className }: FileManagerProps)
```

## Example

```tsx
"use client";

import { Button } from "@/components/astabyte/button";
import { FileManager, type FileItem } from "@/components/astabyte/file-manager";

const MB = 1024 * 1024;
const ITEMS: FileItem[] = [
  { id: "brand", name: "Brand", kind: "folder" },
  { id: "campaign", name: "Spring campaign", kind: "folder" },
  { id: "finance", name: "Finance", kind: "folder" },
  { id: "logos", name: "Logos", kind: "folder", parent: "brand" },
  { id: "f1", name: "Poppies hero.webp", kind: "image", parent: "campaign", size: 4.2 * MB, modified: "Edited 2 h ago", thumbnail: "/lab/art/poppies.webp", starred: true },
  { id: "f2", name: "Parasol banner.webp", kind: "image", parent: "campaign", size: 3.1 * MB, modified: "Edited yesterday", thumbnail: "/lab/art/parasol.webp" },
  { id: "f3", name: "Wheat field.webp", kind: "image", parent: "campaign", size: 5.6 * MB, modified: "Nov 18", thumbnail: "/lab/art/wheat.webp" },
  { id: "f4", name: "Riverbank.webp", kind: "image", parent: "campaign", size: 6.8 * MB, modified: "Nov 16", thumbnail: "/lab/art/bathers.webp" },
  { id: "f5", name: "Launch brief.docx", kind: "doc", parent: "campaign", size: 0.4 * MB, modified: "Nov 12" },
  { id: "f6", name: "Teaser cut.mp4", kind: "video", parent: "campaign", size: 182 * MB, modified: "Nov 10" },
  { id: "f7", name: "Island picnic.webp", kind: "image", size: 7.3 * MB, modified: "Oct 30", thumbnail: "/lab/art/grande-jatte.webp" },
  { id: "f8", name: "Brand guide.pdf", kind: "doc", parent: "brand", size: 12.5 * MB, modified: "Oct 22", starred: true },
  { id: "f9", name: "Wordmark.svg", kind: "image", parent: "logos", size: 0.02 * MB, modified: "Oct 2" },
  { id: "f10", name: "Logo pack.zip", kind: "archive", parent: "logos", size: 48 * MB, modified: "Oct 2" },
  { id: "f11", name: "Q4 budget.xlsx", kind: "sheet", parent: "finance", size: 0.9 * MB, modified: "Nov 19" },
  { id: "f12", name: "Invoices 2026.xlsx", kind: "sheet", parent: "finance", size: 1.6 * MB, modified: "Nov 15" },
  { id: "f13", name: "Frost morning.webp", kind: "image", size: 3.9 * MB, modified: "Nov 20", thumbnail: "/lab/art/hoarfrost.webp" },
  { id: "f15", name: "Harvest.webp", kind: "image", size: 4.8 * MB, modified: "Nov 18", thumbnail: "/lab/art/wheat.webp", starred: true },
  { id: "f14", name: "Studio notes.docx", kind: "doc", size: 0.2 * MB, modified: "Nov 21" },
];

export default function FileManagerDemo() {
  return (
    <div className="flex min-h-[640px] w-full items-center justify-center p-3 sm:p-6">
      <FileManager
        className="max-w-[980px]"
        items={ITEMS}
        rootLabel="Astabyte Drive"
        quota={512 * MB}
        actions={
          <Button size="sm" variant="accent">
            Upload
          </Button>
        }
      />
    </div>
  );
}
```
