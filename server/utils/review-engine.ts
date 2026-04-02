import type {
  AppSeed,
  CostOpportunity,
  ReviewCenterPayload,
  ReviewFlag,
  ReviewFlagType,
} from "../../shared/domain.js";
import { createId } from "./id.js";

const tokenize = (value: string) =>
  new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length > 2),
  );

const similarity = (left: string, right: string) => {
  const a = tokenize(left);
  const b = tokenize(right);
  const intersection = [...a].filter((token) => b.has(token)).length;
  const union = new Set([...a, ...b]).size || 1;
  return intersection / union;
};

export const calculatePriorityScore = (opportunity: Omit<CostOpportunity, "priorityScore"> | CostOpportunity) => {
  const normalizedSavings = Math.min(opportunity.estimatedSavings / 150_000, 1) * 40;
  const confidenceScore = opportunity.confidence * 24;
  const urgencyScore = opportunity.executionUrgency * 2.6;
  const ageScore = Math.min(opportunity.staleDays / 180, 1) * 14;
  const statusScore =
    {
      new: 11,
      "in review": 9,
      approved: 6,
      blocked: 2,
      implemented: -6,
      stale: -9,
    }[opportunity.status] ?? 0;
  const priorityBoost =
    {
      critical: 10,
      high: 6,
      medium: 2,
      low: -2,
    }[opportunity.priority] ?? 0;

  return Number((normalizedSavings + confidenceScore + urgencyScore + ageScore + statusScore + priorityBoost).toFixed(1));
};

const buildFlag = (
  type: ReviewFlagType,
  input: Omit<ReviewFlag, "id" | "type">,
): ReviewFlag => ({
  id: createId("flag"),
  type,
  ...input,
});

export const enrichOpportunities = (opportunities: CostOpportunity[]) =>
  opportunities.map((opportunity) => ({
    ...opportunity,
    priorityScore: calculatePriorityScore(opportunity),
  }));

