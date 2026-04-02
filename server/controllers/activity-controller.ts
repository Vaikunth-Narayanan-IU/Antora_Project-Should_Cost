import type { Request, Response } from "express";
import { getActivityFeed } from "../services/activity-service.js";

export const getActivity = (_req: Request, res: Response) => {
  res.json(getActivityFeed());
};
