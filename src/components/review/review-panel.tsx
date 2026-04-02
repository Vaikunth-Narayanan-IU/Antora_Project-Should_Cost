import type { CostOpportunity, ReviewFlag, ShouldCostModel } from "@shared/domain";
import { ArrowUpRight, Bot, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ReviewSeverityBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ReviewPanelProps {
  title: string;
  flags: ReviewFlag[];
  models: ShouldCostModel[];
  opportunities: CostOpportunity[];
  onResolve: (flagId: string) => void;
  onCreateTask: (flag: ReviewFlag) => void;
}

export const ReviewPanel = ({ title, flags, models, opportunities, onResolve, onCreateTask }: ReviewPanelProps) => {
  const navigate = useNavigate();

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2">
        <Bot className="h-4 w-4 text-[var(--teal)]" />
        <h3 className="font-heading text-xl">{title}</h3>
      </div>
      <div className="space-y-3">
        {flags.map((flag) => {
          const model = models.find((item) => item.id === flag.entityId || item.subassemblyId === flag.entityId);
          const opportunity = opportunities.find((item) => item.id === flag.entityId);

          return (
            <div key={flag.id} className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-lg">{flag.title}</p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{flag.summary}</p>
                </div>
                <ReviewSeverityBadge severity={flag.severity} />
              </div>
              {flag.metadata ? (
                <div className="mb-4 flex flex-wrap gap-2">
                  {Object.entries(flag.metadata).map(([key, value]) => (
                    <span
                      key={key}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)]"
                    >
                      {key}: {value}
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {flag.actions.map((action, index) => {
                  if (action.kind === "open-model" && model) {
                    return (
                      <Button
                        key={`${action.label}-${action.kind}-${index}`}
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/should-cost?model=${model.id}`)}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                        {action.label}
                      </Button>
                    );
                  }

                  if (action.kind === "open-opportunity" && opportunity) {
                    return (
                      <Button
                        key={`${action.label}-${action.kind}-${index}`}
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/opportunities?opportunity=${opportunity.id}`)}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                        {action.label}
                      </Button>
                    );
                  }

                  if (action.kind === "create-task") {
                    return (
                      <Button key={`${action.label}-${action.kind}-${index}`} size="sm" onClick={() => onCreateTask(flag)}>
                        <Sparkles className="h-4 w-4" />
                        {action.label}
                      </Button>
                    );
                  }

                  if (action.kind === "mark-resolved") {
                    return (
                      <Button
                        key={`${action.label}-${action.kind}-${index}`}
                        variant="outline"
                        size="sm"
                        onClick={() => onResolve(flag.id)}
                      >
                        {action.label}
                      </Button>
                    );
                  }

                  return null;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
