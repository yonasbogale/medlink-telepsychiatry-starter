import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

export const appointmentsRouter = Router();

const appointmentInput = z.object({
  patientId: z.string().min(1),
  clinicianId: z.string().min(1),
  scheduledAt: z.string().datetime(),
});

appointmentsRouter.get("/", async (_req, res) => {
  try {
    const rows = await prisma.appointment.findMany({
      take: 20,
      orderBy: { scheduledAt: "asc" },
    });
    res.json({ data: rows });
  } catch {
    res.json({ data: [] });
  }
});

appointmentsRouter.post("/validate", (req, res) => {
  const parsed = appointmentInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid appointment details",
      errors: parsed.error.flatten(),
    });
  }

  return res.status(200).json({
    message: "Input validated. Connect authenticated booking service before use.",
  });
});
