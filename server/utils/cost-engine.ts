import type {
  Assumption,
  CostBreakdown,
  ScenarioDelta,
  SensitivityItem,
  ShouldCostInputs,
  ShouldCostModel,
} from "../../shared/domain.js";

export interface AssumptionMeta {
  source: string;
  ownerId: string;
  lastUpdated: string;
  notes: string;
  confidence: number;
}

interface ModelHydrationInput {
  id: string;
  subassemblyId: string;
  version: number;
  status: ShouldCostModel["status"];
  inputs: ShouldCostInputs;
  targetCost: number;
  currentQuote: number;
  assumptionMeta: Record<string, AssumptionMeta>;
  versionHistory: ShouldCostModel["versionHistory"];
  lastReviewedAt: string;
  createdAt: string;
  updatedAt: string;
}

const STALE_DAYS = 120;

export const roundCurrency = (value: number) => Number(value.toFixed(2));

export const daysSince = (date: string) =>
  Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24)));

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export const calculateBreakdown = (inputs: ShouldCostInputs): CostBreakdown => {
  const material = inputs.materialMassKg * inputs.materialCostPerKg;
  const yieldLoss = material * (inputs.scrapRatePct / 100);
  const learningFactor = 1 + inputs.designComplexityScore * 0.035;
  const labor = inputs.laborHours * inputs.laborRate * inputs.processMultiplier * learningFactor;
  const overhead = (material + labor) * (inputs.overheadRatePct / 100);
  const toolingAmortized = inputs.toolingCost / Math.max(1, inputs.toolingAmortizationQty);
  const qualityReserve = (material + labor) * (0.012 + inputs.designComplexityScore * 0.0035);
  const total =
    material +
    yieldLoss +
    labor +
    overhead +
    inputs.packagingCost +
    inputs.logisticsCost +
    toolingAmortized +
    qualityReserve;

  return {
    material: roundCurrency(material),
    labor: roundCurrency(labor),
    overhead: roundCurrency(overhead),
    yieldLoss: roundCurrency(yieldLoss),
    packaging: roundCurrency(inputs.packagingCost),
    logistics: roundCurrency(inputs.logisticsCost),
    toolingAmortized: roundCurrency(toolingAmortized),
    qualityReserve: roundCurrency(qualityReserve),
    total: roundCurrency(total),
  };
};

const assumptionStatus = (lastUpdated: string, confidence: number): Assumption["status"] => {
  if (daysSince(lastUpdated) > STALE_DAYS) {
    return "stale";
  }

  if (confidence < 0.68) {
    return "needs-review";
  }

  return "current";
};

export const buildAssumptions = (
  inputs: ShouldCostInputs,
  breakdown: CostBreakdown,
  meta: Record<string, AssumptionMeta>,
): Assumption[] => {
  const rows = [
    {
      driver: "materialCostPerKg",
      label: `${inputs.materialType} purchase index`,
      category: "material" as const,
      value: inputs.materialCostPerKg,
      unit: "USD/kg",
      contribution: breakdown.material,
    },
    {
      driver: "laborRate",
      label: "Direct labor standard",
      category: "labor" as const,
      value: inputs.laborRate,
      unit: "USD/hr",
      contribution: breakdown.labor,
    },
    {
      driver: "overheadRatePct",
      label: "Overhead burden",
      category: "overhead" as const,
      value: inputs.overheadRatePct,
      unit: "%",
      contribution: breakdown.overhead,
    },
    {
      driver: "scrapRatePct",
      label: "Scrap and yield reserve",
      category: "yield" as const,
      value: inputs.scrapRatePct,
      unit: "%",
      contribution: breakdown.yieldLoss,
    },
    {
      driver: "packagingCost",
      label: "Packaging assumption",
      category: "packaging" as const,
      value: inputs.packagingCost,
      unit: "USD/unit",
      contribution: breakdown.packaging,
    },
    {
      driver: "logisticsCost",
      label: "Inbound and line-side logistics",
      category: "logistics" as const,
      value: inputs.logisticsCost,
      unit: "USD/unit",
      contribution: breakdown.logistics,
    },
    {
      driver: "toolingCost",
      label: "Tooling amortization",
      category: "tooling" as const,
      value: inputs.toolingCost / inputs.toolingAmortizationQty,
      unit: "USD/unit",
      contribution: breakdown.toolingAmortized,
    },
    {
      driver: "annualVolume",
      label: "Annual volume assumption",
      category: "volume" as const,
      value: inputs.annualVolume,
      unit: "units/year",
      contribution: 0,
    },
    {
      driver: "processMultiplier",
      label: "Manufacturing process loading",
      category: "process" as const,
      value: inputs.processMultiplier,
      unit: "index",
      contribution: breakdown.labor * 0.24,
    },
    {
      driver: "designComplexityScore",
      label: "Design complexity reserve",
      category: "quality" as const,
      value: inputs.designComplexityScore,
      unit: "score",
      contribution: breakdown.qualityReserve,
    },
  ];

  return rows.map((row) => {
    const detail = meta[row.driver];

    return {
      id: `${row.driver}-${Math.round(row.value * 10)}`,
      driver: row.driver,
      label: row.label,
      category: row.category,
      value: row.value,
      unit: row.unit,
      source: detail.source,
      ownerId: detail.ownerId,
      confidence: detail.confidence,
      costContribution: roundCurrency(row.contribution),
      notes: detail.notes,
      lastUpdated: detail.lastUpdated,
      status: assumptionStatus(detail.lastUpdated, detail.confidence),
    };
  });
};

