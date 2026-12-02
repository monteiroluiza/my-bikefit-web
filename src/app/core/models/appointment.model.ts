export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'rejected'
  | 'cancelled'
  | 'no_show'
  | 'expired';

export interface Appointment {
  id: string;
  status: AppointmentStatus;
  startsAt: string;
  endsAt: string;
  serviceName: string;
  durationMinutes: number;
  priceCents: number;
  currency: string;
  clientNotes: string | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  createdAt: string;
  confirmedAt: string | null;
  cancelledAt: string | null;
}

export interface ClientInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface AdminAppointment extends Appointment {
  internalNotes: string | null;
  client: ClientInfo;
}

export interface RequestAppointment {
  slotId: string;
  clientNotes: string | null;
}
