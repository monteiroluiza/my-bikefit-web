export interface ServiceOffering {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceCents: number;
  currency: string;
  active: boolean;
}

export interface ServiceRequest {
  name: string;
  description: string | null;
  durationMinutes: number;
  priceCents: number;
}
