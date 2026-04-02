import { Command as CommandPrimitive } from "cmdk";
import { BrainCircuit, Compass, MoveRight, Sparkles, Workflow } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUiStore } from "@/store/ui-store";

const entries = [
  { label: "Executive dashboard", path: "/dashboard", icon: Compass },
  { label: "Open should-cost builder", path: "/should-cost?mode=new", icon: Workflow },
  { label: "Review opportunities", path: "/opportunities", icon: MoveRight },
  { label: "Launch AI review center", path: "/review-center", icon: BrainCircuit },
  { label: "Compare scenarios", path: "/scenario-lab", icon: Sparkles },
];

export const CommandPalette = () => {
  const navigate = useNavigate();
  const commandPaletteOpen = useUiStore((state) => state.commandPaletteOpen);
  const setCommandPaletteOpen = useUiStore((state) => state.setCommandPaletteOpen);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };

    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  return (
    <Dialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <DialogContent className="overflow-hidden">
        <CommandPrimitive className="rounded-[32px] bg-transparent p-6">
          <div className="mb-4 text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">Quick command</div>
          <CommandPrimitive.Input
            className="mb-5 h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-[var(--text-primary)] outline-none"
            placeholder="Jump to a surface or launch an action"
          />
          <CommandPrimitive.List className="max-h-[360px] overflow-y-auto">
            <CommandPrimitive.Empty className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-[var(--text-secondary)]">
              No matching workflow.
            </CommandPrimitive.Empty>
            <div className="space-y-2">
              {entries.map((entry) => (
                <CommandPrimitive.Item
                  key={entry.path}
                  value={entry.label}
                  onSelect={() => {
                    navigate(entry.path);
                    setCommandPaletteOpen(false);
                  }}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition hover:border-white/14 hover:bg-white/[0.06]"
                >
                  <entry.icon className="h-4 w-4 text-[var(--teal)]" />
                  <span>{entry.label}</span>
                </CommandPrimitive.Item>
              ))}
            </div>
          </CommandPrimitive.List>
        </CommandPrimitive>
      </DialogContent>
    </Dialog>
  );
};
