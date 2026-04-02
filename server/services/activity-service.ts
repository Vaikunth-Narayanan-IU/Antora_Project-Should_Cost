import { getStore } from "../data/store.js";

export const getActivityFeed = () => {
  const store = getStore();
  return {
    events: store.auditEvents.slice().sort((left, right) => new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime()),
    users: store.users,
    comments: store.comments,
    models: store.models,
    opportunities: store.opportunities,
  };
};
