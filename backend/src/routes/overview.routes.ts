import { Router } from "express";

export const overviewRouter = Router();

// Starter endpoint only. Add authentication, authorization and tenant scoping before clinical use.
overviewRouter.get("/", (_req, res) => {
  res.json({
    data: {
      appointmentsToday: 24,
      activePatients: 1280,
      availableDoctors: 18,
      followUpsDue: 36,
    },
  });
});
