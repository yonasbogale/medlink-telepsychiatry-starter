import { env } from "../config/env";
import type { OverviewMetrics } from "../types/navigation";

export interface HealthResponse {
  status: string;
  service: string;
  database: "connected" | "disconnected";
  timestamp: string;
}

export async function fetchHealth(): Promise<HealthResponse | null> {
  try {
    const res = await fetch(`${env.apiUrl}/api/health`);
    if (!res.ok) return null;
    const json = (await res.json()) as { data: HealthResponse };
    return json.data;
  } catch {
    return null;
  }
}

export async function fetchOverview(): Promise<OverviewMetrics | null> {
  try {
    const res = await fetch(`${env.apiUrl}/api/overview`);
    if (!res.ok) return null;
    const json = (await res.json()) as { data: OverviewMetrics };
    return json.data;
  } catch {
    return null;
  }
}

export async function validateAppointment(payload: {
  patientId: string;
  clinicianId: string;
  scheduledAt: string;
}): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch(`${env.apiUrl}/api/appointments/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { message?: string };
    return { ok: res.ok, message: json.message ?? "Request processed" };
  } catch {
    return { ok: false, message: "Could not reach backend API" };
  }
}
