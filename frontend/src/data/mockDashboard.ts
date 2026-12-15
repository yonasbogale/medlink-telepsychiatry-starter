import {
  Activity,
  CalendarDays,
  ClipboardList,
  FileText,
  HeartPulse,
  LayoutDashboard,
  MessageCircle,
  ShieldCheck,
  Stethoscope,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import type { AppointmentItem, NavItem, Role, StatItem } from "../types/navigation";

export const navByRole: Record<Role, NavItem[]> = {
  Admin: [
    { label: "Overview", icon: LayoutDashboard, path: "/" },
    { label: "Patients", icon: Users, path: "/patients" },
    { label: "Appointments", icon: CalendarDays, path: "/appointments" },
    { label: "Clinical team", icon: Stethoscope, path: "/team" },
    { label: "Reports", icon: FileText, path: "/reports" },
    { label: "Billing", icon: Wallet, path: "/billing" },
    { label: "Institutions", icon: ShieldCheck, path: "/institutions" },
  ],
  Doctor: [
    { label: "My workspace", icon: LayoutDashboard, path: "/" },
    { label: "My patients", icon: Users, path: "/patients" },
    { label: "Appointments", icon: CalendarDays, path: "/appointments" },
    { label: "Consultations", icon: Video, path: "/consultations" },
    { label: "Clinical notes", icon: ClipboardList, path: "/notes" },
  ],
  Patient: [
    { label: "My health", icon: HeartPulse, path: "/" },
    { label: "Appointments", icon: CalendarDays, path: "/appointments" },
    { label: "Care plan", icon: ClipboardList, path: "/care-plan" },
    { label: "Messages", icon: MessageCircle, path: "/messages" },
  ],
};

export const stats: StatItem[] = [
  { label: "Appointments today", value: "24", change: "+12.8%", icon: CalendarDays },
  { label: "Active patients", value: "1,280", change: "+8.2%", icon: Users },
  { label: "Available clinicians", value: "18", change: "On schedule", icon: Stethoscope },
  { label: "Follow-ups due", value: "36", change: "Needs attention", icon: Activity },
];

export const appointments: AppointmentItem[] = [
  {
    name: "Abebe T.",
    type: "Initial psychiatric assessment",
    time: "09:30 AM",
    doctor: "Dr. Hana Bekele",
    status: "Confirmed",
    initials: "AT",
  },
  {
    name: "Mekdes K.",
    type: "Medication follow-up",
    time: "10:15 AM",
    doctor: "Dr. Samuel T.",
    status: "In progress",
    initials: "MK",
  },
  {
    name: "Dawit G.",
    type: "Therapy session",
    time: "11:00 AM",
    doctor: "Dr. Hana Bekele",
    status: "Confirmed",
    initials: "DG",
  },
  {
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
