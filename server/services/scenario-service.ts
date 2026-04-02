import type { Scenario, ScenarioDelta } from "../../shared/domain.js";
import { getStore, mutateStore } from "../data/store.js";
import { applyScenario, hydrateModel } from "../utils/cost-engine.js";
import { createId } from "../utils/id.js";

export const listScenarios = () => {
  const store = getStore();
  return { scenarios: store.scenarios, models: store.models, users: store.users };
};

export const createScenario = (payload: {
  modelId: string;
  name: string;
  createdBy: string;
  notes: string;
  deltas: ScenarioDelta;
}) =>
  mutateStore((store) => {
    const model = store.models.find((item) => item.id === payload.modelId);
    if (!model) {
      return;
    }

    const recalculated = hydrateModel({
      id: model.id,
      subassemblyId: model.subassemblyId,
      version: model.version,
      status: model.status,
      inputs: applyScenario(model.inputs, payload.deltas),
      targetCost: model.targetCost,
      currentQuote: model.currentQuote,
      assumptionMeta: Object.fromEntries(
        model.assumptions.map((assumption) => [
          assumption.driver,
          {
            source: assumption.source,
            ownerId: assumption.ownerId,
            lastUpdated: assumption.lastUpdated,
            notes: assumption.notes,
            confidence: assumption.confidence,
          },
        ]),
      ),
      versionHistory: model.versionHistory,
      lastReviewedAt: model.lastReviewedAt,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    });

    const scenario: Scenario = {
      id: createId("scn"),
      modelId: payload.modelId,
      name: payload.name,
      createdBy: payload.createdBy,
      createdAt: new Date().toISOString(),
      notes: payload.notes,
      deltas: payload.deltas,
      resultingCost: recalculated.shouldCost,
      savingsDelta: Number((model.shouldCost - recalculated.shouldCost).toFixed(2)),
      narrative:
        recalculated.shouldCost < model.shouldCost
          ? "Scenario improves should-cost and is worth carrying into the next sourcing review."
          : "Scenario raises should-cost and should be treated as a downside case.",
    };

    store.scenarios.unshift(scenario);
    store.auditEvents.unshift({
      id: createId("evt"),
      actorId: payload.createdBy,
      timestamp: new Date().toISOString(),
      entityType: "scenario",
      entityId: scenario.id,
      action: "created",
      summary: `Created scenario ${scenario.name}.`,
    });
  });
