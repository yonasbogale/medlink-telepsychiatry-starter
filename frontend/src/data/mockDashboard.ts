import type { AppointmentItem, Role, TabItem } from "../types/navigation";

export const tabsByRole: Record<Role, TabItem[]> = {
  Admin: [
    { key: "home", label: "Overview" },
    { key: "appointments", label: "Appointments" },
    { key: "patients", label: "Patients" },
    { key: "team", label: "Team" },
  ],
  Doctor: [
    { key: "home", label: "Workspace" },
    { key: "appointments", label: "Schedule" },
    { key: "patients", label: "Patients" },
    { key: "messages", label: "Notes" },
  ],
  Patient: [
    { key: "home", label: "My Health" },
    { key: "appointments", label: "Visits" },
    { key: "care-plan", label: "Care Plan" },
    { key: "messages", label: "Messages" },
  ],
};

export const initialAppointments: AppointmentItem[] = [
  {
    id: "1",
    name: "Abebe T.",
    type: "Initial psychiatric assessment",
    time: "09:30 AM",
    doctor: "Dr. Hana Bekele",
    status: "Confirmed",
    initials: "AT",
  },
  {
    id: "2",
    name: "Mekdes K.",
    type: "Medication follow-up",
    time: "10:15 AM",
    doctor: "Dr. Samuel T.",
    status: "In progress",
    initials: "MK",
  },
  {
    id: "3",
    name: "Dawit G.",
    type: "Therapy session",
    time: "11:00 AM",
    doctor: "Dr. Hana Bekele",
    status: "Confirmed",
    initials: "DG",
  },
  {
    id: "4",
    name: "Selam A.",
    type: "Clinical review",
    time: "01:30 PM",
    doctor: "Dr. Elias M.",
    status: "Pending",
    initials: "SA",
  },
];

export const weeklyConsultations = [
  { day: "M", height: 38 },
  { day: "T", height: 55 },
  { day: "W", height: 45 },
  { day: "T", height: 72 },
  { day: "F", height: 60 },
  { day: "S", height: 88 },
  { day: "S", height: 68 },
];
