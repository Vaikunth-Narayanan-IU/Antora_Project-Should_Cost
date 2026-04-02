import type { Request, Response } from "express";
import { opportunityCreateSchema, opportunityPatchSchema } from "../../shared/schemas.js";
import { createOpportunity, listOpportunities, updateOpportunity } from "../services/opportunity-service.js";

export const getOpportunities = (_req: Request, res: Response) => {
  res.json(listOpportunities());
};

export const postOpportunity = (req: Request, res: Response) => {
  const parsed = opportunityCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid opportunity payload", issues: parsed.error.flatten() });
    return;
  }

  createOpportunity(parsed.data);
  res.status(201).json(listOpportunities());
};

export const patchOpportunity = (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = opportunityPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid opportunity patch payload", issues: parsed.error.flatten() });
    return;
  }

  updateOpportunity(id, parsed.data);
  res.json(listOpportunities());
};
