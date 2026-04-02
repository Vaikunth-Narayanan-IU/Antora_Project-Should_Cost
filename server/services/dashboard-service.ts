import type { DashboardPayload } from "../../shared/domain.js";
import { getStore } from "../data/store.js";
import { formatCurrency } from "../utils/cost-engine.js";

export const getDashboardPayload = (): DashboardPayload => {
  const store = getStore();
  const totalShouldCost = store.models.reduce((sum, model) => sum + model.shouldCost, 0);
  const totalTarget = store.models.reduce((sum, model) => sum + model.targetCost, 0);
  const totalSavings = store.opportunities
    .filter((opportunity) => opportunity.status !== "implemented" && opportunity.status !== "stale")
    .reduce((sum, opportunity) => sum + opportunity.estimatedSavings, 0);
  const staleCount = store.reviewFlags.filter((flag) => flag.type === "stale" && !flag.resolved).length;
  const duplicateCount = store.reviewFlags.filter((flag) => flag.type === "duplicate" && !flag.resolved).length;
  const flaggedAssumptions = store.models.reduce(
    (sum, model) => sum + model.assumptions.filter((assumption) => assumption.status !== "current").length,
    0,
  );

  const trends = [
    { month: "Oct", shouldCost: 4750, targetCost: 4250, currentQuote: 5275 },
    { month: "Nov", shouldCost: 4685, targetCost: 4250, currentQuote: 5210 },
    { month: "Dec", shouldCost: 4592, targetCost: 4250, currentQuote: 5094 },
    { month: "Jan", shouldCost: 4478, targetCost: 4250, currentQuote: 4982 },
    { month: "Feb", shouldCost: 4411, targetCost: 4250, currentQuote: 4918 },
    { month: "Mar", shouldCost: Number(totalShouldCost.toFixed(0)), targetCost: Number(totalTarget.toFixed(0)), currentQuote: 4713 },
  ];

  return {
    kpis: [
      {
        label: "Total should-cost vs target",
        value: formatCurrency(totalShouldCost),
        delta: `${formatCurrency(totalShouldCost - totalTarget)} above target`,
        tone: totalShouldCost > totalTarget ? "amber" : "teal",
      },
      {
        label: "Estimated savings opportunity",
        value: formatCurrency(totalSavings),
        delta: `${store.opportunities.filter((item) => item.status !== "implemented" && item.status !== "stale").length} active items`,
        tone: "teal",
      },
      {
        label: "Active subassemblies",
        value: String(store.subassemblies.filter((subassembly) => subassembly.status !== "Hold").length),
        delta: "7 live cost models",
        tone: "blue",
      },
      {
        label: "Flagged assumptions",
        value: String(flaggedAssumptions),
        delta: `${staleCount} stale model clusters`,
        tone: "rose",
      },
      {
        label: "Stale entries",
        value: String(staleCount),
        delta: "Review cycle threshold: 120 days",
        tone: "amber",
      },
      {
        label: "Duplicate opportunities",
        value: String(duplicateCount),
        delta: "Consolidate before the next sourcing review",
        tone: "blue",
      },
    ],
    trends,
    savingsPipeline: ["new", "in review", "approved", "blocked", "implemented"].map((status) => ({
      stage: status,
      count: store.opportunities.filter((opportunity) => opportunity.status === status).length,
      value: store.opportunities
        .filter((opportunity) => opportunity.status === status)
        .reduce((sum, opportunity) => sum + opportunity.estimatedSavings, 0),
    })),
    priorityQueue: store.opportunities
      .filter((opportunity) => opportunity.status !== "implemented" && opportunity.status !== "stale")
      .slice()
      .sort((left, right) => right.priorityScore - left.priorityScore)
      .slice(0, 5),
    reviewNow: store.reviewFlags.filter((flag) => !flag.resolved).slice(0, 6),
    featuredModels: store.models.slice().sort((left, right) => right.savingsOpportunity - left.savingsOpportunity).slice(0, 3),
    executiveSummary:
      totalShouldCost > totalTarget
        ? "Current should-cost stack remains above target. The highest leverage actions are concentrated in the heat exchange, enclosure, and insulation workstreams."
        : "Portfolio should-cost is now at or below target, with remaining upside concentrated in execution quality and sourcing consolidation.",
  };
};