export const buildReviewFlags = (seed: AppSeed): ReviewFlag[] => {
  const flags: ReviewFlag[] = [];
  const activeOpportunities = seed.opportunities.filter(
    (item) => item.status !== "implemented" && item.status !== "stale",
  );

  for (let index = 0; index < activeOpportunities.length; index += 1) {
    for (let inner = index + 1; inner < activeOpportunities.length; inner += 1) {
      const left = activeOpportunities[index];
      const right = activeOpportunities[inner];
      const textSimilarity = similarity(
        `${left.name} ${left.tags.join(" ")} ${left.description}`,
        `${right.name} ${right.tags.join(" ")} ${right.description}`,
      );
      const sameSubassembly = left.subassemblyId === right.subassemblyId;
      const score = textSimilarity + (sameSubassembly ? 0.22 : 0);

      if (score >= 0.62) {
        flags.push(
          buildFlag("duplicate", {
            entityType: "opportunity",
            entityId: left.id,
            title: `Potential duplicate opportunity: ${left.name}`,
            summary: `${left.name} overlaps with ${right.name}. Similarity signals suggest one review cycle should consolidate these entries.`,
            severity: score > 0.84 ? "high" : "medium",
            score: Number((score * 100).toFixed(1)),
            createdAt: new Date().toISOString(),
            relatedIds: [right.id],
            actions: [
              { label: "Open opportunity", kind: "open-opportunity", payload: { opportunityId: left.id } },
              { label: "Mark resolved", kind: "mark-resolved", payload: { flagTarget: left.id } },
            ],
            metadata: { similarity: Number((score * 100).toFixed(1)) },
            resolved: false,
          }),
        );
      }
    }
  }

  seed.models.forEach((model) => {
    const staleAssumptions = model.assumptions.filter((assumption) => assumption.status === "stale");
    if (staleAssumptions.length > 0) {
      flags.push(
        buildFlag("stale", {
          entityType: "model",
          entityId: model.id,
          title: `${model.inputs.moduleName} has stale assumptions`,
          summary: `${staleAssumptions.length} assumptions are older than the review threshold. Refresh the oldest inputs before approving the next cost release.`,
          severity: staleAssumptions.length > 2 ? "critical" : "high",
          score: staleAssumptions.length * 18,
          createdAt: new Date().toISOString(),
          relatedIds: staleAssumptions.map((assumption) => assumption.id),
          actions: [
            { label: "Open model", kind: "open-model", payload: { modelId: model.id } },
            { label: "Create task", kind: "create-task", payload: { modelId: model.id } },
          ],
          metadata: { staleCount: staleAssumptions.length },
          resolved: false,
        }),
      );
    }

    if (model.inputs.confidenceLevel < 0.68 || model.inputs.sourceNotes.toLowerCase().includes("pending")) {
      flags.push(
        buildFlag("missing-data", {
          entityType: "model",
          entityId: model.id,
          title: `${model.inputs.moduleName} needs stronger evidence`,
          summary: "Source evidence is incomplete or low confidence. This model should not anchor a savings commitment until sourcing inputs are refreshed.",
          severity: "medium",
          score: Number(((1 - model.inputs.confidenceLevel) * 100).toFixed(1)),
          createdAt: new Date().toISOString(),
          relatedIds: [],
          actions: [{ label: "Open model", kind: "open-model", payload: { modelId: model.id } }],
          resolved: false,
        }),
      );
    }
  });

  const opportunitiesBySubassembly = new Map<string, CostOpportunity[]>();
  activeOpportunities.forEach((opportunity) => {
    const current = opportunitiesBySubassembly.get(opportunity.subassemblyId) ?? [];
    current.push(opportunity);
    opportunitiesBySubassembly.set(opportunity.subassemblyId, current);
  });

  opportunitiesBySubassembly.forEach((opportunities) => {
    for (let index = 0; index < opportunities.length; index += 1) {
      for (let inner = index + 1; inner < opportunities.length; inner += 1) {
        const left = opportunities[index];
        const right = opportunities[inner];
        const leftAreas = new Map(left.impactAreas.map((area) => [area.field, area.proposedValue]));
        const conflicts = right.impactAreas.filter(
          (area) => leftAreas.has(area.field) && leftAreas.get(area.field) !== area.proposedValue,
        );

        if (conflicts.length > 0) {
          flags.push(
            buildFlag("conflict", {
              entityType: "opportunity",
              entityId: left.id,
              title: `Conflicting execution path on ${conflicts[0]?.field ?? "shared driver"}`,
              summary: `${left.name} and ${right.name} propose incompatible changes on the same subassembly. Resolve the sourcing direction before pushing both forward.`,
              severity: "critical",
              score: conflicts.length * 32,
              createdAt: new Date().toISOString(),
              relatedIds: [right.id],
              actions: [
                { label: "Open opportunity", kind: "open-opportunity", payload: { opportunityId: left.id } },
                { label: "Open opportunity", kind: "open-opportunity", payload: { opportunityId: right.id } },
              ],
              metadata: { conflictField: conflicts[0]?.field ?? "shared" },
              resolved: false,
            }),
          );
        }
      }
    }
  });

  activeOpportunities
    .slice()
    .sort((left, right) => right.priorityScore - left.priorityScore)
    .slice(0, 5)
    .forEach((opportunity) => {
      flags.push(
        buildFlag("priority", {
          entityType: "opportunity",
          entityId: opportunity.id,
          title: `${opportunity.name} should move in the next review cycle`,
          summary: `This item combines high savings, strong confidence, and execution urgency. It is currently one of the highest leverage actions in the queue.`,
          severity: opportunity.priority === "critical" ? "critical" : "high",
          score: opportunity.priorityScore,
          createdAt: new Date().toISOString(),
          relatedIds: [],
          actions: [{ label: "Open opportunity", kind: "open-opportunity", payload: { opportunityId: opportunity.id } }],
          metadata: { priorityScore: opportunity.priorityScore },
          resolved: false,
        }),
      );
    });

  return flags.sort((left, right) => right.score - left.score);
};

export const buildReviewCenterPayload = (seed: AppSeed): ReviewCenterPayload => {
  const unresolved = seed.reviewFlags.filter((flag) => !flag.resolved);
  const duplicates = unresolved.filter((flag) => flag.type === "duplicate");
  const staleAssumptions = unresolved.filter((flag) => flag.type === "stale");
  const conflicts = unresolved.filter((flag) => flag.type === "conflict");
  const priorities = unresolved.filter((flag) => flag.type === "priority");
  const suggestedActions = unresolved
    .filter((flag) => flag.actions.some((action) => action.kind === "create-task" || action.kind === "mark-resolved"))
    .slice(0, 6);

  return {
    summary: `${duplicates.length} duplicate paths, ${staleAssumptions.length} stale assumption clusters, and ${conflicts.length} active conflicts need attention before the next sourcing review.`,
    duplicates,
    staleAssumptions,
    conflicts,
    priorities,
    suggestedActions,
  };
};
