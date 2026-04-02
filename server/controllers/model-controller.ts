import type { Request, Response } from "express";
import { shouldCostModelCreateSchema, shouldCostModelPatchSchema } from "../../shared/schemas.js";
import { createModel, getModelById, listModels, updateModel } from "../services/model-service.js";

export const getModels = (_req: Request, res: Response) => {
  res.json(listModels());
};

export const getModel = (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const payload = getModelById(id);

  if (!payload) {
    res.status(404).json({ message: "Model not found" });
    return;
  }

  res.json(payload);
};

export const postModel = (req: Request, res: Response) => {
  const parsed = shouldCostModelCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid should-cost model payload", issues: parsed.error.flatten() });
    return;
  }

  createModel(parsed.data.status, parsed.data.inputs);
  res.status(201).json(listModels());
};

export const patchModel = (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const parsed = shouldCostModelPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid should-cost model patch payload", issues: parsed.error.flatten() });
    return;
  }

  const existing = getModelById(id);
  if (!existing) {
    res.status(404).json({ message: "Model not found" });
    return;
  }

  updateModel(id, parsed.data);
  res.json(getModelById(id));
};
