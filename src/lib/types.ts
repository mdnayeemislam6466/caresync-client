export type Role = "admin" | "operator" | "user";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  image: string;
  phone: string;
  bio: string;
  medicalInfo?: { bloodGroup: string; allergies: string; chronicConditions: string };
  doctorProfile: { id: string; verificationStatus: "pending" | "approved" | "rejected"; rejectionReason: string } | null;
}

export interface Slot {
  id?: string;
  _id?: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
  clinicName?: string;
}

export interface Doctor {
  id: string;
  doctorId: string;
  name: string;
  image: string;
  department: string;
  specialty: string;
  qualifications: string[];
  experienceYears: number;
  registrationNumber: string;
  clinicName: string;
  location: string;
  baseFee: number;
  modes: ("In-Person" | "Online")[];
  about: string;
  bio?: string;
  ratingAvg: number;
  ratingCount: number;
  nextSlots: Slot[];
}

export type AppointmentStatus = "Pending" | "Confirmed" | "In-Progress" | "Completed" | "Cancelled";

export interface Appointment {
  id: string;
  doctor: string;
  doctorName: string;
  clinicName: string;
  patient: string | { _id: string; name: string; email?: string; phone?: string; medicalInfo?: AuthUser["medicalInfo"] };
  date: string;
  startTime: string;
  endTime: string;
  mode: "In-Person" | "Online";
  fee: number;
  symptoms?: string;
  status: AppointmentStatus;
  paymentStatus: "Unpaid" | "Paid";
  attended: boolean;
  meetingLink?: string;
  holdExpiresAt?: string;
}

export interface Pagination { page: number; limit: number; total: number; totalPages: number }