export const buildSensitivities = (inputs: ShouldCostInputs): SensitivityItem[] => {
  const baseline = calculateBreakdown(inputs).total;
  const scenarios = [
    {
      driver: "Material index +5%",
      narrative: "High-temperature alloy exposure still dominates the stack.",
      apply: () => ({ ...inputs, materialCostPerKg: inputs.materialCostPerKg * 1.05 }),
    },
    {
      driver: "Labor rate +8%",
      narrative: "Manual weld and fit-up time remains the largest execution lever after raw material.",
      apply: () => ({ ...inputs, laborRate: inputs.laborRate * 1.08 }),
    },
    {
      driver: "Scrap +2 pts",
      narrative: "Yield drift quickly erodes savings on formed and insulation-heavy assemblies.",
      apply: () => ({ ...inputs, scrapRatePct: inputs.scrapRatePct + 2 }),
    },
    {
      driver: "Volume -20%",
      narrative: "Lower launch volume increases tooling burden and weakens should-cost confidence.",
      apply: () => ({
        ...inputs,
        annualVolume: inputs.annualVolume * 0.8,
        toolingAmortizationQty: Math.max(1, Math.round(inputs.toolingAmortizationQty * 0.8)),
      }),
    },
  ];

  return scenarios.map((scenario) => {
    const simulated = calculateBreakdown(scenario.apply()).total;
    return {
      driver: scenario.driver,
      deltaPct: roundCurrency(((simulated - baseline) / baseline) * 100),
      costDelta: roundCurrency(simulated - baseline),
      narrative: scenario.narrative,
    };
  });
};

export const applyScenario = (inputs: ShouldCostInputs, deltas: ScenarioDelta): ShouldCostInputs => ({
  ...inputs,
  materialCostPerKg: inputs.materialCostPerKg * (1 + deltas.materialDeltaPct / 100),
  laborRate: inputs.laborRate * (1 + deltas.laborDeltaPct / 100),
  scrapRatePct: Math.max(0, inputs.scrapRatePct * (1 + deltas.yieldDeltaPct / 100)),
  overheadRatePct: Math.max(0, inputs.overheadRatePct * (1 + deltas.overheadDeltaPct / 100)),
  logisticsCost: Math.max(0, inputs.logisticsCost * (1 + deltas.logisticsDeltaPct / 100)),
  annualVolume: Math.max(1, Math.round(inputs.annualVolume * (1 + deltas.volumeDeltaPct / 100))),
  toolingAmortizationQty: Math.max(1, Math.round(inputs.toolingAmortizationQty * (1 + deltas.volumeDeltaPct / 100))),
});

export const hydrateModel = (input: ModelHydrationInput): ShouldCostModel => {
  const breakdown = calculateBreakdown(input.inputs);
  const assumptions = buildAssumptions(input.inputs, breakdown, input.assumptionMeta);
  const savingsOpportunity = roundCurrency(Math.max(0, input.currentQuote - breakdown.total));

  return {
    id: input.id,
    subassemblyId: input.subassemblyId,
    version: input.version,
    status: input.status,
    inputs: input.inputs,
    shouldCost: breakdown.total,
    targetCost: input.targetCost,
    currentQuote: input.currentQuote,
    savingsOpportunity,
    assumptions,
    breakdown,
    sensitivities: buildSensitivities(input.inputs),
    versionHistory: input.versionHistory,
    lastReviewedAt: input.lastReviewedAt,
    createdAt: input.createdAt,
    updatedAt: input.updatedAt,
  };
};
