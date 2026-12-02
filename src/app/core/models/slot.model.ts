export type PublicationStatus = 'published' | 'unpublished';

export interface Slot {
  id: string;
  serviceId: string;
  serviceName: string;
  durationMinutes: number;
  priceCents: number;
  currency: string;
  /** ISO-8601 em UTC (ex.: 2026-12-03T11:00:00Z). */
  startsAt: string;
  endsAt: string;
  status: PublicationStatus;
  booked: boolean;
}

export interface CreateSlotRequest {
  serviceId: string;
  startsAt: string;
}
