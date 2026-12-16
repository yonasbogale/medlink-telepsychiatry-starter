export type Role = "Admin" | "Doctor" | "Patient";

export type TabKey =
  | "home"
  | "appointments"
  | "patients"
  | "team"
  | "care-plan"
  | "messages";

export interface TabItem {
  key: TabKey;
  label: string;
}

export interface StatItem {
  label: string;
  value: string;
  change: string;
  attention?: boolean;
}

export interface AppointmentItem {
  id: string;
  name: string;
  type: string;
  time: string;
  doctor: string;
  status: "Confirmed" | "In progress" | "Pending";
  initials: string;
}

export interface OverviewMetrics {
  appointmentsToday: number;
  activePatients: number;
  availableDoctors: number;
  followUpsDue: number;
}
