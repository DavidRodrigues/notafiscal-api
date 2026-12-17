import { Router } from "express";
import { pingDatabase } from "../db/client";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({
    status: "ok",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

healthRouter.get("/ready", async (_req, res) => {
  try {
    await pingDatabase();
    res.json({ status: "ready", database: "up" });
  } catch {
    res.status(503).json({ status: "unavailable", database: "down" });
  }
});