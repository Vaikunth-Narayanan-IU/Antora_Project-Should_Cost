import { PlusCircle, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";

export const QuickActionDialog = () => {
  const navigate = useNavigate();
  const quickActionOpen = useUiStore((state) => state.quickActionOpen);
  const setQuickActionOpen = useUiStore((state) => state.setQuickActionOpen);

  const launch = (path: string) => {
    navigate(path);
    setQuickActionOpen(false);
  };

  return (
    <Dialog open={quickActionOpen} onOpenChange={setQuickActionOpen}>
      <DialogContent>
        <div className="p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3">
              <Sparkles className="h-5 w-5 text-[var(--teal)]" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Quick action</p>
              <h2 className="font-heading text-2xl">Launch the next workflow</h2>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <button
              type="button"
              onClick={() => launch("/should-cost?mode=new")}
              className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 text-left transition hover:bg-white/[0.07]"
            >
              <PlusCircle className="mb-4 h-5 w-5 text-[var(--teal)]" />
              <p className="font-heading text-lg">New should-cost model</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Open the builder with a fresh industrial cost stack and version history.
              </p>
            </button>
            <button
              type="button"
              onClick={() => launch("/opportunities?mode=new")}
              className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 text-left transition hover:bg-white/[0.07]"
            >
              <PlusCircle className="mb-4 h-5 w-5 text-[var(--blue)]" />
              <p className="font-heading text-lg">New opportunity</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Capture a savings hypothesis and route it into the execution tracker.
              </p>
            </button>
          </div>
          <div className="mt-6 flex justify-end">
            <Button variant="secondary" onClick={() => setQuickActionOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
