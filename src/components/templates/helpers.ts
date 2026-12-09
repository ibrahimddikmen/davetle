import { formatTurkishDate } from "@/lib/mock-invitations";
import { EVENT_TYPE_LABELS, type InvitationData } from "@/types/invitation";

export function getTemplateDisplayInfo(invitation: InvitationData) {
  const eventLabel = EVENT_TYPE_LABELS[invitation.eventType] ?? "Özel Davet";
  const formattedDate = formatTurkishDate(invitation.date);
  const safeMapsUrl =
    invitation.mapsUrl?.trim() ||
    `https://maps.google.com/?q=${encodeURIComponent(invitation.venueName)}`;

  return {
    eventLabel,
    formattedDate,
    safeMapsUrl,
  };
}
