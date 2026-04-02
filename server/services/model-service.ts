import type { ShouldCostInputs } from "../../shared/domain.js";
import { getStore, mutateStore } from "../data/store.js";
import { hydrateModel } from "../utils/cost-engine.js";
import { createId } from "../utils/id.js";

export const listModels = () => {
  const store = getStore();
  return { models: store.models, subassemblies: store.subassemblies, users: store.users };
};

export const getModelById = (id: string) => {
  const store = getStore();
  const model = store.models.find((item) => item.id === id);

  if (!model) {
    return null;
  }

  return {
    model,
    subassembly: store.subassemblies.find((item) => item.id === model.subassemblyId) ?? null,
    users: store.users,
  };
};

const assumptionMetaFromModel = (modelId: string) => {
  const existing = getStore().models.find((item) => item.id === modelId);
  if (!existing) {
    return {};
  }

  return Object.fromEntries(
    existing.assumptions.map((assumption) => [
      assumption.driver,
      {
        source: assumption.source,
        ownerId: assumption.ownerId,
        lastUpdated: new Date().toISOString(),
        notes: assumption.notes,
        confidence: assumption.confidence,
      },
    ]),
  );
};

export const createModel = (status: "Draft" | "In Review" | "Approved", inputs: ShouldCostInputs) =>
  mutateStore((store) => {
    const subassemblyId = createId("sub");
    const modelId = createId("model");
    const ownerId = "usr_mchen";

    store.subassemblies.unshift({
      id: subassemblyId,
      code: `SUB-${store.subassemblies.length + 1}`.toUpperCase(),
      name: inputs.moduleName,
      category: inputs.partCategory,
      materialType: inputs.materialType,
      manufacturingProcess: inputs.manufacturingProcess,
      supplierRegion: inputs.supplierRegion,
      ownerId,
      targetCost: 0,
      currentQuote: 0,
      historicalQuote: 0,
      status: "Review",
      tags: ["new model"],
      updatedAt: new Date().toISOString(),
    });

    const model = hydrateModel({
      id: modelId,
      subassemblyId,
      version: 1,
      status,
      inputs,
      targetCost: 0,
      currentQuote: 0,
      assumptionMeta: {
        materialCostPerKg: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        laborRate: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        overheadRatePct: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        scrapRatePct: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        packagingCost: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        logisticsCost: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        toolingCost: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        annualVolume: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        processMultiplier: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
        designComplexityScore: {
          source: "Newly entered from builder",
          ownerId,
          lastUpdated: new Date().toISOString(),
          notes: "Initial model draft.",
          confidence: inputs.confidenceLevel,
        },
      },
      versionHistory: [
        {
          version: 1,
          updatedAt: new Date().toISOString(),
          updatedBy: ownerId,
          shouldCost: 0,
          summary: "Initial builder draft created.",
        },
      ],
      lastReviewedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    model.versionHistory[0]!.shouldCost = model.shouldCost;
    store.models.unshift(model);
    store.auditEvents.unshift({
      id: createId("evt"),
      actorId: ownerId,
      timestamp: new Date().toISOString(),
      entityType: "model",
      entityId: model.id,
      action: "created",
      summary: `Created new should-cost model for ${inputs.moduleName}.`,
    });
  });

export const updateModel = (
  id: string,
  payload: { status?: "Draft" | "In Review" | "Approved"; inputs?: Partial<ShouldCostInputs> },
) =>
  mutateStore((store) => {
    const index = store.models.findIndex((item) => item.id === id);
    if (index === -1) {
      return;
    }

    const existing = store.models[index]!;
    const nextInputs: ShouldCostInputs = {
      ...existing.inputs,
      ...payload.inputs,
    };
    const nextVersion = existing.version + 1;
    const nextModel = hydrateModel({
      id: existing.id,
      subassemblyId: existing.subassemblyId,
      version: nextVersion,
      status: payload.status ?? existing.status,
      inputs: nextInputs,
      targetCost: existing.targetCost,
      currentQuote: existing.currentQuote,
      assumptionMeta: assumptionMetaFromModel(existing.id),
      versionHistory: [
        ...existing.versionHistory,
        {
          version: nextVersion,
          updatedAt: new Date().toISOString(),
          updatedBy: "usr_mchen",
          shouldCost: 0,
          summary: "Model updated from the should-cost builder.",
        },
      ],
      lastReviewedAt: new Date().toISOString(),
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    });

    const lastEntry = nextModel.versionHistory[nextModel.versionHistory.length - 1];
    if (lastEntry) {
      lastEntry.shouldCost = nextModel.shouldCost;
    }

    store.models[index] = nextModel;
    const subassembly = store.subassemblies.find((item) => item.id === existing.subassemblyId);
    if (subassembly) {
      subassembly.name = nextInputs.moduleName;
      subassembly.category = nextInputs.partCategory;
      subassembly.materialType = nextInputs.materialType;
      subassembly.manufacturingProcess = nextInputs.manufacturingProcess;
      subassembly.supplierRegion = nextInputs.supplierRegion;
      subassembly.updatedAt = new Date().toISOString();
    }

    store.auditEvents.unshift({
      id: createId("evt"),
      actorId: "usr_mchen",
      timestamp: new Date().toISOString(),
      entityType: "model",
      entityId: id,
      action: "updated",
      summary: `Updated ${nextInputs.moduleName} to version ${nextVersion}.`,
    });
  });
