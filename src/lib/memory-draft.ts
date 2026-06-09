// Persists the public Aura Memory form draft across the auth round-trip.
// We keep this in sessionStorage so it disappears when the browser is closed
// and is never sent to the server unless the user explicitly submits.

const KEY = "aura-memory-draft-v1";

export type MemoryDraft = {
  recipientName: string;
  memoryTitle: string;
  message: string;
  spotifyUrl: string;
  specialDate: string;
  // We do NOT persist File objects (they don't survive serialization).
  // Photos must be re-selected after login on the secure wizard step.
  hasPhotos: boolean;
};

export function saveDraft(draft: MemoryDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    /* storage disabled — ignore */
  }
}

export function readDraft(): MemoryDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MemoryDraft;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
