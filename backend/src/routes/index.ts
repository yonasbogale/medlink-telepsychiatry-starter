import { Router } from "express";
import { healthRouter } from "./health.routes";
import { overviewRouter } from "./overview.routes";
import { appointmentsRouter } from "./appointments.routes";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/overview", overviewRouter);
apiRouter.use("/appointments", appointmentsRouter);
