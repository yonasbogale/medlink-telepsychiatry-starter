import { Router } from "express";
import { z } from "zod";

export const appointmentsRouter = Router();

const appointmentInput = z.object({
  patientId: z.string().min(1),
  clinicianId: z.string().min(1),
  scheduledAt: z.string().datetime(),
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
