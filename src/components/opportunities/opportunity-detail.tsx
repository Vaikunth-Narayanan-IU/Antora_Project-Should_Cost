import type { CostOpportunity, ShouldCostModel, Subassembly, User } from "@shared/domain";
import { History, Link2 } from "lucide-react";
import { DetailDrawer } from "@/components/shared/detail-drawer";
import { OpportunityStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency, formatDateTime } from "@/lib/format";

interface OpportunityDetailProps {
  opportunity: CostOpportunity | null;
  subassembly?: Subassembly;
  owner?: User;
  model?: ShouldCostModel;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (status: CostOpportunity["status"]) => void;
}

export const OpportunityDetail = ({
  opportunity,
  subassembly,
  owner,
  model,
  open,
  onOpenChange,
  onStatusChange,
}: OpportunityDetailProps) => (
  <DetailDrawer open={open} onOpenChange={onOpenChange}>
    {opportunity ? (
      <div className="flex h-full flex-col gap-5 overflow-y-auto p-8">
        <div className="space-y-3">
          <OpportunityStatusBadge status={opportunity.status} />
          <div>
            <h2 className="font-heading text-3xl">{opportunity.name}</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">{opportunity.description}</p>
          </div>
        </div>

        <Card className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Detail label="Linked subassembly" value={subassembly?.name ?? "Unknown"} />
            <Detail label="Owner" value={owner?.name ?? "Unassigned"} />
            <Detail label="Estimated savings" value={formatCurrency(opportunity.estimatedSavings)} />
            <Detail label="Priority score" value={`${opportunity.priorityScore}`} />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Update status</p>
            <Select value={opportunity.status} onValueChange={(value) => onStatusChange(value as CostOpportunity["status"])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["new", "in review", "approved", "blocked", "implemented", "stale"].map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-[var(--teal)]" />
            <p className="font-heading text-lg">Assumption impact areas</p>
          </div>
          {opportunity.impactAreas.map((impact) => (
            <div key={`${impact.field}-${impact.proposedValue}`} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{impact.field}</p>
              <p className="mt-2 text-sm">
                <span className="text-[var(--text-secondary)]">{impact.currentValue}</span>
                {" -> "}
                <span className="text-[var(--text-primary)]">{impact.proposedValue}</span>
              </p>
            </div>
          ))}
          {model ? (
            <div className="rounded-[24px] border border-[rgba(97,214,223,0.16)] bg-[rgba(97,214,223,0.06)] p-4 text-sm text-[var(--text-secondary)]">
              Current should-cost model version {model.version} is carrying {formatCurrency(model.shouldCost)} against a quote of{" "}
              {formatCurrency(model.currentQuote)}.
            </div>
          ) : null}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--blue)]" />
            <p className="font-heading text-lg">Timeline</p>
          </div>
          <div className="space-y-3">
            {opportunity.history.map((entry) => (
              <div key={entry.id} className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm">{entry.summary}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{formatDateTime(entry.timestamp)}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="mt-auto flex justify-end">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </div>
    ) : null}
  </DetailDrawer>
);

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{label}</p>
    <p className="mt-2 font-heading text-lg">{value}</p>
  </div>
);
