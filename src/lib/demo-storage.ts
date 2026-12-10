"use client";

import { InvitationData, RsvpSubmission } from "@/types/invitation";

const INVITATIONS_STORAGE_KEY = "davetle_demo_invitations";
const RSVPS_STORAGE_KEY = "davetle_demo_rsvps";
const PANEL_KEYS_STORAGE_KEY = "davetle_demo_panel_keys";

export function saveDemoPanelKey(slug: string, adminKey: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(PANEL_KEYS_STORAGE_KEY);
    const parsed: Record<string, string> = raw ? JSON.parse(raw) : {};
    parsed[adminKey] = slug.toLowerCase();
    window.localStorage.setItem(PANEL_KEYS_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Tarayıcı depolama alanı erişilemezse sessizce geç
  }
}

export function getDemoSlugByPanelKey(adminKey: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PANEL_KEYS_STORAGE_KEY);
    if (!raw) return null;
    const parsed: Record<string, string> = JSON.parse(raw);
    return parsed[adminKey] ?? null;
  } catch {
    return null;
  }
}

export function saveDemoInvitation(invitation: InvitationData): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getDemoInvitations();
    const filtered = existing.filter(
      (item) => item.slug.toLowerCase() !== invitation.slug.toLowerCase()
    );
    const updated = [invitation, ...filtered];
    window.localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Tarayıcı depolama alanı erişilemezse sessizce geç
  }
}

export function getDemoInvitations(): InvitationData[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(INVITATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getDemoInvitationBySlug(
  slug: string
): InvitationData | undefined {
  const all = getDemoInvitations();
  return all.find((item) => item.slug.toLowerCase() === slug.toLowerCase());
}

export function saveDemoRsvp(rsvp: RsvpSubmission): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getDemoRsvps(rsvp.invitationSlug);
    const allRaw = window.localStorage.getItem(RSVPS_STORAGE_KEY);
    const allParsed: RsvpSubmission[] = allRaw ? JSON.parse(allRaw) : [];
    const others = Array.isArray(allParsed)
      ? allParsed.filter(
          (item) =>
            item.invitationSlug.toLowerCase() !==
            rsvp.invitationSlug.toLowerCase()
        )
      : [];
    const updated = [...others, ...existing, rsvp];
    window.localStorage.setItem(RSVPS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Tarayıcı depolama alanı erişilemezse sessizce geç
  }
}

export function getDemoRsvps(invitationSlug: string): RsvpSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RSVPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: RsvpSubmission[] = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item.invitationSlug.toLowerCase() === invitationSlug.toLowerCase()
    );
  } catch {
    return [];
  }
}
