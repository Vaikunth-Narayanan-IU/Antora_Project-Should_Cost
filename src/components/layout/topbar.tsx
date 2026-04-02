import { Command, Search, SidebarOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useUiStore } from "@/store/ui-store";

export const Topbar = () => {
  const setCommandPaletteOpen = useUiStore((state) => state.setCommandPaletteOpen);
  const setQuickActionOpen = useUiStore((state) => state.setQuickActionOpen);

  return (
    <header className="sticky top-0 z-30 border-b border-white/6 bg-[rgba(6,12,18,0.66)] px-4 py-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="icon" className="md:hidden">
          <SidebarOpen className="h-4 w-4" />
        </Button>
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="group flex h-11 flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-left text-sm text-[var(--text-secondary)] transition hover:border-white/20 hover:bg-white/[0.06]"
        >
          <Search className="h-4 w-4 transition group-hover:text-[var(--text-primary)]" />
          <span className="flex-1">Search modules, opportunities, assumptions, or quick actions</span>
          <span className="hidden items-center gap-1 rounded-xl border border-white/10 px-2 py-1 text-xs md:flex">
            <Command className="h-3 w-3" />
            K
          </span>
        </button>
        <Button variant="default" onClick={() => setQuickActionOpen(true)}>
          New action
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
};
