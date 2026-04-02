export type ThemeMode = "dark" | "light";

export type UserRole =
  | "Product Development / TPM"
  | "Engineering"
  | "Supply Chain / Sourcing"
  | "Manager / Executive";

export interface User {
  id: string;
  name: string;
  initials: string;
  role: UserRole;
  team: string;
  accent: string;
}

export interface Comment {
  id: string;
  entityType: "model" | "opportunity";
  entityId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface Subassembly {
  id: string;
  code: string;
  name: string;
  category: string;
  materialType: string;
  manufacturingProcess: string;
  supplierRegion: string;
  ownerId: string;
  targetCost: number;
  currentQuote: number;
  historicalQuote: number;
  status: "Active" | "Review" | "Hold";
  tags: string[];
  updatedAt: string;
}

export type AssumptionCategory =
  | "material"
  | "labor"
  | "overhead"
  | "yield"
  | "packaging"
  | "logistics"
  | "tooling"
  | "volume"
  | "process"
  | "quality";

export interface Assumption {
  id: string;
  driver: string;
  label: string;
  category: AssumptionCategory;
  value: number;
  unit: string;
  source: string;
  ownerId: string;
  confidence: number;
  costContribution: number;
  notes: string;
  lastUpdated: string;
  status: "current" | "stale" | "needs-review";
}

export interface ModelVersion {
  version: number;
  updatedAt: string;
  updatedBy: string;
  shouldCost: number;
  summary: string;
}

export interface CostBreakdown {
  material: number;
  labor: number;
  overhead: number;
  yieldLoss: number;
  packaging: number;
  logistics: number;
  toolingAmortized: number;
  qualityReserve: number;
  total: number;
}

export interface SensitivityItem {
  driver: string;
  deltaPct: number;
  costDelta: number;
  narrative: string;
}

export interface ScenarioDelta {
  materialDeltaPct: number;
  laborDeltaPct: number;
  yieldDeltaPct: number;
  overheadDeltaPct: number;
  logisticsDeltaPct: number;
  volumeDeltaPct: number;
}

export interface ShouldCostInputs {
  moduleName: string;
  partCategory: string;
  materialType: string;
  manufacturingProcess: string;
  annualVolume: number;
  supplierRegion: string;
  materialMassKg: number;
  materialCostPerKg: number;
  laborHours: number;
  laborRate: number;
  overheadRatePct: number;
  scrapRatePct: number;
  packagingCost: number;
  logisticsCost: number;
  toolingCost: number;
  toolingAmortizationQty: number;
  designComplexityScore: number;
  processMultiplier: number;
  confidenceLevel: number;
  sourceNotes: string;
  reviewerComments: string;
}

export interface ShouldCostModel {
  id: string;
  subassemblyId: string;
  version: number;
  status: "Draft" | "In Review" | "Approved";
  inputs: ShouldCostInputs;
  shouldCost: number;
  targetCost: number;
  currentQuote: number;
  savingsOpportunity: number;
  assumptions: Assumption[];
  breakdown: CostBreakdown;
  sensitivities: SensitivityItem[];
  versionHistory: ModelVersion[];
  lastReviewedAt: string;
  createdAt: string;
  updatedAt: string;
}

export type OpportunityStatus =
  | "new"
  | "in review"
  | "approved"
  | "blocked"
  | "implemented"
  | "stale";

export interface OpportunityImpact {
  field: "materialType" | "supplierRegion" | "manufacturingProcess" | "yield" | "labor" | "packaging";
  currentValue: string;
  proposedValue: string;
}

export interface OpportunityHistoryEvent {
  id: string;
  timestamp: string;
  actorId: string;
  summary: string;
}

export interface CostOpportunity {
  id: string;
  name: string;
  subassemblyId: string;
  linkedModelId: string;
  description: string;
  estimatedSavings: number;
  status: OpportunityStatus;
  ownerId: string;
  confidence: number;
  priority: "critical" | "high" | "medium" | "low";
  aiFlags: string[];
  tags: string[];
  impactAreas: OpportunityImpact[];
  staleDays: number;
  executionUrgency: number;
  priorityScore: number;
  lastUpdated: string;
  history: OpportunityHistoryEvent[];
}

export type ReviewFlagType = "duplicate" | "stale" | "conflict" | "priority" | "missing-data";

export interface ReviewFlagAction {
  label: string;
  kind: "create-task" | "mark-resolved" | "open-model" | "open-opportunity";
  payload?: Record<string, string | number>;
}

export interface ReviewFlag {
  id: string;
  type: ReviewFlagType;
  entityType: "model" | "opportunity" | "subassembly";
  entityId: string;
  title: string;
  summary: string;
  severity: "critical" | "high" | "medium" | "low";
  score: number;
  createdAt: string;
  relatedIds: string[];
  actions: ReviewFlagAction[];
  metadata?: Record<string, string | number | boolean>;
  resolved: boolean;
}

export interface Scenario {
  id: string;
  modelId: string;
  name: string;
  createdBy: string;
  createdAt: string;
  notes: string;
  deltas: ScenarioDelta;
  resultingCost: number;
  savingsDelta: number;
  narrative: string;
}

export interface AuditEvent {
  id: string;
  actorId: string;
  timestamp: string;
  entityType: "model" | "opportunity" | "review" | "scenario";
  entityId: string;
  action: string;
  summary: string;
}

export interface DashboardKpi {
  label: string;
  value: string;
  delta: string;
  tone: "teal" | "amber" | "blue" | "rose";
}

export interface TrendPoint {
  month: string;
  shouldCost: number;
  targetCost: number;
  currentQuote: number;
}

export interface SavingsPipelineStage {
  stage: string;
  count: number;
  value: number;
}

export interface DashboardPayload {
  kpis: DashboardKpi[];
  trends: TrendPoint[];
  savingsPipeline: SavingsPipelineStage[];
  priorityQueue: CostOpportunity[];
  reviewNow: ReviewFlag[];
  featuredModels: ShouldCostModel[];
  executiveSummary: string;
}

export interface ReviewCenterPayload {
  summary: string;
  duplicates: ReviewFlag[];
  staleAssumptions: ReviewFlag[];
  conflicts: ReviewFlag[];
  priorities: ReviewFlag[];
  suggestedActions: ReviewFlag[];
}

export interface AppSeed {
  users: User[];
  subassemblies: Subassembly[];
  models: ShouldCostModel[];
  opportunities: CostOpportunity[];
  reviewFlags: ReviewFlag[];
  scenarios: Scenario[];
  auditEvents: AuditEvent[];
  comments: Comment[];
}
