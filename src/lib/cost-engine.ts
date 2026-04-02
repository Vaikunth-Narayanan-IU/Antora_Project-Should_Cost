import type { CostBreakdown, ScenarioDelta, ShouldCostInputs } from "@shared/domain";

const roundCurrency = (value: number) => Number(value.toFixed(2));

export const calculateBreakdown = (inputs: ShouldCostInputs): CostBreakdown => {
  const material = inputs.materialMassKg * inputs.materialCostPerKg;
  const yieldLoss = material * (inputs.scrapRatePct / 100);
  const labor = inputs.laborHours * inputs.laborRate * inputs.processMultiplier * (1 + inputs.designComplexityScore * 0.035);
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
