import { Router } from "express";
import { getDashboard } from "../controllers/dashboard-controller.js";
import { getModels, getModel, patchModel, postModel } from "../controllers/model-controller.js";
import { getOpportunities, patchOpportunity, postOpportunity } from "../controllers/opportunity-controller.js";
import { getReviewFlags, patchReviewFlag } from "../controllers/review-controller.js";
import { getScenarios, postScenario } from "../controllers/scenario-controller.js";
import { getActivity } from "../controllers/activity-controller.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

apiRouter.get("/dashboard", getDashboard);
apiRouter.get("/should-cost-models", getModels);
apiRouter.post("/should-cost-models", postModel);
apiRouter.get("/should-cost-models/:id", getModel);
apiRouter.patch("/should-cost-models/:id", patchModel);
apiRouter.get("/opportunities", getOpportunities);
apiRouter.post("/opportunities", postOpportunity);
apiRouter.patch("/opportunities/:id", patchOpportunity);
apiRouter.get("/review-flags", getReviewFlags);
apiRouter.patch("/review-flags/:id", patchReviewFlag);
apiRouter.get("/scenarios", getScenarios);
apiRouter.post("/scenarios", postScenario);
apiRouter.get("/activity", getActivity);
