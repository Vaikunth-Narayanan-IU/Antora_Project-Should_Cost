import type { Request, Response } from "express";
import { reviewFlagResolveSchema } from "../../shared/schemas.js";
import { getReviewCenter, resolveReviewFlag } from "../services/review-service.js";

export const getReviewFlags = (_req: Request, res: Response) => {
  res.json(getReviewCenter());
};

export const patchReviewFlag = (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = reviewFlagResolveSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid review flag payload", issues: parsed.error.flatten() });
    return;
  }

  resolveReviewFlag(id, parsed.data.resolved);
  res.json(getReviewCenter());
};
