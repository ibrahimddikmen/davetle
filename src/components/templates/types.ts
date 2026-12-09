import type { ReactNode } from "react";
import type { InvitationData } from "@/types/invitation";

export interface InvitationTemplateProps {
  invitation: InvitationData;
  rsvpSection?: ReactNode;
}
