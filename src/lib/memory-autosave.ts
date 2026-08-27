// Auto-save for the Aura Memory wizard.
// Three layers:
//   1) localStorage — instant, offline-safe, per (user, order)
//   2) Supabase memory_drafts — cross-device backup, debounced
//   3) Photos are uploaded immediately on selection so they survive any reload

export type DraftPhoto = {
  id: string;
  url: string;   // public URL in aura-memories bucket
  path: string;  // storage path (so we can delete)
  name: string;
};

export type AutosaveDraft = {
  step: number;
  recipientName: string;
  memoryTitle: string;
  message: string;
  spotifyUrl: string;
  musicTitle: string;
  musicArtist: string;
  surpriseMessage: string;
  finalMessage: string;
  captions: string[];
  photos: DraftPhoto[];
  updatedAt: number;
};

export const EMPTY_DRAFT: AutosaveDraft = {
  step: 1,
  recipientName: "",
  memoryTitle: "",
  message: "",
  spotifyUrl: "",
  musicTitle: "",
  musicArtist: "",
  surpriseMessage: "",
  finalMessage: "",
  captions: [],
  photos: [],
  updatedAt: 0,
};

const KEY = (userId: string, orderId: string) =>
  `aura-autosave-v1-${userId}-${orderId}`;

const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function isDraftMeaningful(d: AutosaveDraft | null): boolean {
  if (!d) return false;
  return Boolean(
    d.recipientName.trim() ||
      d.memoryTitle.trim() ||
      d.message.trim() ||
      d.spotifyUrl.trim() ||
      d.photos.length > 0 ||
      d.step > 1,
  );
}

export function readLocalDraft(userId: string, orderId: string): AutosaveDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY(userId, orderId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AutosaveDraft;
    if (Date.now() - parsed.updatedAt > MAX_AGE_MS) {
      localStorage.removeItem(KEY(userId, orderId));
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalDraft(userId: string, orderId: string, draft: AutosaveDraft) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY(userId, orderId), JSON.stringify({ ...draft, updatedAt: Date.now() }));
  } catch {
    /* ignore quota */
  }
}

export function clearLocalDraft(userId: string, orderId: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY(userId, orderId));
  } catch {
    /* ignore */
  }
}
