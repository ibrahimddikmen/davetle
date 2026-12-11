export type EventType =
  | "dugun"
  | "nisan"
  | "kina"
  | "sunnet"
  | "dogum-gunu"
  | "diger";

export type TemplateId =
  | "sabah-cigi"
  | "kelebek-bahcesi"
  | "envelope-opening"
  | "classic-gold-wedding"
  | "modern-minimal"
  | "botanical-engagement"
  | "henna-royal-bordo"
  | "butterfly-garden"
  | "champagne-shimmer"
  | "starry-night";

export interface InvitationData {
  slug: string;
  eventType: EventType;
  templateId: TemplateId;
  names: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  venueName: string;
  mapsUrl: string;
  message: string;
  musicUrl?: string;
  createdAt?: string;
}

export interface CreateInvitationInput extends InvitationData {
  ownerEmail: string;
  kvkkAccepted: boolean;
}

export interface RsvpSubmission {
  invitationSlug: string;
  guestName: string;
  attending: boolean;
  guestCount: number;
  note: string;
  submittedAt: string;
  kvkkAccepted?: boolean;
}

export interface PanelRsvpItem {
  id: string;
  guestName: string;
  attending: boolean;
  guestCount: number;
  note: string;
  submittedAt: string;
}

export interface PanelSummary {
  attendingCount: number;
  decliningCount: number;
  pendingCount?: number;
  totalGuests: number;
}

export interface PanelData {
  invitation: InvitationData;
  rsvps: PanelRsvpItem[];
  summary: PanelSummary;
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  dugun: "Düğün",
  nisan: "Nişan",
  kina: "Kına Gecesi",
  sunnet: "Sünnet",
  "dogum-gunu": "Doğum Günü",
  diger: "Özel Davet",
};
