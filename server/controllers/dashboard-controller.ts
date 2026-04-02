import type { Request, Response } from "express";
import { getDashboardPayload } from "../services/dashboard-service.js";

export const getDashboard = (_req: Request, res: Response) => {
  res.json({
    dashboard: getDashboardPayload(),
  });
};
