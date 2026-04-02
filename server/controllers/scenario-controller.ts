import type { Request, Response } from "express";
import { scenarioCreateSchema } from "../../shared/schemas.js";
import { createScenario, listScenarios } from "../services/scenario-service.js";

export const getScenarios = (_req: Request, res: Response) => {
  res.json(listScenarios());
};

export const postScenario = (req: Request, res: Response) => {
  const parsed = scenarioCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid scenario payload", issues: parsed.error.flatten() });
    return;
  }

  createScenario(parsed.data);
  res.status(201).json(listScenarios());
};
