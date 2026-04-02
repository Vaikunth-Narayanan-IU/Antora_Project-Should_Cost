import type { CostOpportunity, Subassembly, User } from "@shared/domain";
import { ArrowRight, Clock3 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { OpportunityStatusBadge } from "@/components/shared/status-badge";
import { formatCurrency } from "@/lib/format";

interface PriorityListProps {
  opportunities: CostOpportunity[];
  subassemblies: Subassembly[];
  users: User[];
}

export const PriorityList = ({ opportunities, subassemblies, users }: PriorityListProps) => (
  <Card className="h-full">
    <div className="mb-5 flex items-end justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Priority queue</p>
        <h3 className="font-heading text-xl">Highest leverage opportunities</h3>
      </div>
    </div>
    <div className="space-y-3">
      {opportunities.map((opportunity) => {
        const subassembly = subassemblies.find((item) => item.id === opportunity.subassemblyId);
        const owner = users.find((item) => item.id === opportunity.ownerId);

        return (
          <div key={opportunity.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4 transition hover:bg-white/[0.05]">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-heading text-lg">{opportunity.name}</p>
                <p className="text-sm text-[var(--text-secondary)]">{subassembly?.name}</p>
              </div>
              <OpportunityStatusBadge status={opportunity.status} />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
              <span>{formatCurrency(opportunity.estimatedSavings)} savings</span>
              <span className="flex items-center gap-1">
                <Clock3 className="h-4 w-4" />
                {owner?.name}
              </span>
              <span className="flex items-center gap-1 text-[var(--text-primary)]">
                Priority score {opportunity.priorityScore}
                <ArrowRight className="h-4 w-4 text-[var(--teal)]" />
              </span>
            </div>
          </div>
        );
      })}
    </div>
  </Card>
);
