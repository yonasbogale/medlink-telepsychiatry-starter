import type { LucideIcon } from "lucide-react";

export type Role = "Admin" | "Doctor" | "Patient";

export interface NavItem {
  label: string;
  icon: LucideIcon;
  path: string;
}

export interface StatItem {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
}

export interface AppointmentItem {
  name: string;
  type: string;
  time: string;
  doctor: string;
  status: string;
  initials: string;
}
