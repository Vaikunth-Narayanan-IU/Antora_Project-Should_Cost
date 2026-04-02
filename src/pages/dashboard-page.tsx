import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowRight, CopyCheck, Layers3, Radar } from "lucide-react";
import { api } from "@/lib/api";
import { formatCompactNumber, formatCurrency } from "@/lib/format";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PipelineChart } from "@/components/dashboard/pipeline-chart";
import { PriorityList } from "@/components/dashboard/priority-list";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { PageHeader } from "@/components/shared/page-header";
import { ReviewSeverityBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";

export const DashboardPage = () => {
  const dashboardQuery = useQuery({ queryKey: ["dashboard"], queryFn: api.dashboard });
  const opportunitiesQuery = useQuery({ queryKey: ["opportunities"], queryFn: api.opportunities });

  if (dashboardQuery.isLoading || opportunitiesQuery.isLoading) {
    return (
      <div className="grid gap-6">
        <LoadingPanel />
        <div className="grid gap-6 xl:grid-cols-2">
          <LoadingPanel />
          <LoadingPanel />
        </div>
      </div>
    );
  }

  const dashboard = dashboardQuery.data?.dashboard;
  const related = opportunitiesQuery.data;

  if (!dashboard || !related) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Executive dashboard"
        title="Cost reduction command center for industrial module programs"
        description={dashboard.executiveSummary}
        meta={["Antora thermal platform", "AI review active", "Should-cost release ready"]}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dashboard.kpis.map((kpi, index) => (
          <KpiCard key={kpi.label} kpi={kpi} index={index} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <TrendChart data={dashboard.trends} />
        <PipelineChart data={dashboard.savingsPipeline} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <PriorityList
          opportunities={dashboard.priorityQueue}
          subassemblies={related.subassemblies}
          users={related.users}
        />
        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Review now</p>
            <h3 className="font-heading text-2xl">AI flags requiring attention</h3>
          </div>
          <div className="space-y-3">
            {dashboard.reviewNow.map((flag) => (
              <div key={flag.id} className="rounded-[26px] border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-heading text-lg">{flag.title}</p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{flag.summary}</p>
                  </div>
                  <ReviewSeverityBadge severity={flag.severity} />
                </div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                  <span>{flag.type}</span>
                  <ArrowRight className="h-3 w-3" />
                  <span>Open in review center</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <InsightCard
          icon={Layers3}
          title="Portfolio focus"
          value={formatCurrency(dashboard.featuredModels.reduce((sum, model) => sum + model.savingsOpportunity, 0))}
          detail="Modeled upside across the top three subassemblies"
        />
        <InsightCard
          icon={Radar}
          title="Average model confidence"
          value={`${Math.round(
            (dashboard.featuredModels.reduce((sum, model) => sum + model.inputs.confidenceLevel, 0) /
              Math.max(dashboard.featuredModels.length, 1)) *
              100,
          )}%`}
          detail="Based on latest assumption evidence and review freshness"
        />
        <InsightCard
          icon={CopyCheck}
          title="Priority queue"
          value={formatCompactNumber(dashboard.priorityQueue.length)}
          detail={`${dashboard.priorityQueue.filter((item) => item.priority === "critical").length} critical items in the current cycle`}
        />
      </div>
    </div>
  );
};

const InsightCard = ({
  icon: Icon,
  title,
  value,
  detail,
}: {
  icon: typeof AlertTriangle;
  title: string;
  value: string;
  detail: string;
}) => (
  <Card className="space-y-4">
    <div className="flex items-center gap-3">
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <Icon className="h-5 w-5 text-[var(--teal)]" />
      </div>
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{title}</p>
    </div>
    <p className="font-heading text-4xl">{value}</p>
    <p className="text-sm text-[var(--text-secondary)]">{detail}</p>
  </Card>
);
