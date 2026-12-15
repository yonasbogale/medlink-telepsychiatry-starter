import { CalendarDays } from "lucide-react";
import type { Role } from "../types/navigation";
import { StatsGrid } from "../components/dashboard/StatsGrid";
import { AppointmentsPanel } from "../components/dashboard/AppointmentsPanel";
import { CareOverviewPanel } from "../components/dashboard/CareOverviewPanel";
import { QuickActionsPanel } from "../components/dashboard/QuickActionsPanel";
import { DoctorHome } from "./DoctorHome";
import { PatientHome } from "./PatientHome";

interface DashboardPageProps {
  role: Role;
}

export function DashboardPage({ role }: DashboardPageProps) {
  const heading = role === "Admin" ? "Good morning, Yonas" : "Good morning";
  const sub =
    role === "Admin"
      ? "Here’s what’s happening across your institution today."
      : role === "Doctor"
        ? "Here’s your clinical workspace for today."
        : "Your care journey, all in one place.";

  return (
    <div className="page">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">MONDAY, 15 DECEMBER 2026</div>
          <h1>
            {heading} <span>✦</span>
          </h1>
          <p>{sub}</p>
        </div>
        <button className="primary-button">
          <CalendarDays size={17} />{" "}
          {role === "Patient" ? "Book an appointment" : "Schedule appointment"}
        </button>
      </div>

      {role === "Patient" ? (
        <PatientHome />
      ) : role === "Doctor" ? (
        <DoctorHome />
      ) : (
        <>
          <StatsGrid />
          <div className="content-grid">
            <AppointmentsPanel />
            <CareOverviewPanel />
          </div>
          <QuickActionsPanel />
        </>
      )}

      <footer>
        © 2026 MedLink Health Systems <span>Built for connected, compassionate care.</span>
      </footer>
    </div>
  );
}
