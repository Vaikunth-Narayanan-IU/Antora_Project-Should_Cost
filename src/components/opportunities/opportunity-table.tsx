import type { CostOpportunity, Subassembly, User } from "@shared/domain";
import { ArrowUpDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { OpportunityStatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatDateTime } from "@/lib/format";

interface OpportunityTableProps {
  opportunities: CostOpportunity[];
  subassemblies: Subassembly[];
  users: User[];
  onSelect: (opportunityId: string) => void;
}

export const OpportunityTable = ({ opportunities, subassemblies, users, onSelect }: OpportunityTableProps) => {
  const [search, setSearch] = useState("");
  const [sortBySavings, setSortBySavings] = useState(true);

  const filtered = useMemo(() => {
    const next = opportunities.filter((opportunity) =>
      [opportunity.name, opportunity.description, opportunity.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
    );

    return next.sort((left, right) =>
      sortBySavings ? right.estimatedSavings - left.estimatedSavings : right.priorityScore - left.priorityScore,
    );
  }, [opportunities, search, sortBySavings]);

  return (
    <Card className="overflow-hidden">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Opportunity tracker</p>
          <h3 className="font-heading text-2xl">Cost opportunity queue</h3>
        </div>
        <div className="flex gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--text-secondary)]" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" placeholder="Search opportunity or tag" />
          </div>
          <button
            type="button"
            onClick={() => setSortBySavings((value) => !value)}
            className="inline-flex h-11 items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 text-sm text-[var(--text-secondary)] transition hover:bg-white/[0.05]"
          >
            <ArrowUpDown className="h-4 w-4" />
            {sortBySavings ? "Sort: savings" : "Sort: priority"}
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            <tr>
              <th className="px-3 py-3">Opportunity</th>
              <th className="px-3 py-3">Subassembly</th>
              <th className="px-3 py-3">Savings</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Owner</th>
              <th className="px-3 py-3">Confidence</th>
              <th className="px-3 py-3">Last updated</th>
              <th className="px-3 py-3">Priority</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((opportunity) => {
              const subassembly = subassemblies.find((item) => item.id === opportunity.subassemblyId);
              const owner = users.find((item) => item.id === opportunity.ownerId);

              return (
                <tr
                  key={opportunity.id}
                  className="cursor-pointer border-t border-white/6 transition hover:bg-white/[0.04]"
                  onClick={() => onSelect(opportunity.id)}
                >
                  <td className="px-3 py-4">
                    <p className="font-semibold">{opportunity.name}</p>
                    <p className="max-w-[360px] text-xs text-[var(--text-secondary)]">{opportunity.description}</p>
                  </td>
                  <td className="px-3 py-4 text-[var(--text-secondary)]">{subassembly?.name}</td>
                  <td className="px-3 py-4">{formatCurrency(opportunity.estimatedSavings)}</td>
                  <td className="px-3 py-4">
                    <OpportunityStatusBadge status={opportunity.status} />
                  </td>
                  <td className="px-3 py-4 text-[var(--text-secondary)]">{owner?.name}</td>
                  <td className="px-3 py-4 text-[var(--text-secondary)]">{Math.round(opportunity.confidence * 100)}%</td>
                  <td className="px-3 py-4 text-[var(--text-secondary)]">{formatDateTime(opportunity.lastUpdated)}</td>
                  <td className="px-3 py-4">{opportunity.priorityScore}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
