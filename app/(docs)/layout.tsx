import PanelBar from "@/components/ui-site/PanelBar";
import Sidebar from "@/components/ui-site/Sidebar";
import { uiItems } from "@/lib/ui-catalog";

const titles = Object.fromEntries(uiItems.map((i) => [i.slug, i.title]));

/** Docs shell: the index stays mounted on the chrome while pages change beside it. */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ui-app px-shell flex flex-col pb-3 lg:flex-row lg:gap-6">
      <Sidebar items={uiItems} />
      <div className="min-w-0 flex-1">
        <PanelBar titles={titles} />
        <div className="sm:px-8 xl:px-10">{children}</div>
      </div>
    </div>
  );
}
