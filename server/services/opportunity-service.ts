import { getStore, mutateStore } from "../data/store.js";
import { createId } from "../utils/id.js";
import { calculatePriorityScore } from "../utils/review-engine.js";
import type { CostOpportunity } from "../../shared/domain.js";

export const listOpportunities = () => {
  const store = getStore();
  return {
    opportunities: store.opportunities,
    subassemblies: store.subassemblies,
    users: store.users,
    models: store.models,
  };
};

export const createOpportunity = (
  payload: Omit<CostOpportunity, "id" | "priorityScore" | "lastUpdated" | "staleDays" | "history" | "aiFlags">,
) =>
  mutateStore((store) => {
    const now = new Date().toISOString();
    const opportunity: CostOpportunity = {
      id: createId("opp"),
      ...payload,
      staleDays: 0,
      priorityScore: 0,
      lastUpdated: now,
      aiFlags: [],
      history: [
        {
          id: createId("hist"),
          timestamp: now,
          actorId: payload.ownerId,
          summary: "Opportunity created from review action.",
        },
      ],
    };

    opportunity.priorityScore = calculatePriorityScore(opportunity);
    store.opportunities.unshift(opportunity);
    store.auditEvents.unshift({
      id: createId("evt"),
      actorId: payload.ownerId,
      timestamp: now,
      entityType: "opportunity",
      entityId: opportunity.id,
      action: "created",
      summary: `Created opportunity ${opportunity.name}.`,
    });
  });

export const updateOpportunity = (id: string, payload: Partial<CostOpportunity>) =>
  mutateStore((store) => {
    const opportunity = store.opportunities.find((item) => item.id === id);
    if (!opportunity) {
      return;
    }

    Object.assign(opportunity, payload, { lastUpdated: new Date().toISOString() });
    opportunity.priorityScore = calculatePriorityScore(opportunity);
    opportunity.history.unshift({
      id: createId("hist"),
      timestamp: new Date().toISOString(),
      actorId: payload.ownerId ?? opportunity.ownerId,
      summary: "Opportunity record updated from tracker.",
    });
    store.auditEvents.unshift({
      id: createId("evt"),
      actorId: payload.ownerId ?? opportunity.ownerId,
      timestamp: new Date().toISOString(),
      entityType: "opportunity",
      entityId: opportunity.id,
      action: "updated",
      summary: `Updated ${opportunity.name}.`,
    });
  });
