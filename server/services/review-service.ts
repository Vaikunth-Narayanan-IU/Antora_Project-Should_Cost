import { getStore, mutateStore } from "../data/store.js";
import { buildReviewCenterPayload } from "../utils/review-engine.js";
import { createId } from "../utils/id.js";

export const getReviewCenter = () => {
  const store = getStore();
  return {
    reviewCenter: buildReviewCenterPayload(store),
    reviewFlags: store.reviewFlags,
    users: store.users,
    subassemblies: store.subassemblies,
    opportunities: store.opportunities,
    models: store.models,
  };
};

export const resolveReviewFlag = (id: string, resolved: boolean) =>
  mutateStore((store) => {
    const flag = store.reviewFlags.find((item) => item.id === id);
    if (!flag) {
      return;
    }

    flag.resolved = resolved;
    store.auditEvents.unshift({
      id: createId("evt"),
      actorId: "usr_mchen",
      timestamp: new Date().toISOString(),
      entityType: "review",
      entityId: flag.id,
      action: resolved ? "resolved" : "reopened",
      summary: `${flag.title} was ${resolved ? "resolved" : "reopened"}.`,
    });
  });
