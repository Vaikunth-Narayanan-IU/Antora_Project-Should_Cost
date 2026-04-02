import type { AppSeed } from "../../shared/domain.js";
import { createSeedData } from "./seed.js";
import { buildReviewFlags, enrichOpportunities } from "../utils/review-engine.js";

const state = {
  data: createSeedData(),
};

export const getStore = () => state.data;

export const syncStore = (data: AppSeed) => {
  data.opportunities = enrichOpportunities(data.opportunities);
  data.reviewFlags = buildReviewFlags(data);
};

export const mutateStore = (mutator: (data: AppSeed) => void) => {
  mutator(state.data);
  syncStore(state.data);
  return state.data;
};
