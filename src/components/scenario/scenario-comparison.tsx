import type { Scenario, ShouldCostModel } from "@shared/domain";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

interface ScenarioComparisonProps {
  baseline: ShouldCostModel;
  liveCost: number;
  liveDelta: number;
  savedScenarios: Scenario[];
}

export const ScenarioComparison = ({ baseline, liveCost, liveDelta, savedScenarios }: ScenarioComparisonProps) => (
  <div className="grid gap-4 xl:grid-cols-4">
    <ScenarioCard
      title="Baseline"
      subtitle={baseline.inputs.moduleName}
      value={formatCurrency(baseline.shouldCost)}
      detail={`Target ${formatCurrency(baseline.targetCost)}`}
      positive={false}
    />
    <ScenarioCard
      title="Live scenario"
      subtitle="Adjusted assumptions"
      value={formatCurrency(liveCost)}
      detail={`${liveDelta <= 0 ? "Improvement" : "Increase"} ${formatCurrency(Math.abs(liveDelta))}`}
      positive={liveDelta <= 0}
    />
    {savedScenarios.slice(0, 2).map((scenario) => (
      <ScenarioCard
        key={scenario.id}
        title={scenario.name}
        subtitle={scenario.notes}
        value={formatCurrency(scenario.resultingCost)}
        detail={`${scenario.savingsDelta >= 0 ? "Savings" : "Increase"} ${formatCurrency(Math.abs(scenario.savingsDelta))}`}
        positive={scenario.savingsDelta >= 0}
      />
    ))}
  </div>
);

const ScenarioCard = ({
  title,
  subtitle,
  value,
  detail,
  positive,
}: {
  title: string;
  subtitle: string;
  value: string;
  detail: string;
  positive: boolean;
}) => (
  <Card className="space-y-3">
    <div className="flex items-center justify-between">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{title}</p>
      {positive ? <ArrowDownRight className="h-4 w-4 text-[var(--teal)]" /> : <ArrowUpRight className="h-4 w-4 text-[var(--amber)]" />}
    </div>
    <p className="font-heading text-3xl">{value}</p>
    <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{detail}</p>
  </Card>
);
