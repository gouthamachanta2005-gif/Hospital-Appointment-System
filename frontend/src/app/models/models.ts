export interface Department {
  departmentId?: number;
  departmentName: string;
  departmentCode: string;
  location?: string;
  active?: boolean;
}

export interface Doctor {
  doctorId?: number;
  doctorCode: string;
  fullName: string;
  qualification: string;
  phone: string;
  email?: string;
  department: { departmentId: number; departmentName?: string };
  active?: boolean;
}

export interface Patient {
  patientId?: number;
  patientCode: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | '';
  phone: string;
  email?: string;
  address?: string;
  active?: boolean;
}

export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'BLOCKED';
export interface AvailabilitySlot {
  slotId?: number;
  doctor: { doctorId: number; fullName?: string; department?: Department };
  slotDate: string;
  startTime: string;
  endTime: string;
  slotStatus?: SlotStatus;
}

export type AppointmentStatus = 'SCHEDULED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
export interface Appointment {
  appointmentId: number;
  appointmentNumber: string;
  patient: Patient;
  doctor: Doctor;
  slot: AvailabilitySlot;
  appointmentDate: string;
  reasonForVisit?: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface AppointmentRequest { patientId: number; slotId: number; reasonForVisit?: string; }

export interface DashboardSummary {
  totalDepartments: number; totalDoctors: number; totalPatients: number;
  todaysAppointments: number; todaysCancelled: number;
  todaysSlots: number; todaysBookedSlots: number; slotUtilizationPercent: number;
}

export interface DeleteResult { result: 'DELETED' | 'DEACTIVATED'; message: string; }
