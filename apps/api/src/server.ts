import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.WEB_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ data: { status: "ok", service: "medlink-api", timestamp: new Date().toISOString() } });
});

// Starter endpoint only. Add authentication, authorization and tenant scoping before clinical use.
app.get("/api/overview", (_req, res) => {
  res.json({ data: {
    appointmentsToday: 24,
    activePatients: 1280,
    availableDoctors: 18,
    followUpsDue: 36
  }});
});

const appointmentInput = z.object({
  patientId: z.string().min(1),
  clinicianId: z.string().min(1),
  scheduledAt: z.string().datetime()
});
app.post("/api/appointments/validate", (req, res) => {
  const parsed = appointmentInput.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid appointment details", errors: parsed.error.flatten() });
  return res.status(200).json({ message: "Input validated. Connect authenticated booking service before use." });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`MedLink API listening on http://localhost:${port}`));
