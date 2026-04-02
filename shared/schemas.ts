import { z } from "zod";

const impactFieldSchema = z.enum([
  "materialType",
  "supplierRegion",
  "manufacturingProcess",
  "yield",
  "labor",
  "packaging",
]);

export const shouldCostInputsSchema = z.object({
  moduleName: z.string().min(3).max(120),
  partCategory: z.string().min(3).max(80),
  materialType: z.string().min(2).max(80),
  manufacturingProcess: z.string().min(3).max(120),
  annualVolume: z.coerce.number().min(1).max(1_000_000),
  supplierRegion: z.string().min(2).max(80),
  materialMassKg: z.coerce.number().min(0.1).max(5_000),
  materialCostPerKg: z.coerce.number().min(0.01).max(10_000),
  laborHours: z.coerce.number().min(0).max(10_000),
  laborRate: z.coerce.number().min(0).max(1_000),
  overheadRatePct: z.coerce.number().min(0).max(300),
  scrapRatePct: z.coerce.number().min(0).max(95),
  packagingCost: z.coerce.number().min(0).max(100_000),
  logisticsCost: z.coerce.number().min(0).max(100_000),
  toolingCost: z.coerce.number().min(0).max(10_000_000),
  toolingAmortizationQty: z.coerce.number().min(1).max(10_000_000),
  designComplexityScore: z.coerce.number().min(1).max(10),
  processMultiplier: z.coerce.number().min(0.4).max(3),
  confidenceLevel: z.coerce.number().min(0.1).max(1),
  sourceNotes: z.string().min(10).max(2_000),
  reviewerComments: z.string().min(2).max(2_000),
});

export const shouldCostModelCreateSchema = z.object({
  status: z.enum(["Draft", "In Review", "Approved"]).default("In Review"),
  inputs: shouldCostInputsSchema,
});

export const shouldCostModelPatchSchema = z.object({
  status: z.enum(["Draft", "In Review", "Approved"]).optional(),
  inputs: shouldCostInputsSchema.partial().optional(),
});

export const opportunityImpactSchema = z.object({
  field: impactFieldSchema,
  currentValue: z.string().min(1).max(120),
  proposedValue: z.string().min(1).max(120),
});

export const opportunityCreateSchema = z.object({
  name: z.string().min(4).max(120),
  subassemblyId: z.string().min(2),
  linkedModelId: z.string().min(2),
  description: z.string().min(12).max(2_000),
  estimatedSavings: z.coerce.number().min(1).max(100_000_000),
  status: z.enum(["new", "in review", "approved", "blocked", "implemented", "stale"]).default("new"),
  ownerId: z.string().min(2),
  confidence: z.coerce.number().min(0.1).max(1),
  priority: z.enum(["critical", "high", "medium", "low"]).default("medium"),
  tags: z.array(z.string().min(1).max(40)).max(8).default([]),
  impactAreas: z.array(opportunityImpactSchema).max(4).default([]),
  executionUrgency: z.coerce.number().min(1).max(10).default(5),
});

export const opportunityPatchSchema = opportunityCreateSchema.partial();

export const scenarioCreateSchema = z.object({
  modelId: z.string().min(2),
  name: z.string().min(3).max(120),
  createdBy: z.string().min(2),
  notes: z.string().min(8).max(1_000),
  deltas: z.object({
    materialDeltaPct: z.coerce.number().min(-60).max(60),
    laborDeltaPct: z.coerce.number().min(-60).max(60),
    yieldDeltaPct: z.coerce.number().min(-60).max(60),
    overheadDeltaPct: z.coerce.number().min(-60).max(60),
    logisticsDeltaPct: z.coerce.number().min(-60).max(60),
    volumeDeltaPct: z.coerce.number().min(-90).max(300),
  }),
});

export const reviewFlagResolveSchema = z.object({
  resolved: z.boolean(),
});
