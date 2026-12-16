export type UserRole =
  | "SUPER_ADMIN"
  | "HOSPITAL_ADMIN"
  | "DOCTOR"
  | "PATIENT"
  | "RECEPTIONIST";

export type AppointmentStatus =
  | "REQUESTED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  institutionId: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}
