// Universal music link helpers.
// detectPlatform returns a friendly platform name when known.
// getEmbedUrl returns a SAFE embed URL only for platforms we trust.
// For everything else, the UI shows a "Abrir música" card (no iframe).

export type MusicInfo = {
  url: string;
  platform: string | null;
  embedUrl: string | null;
};

export function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const PLATFORMS: { match: (h: string) => boolean; name: string }[] = [
  { match: (h) => h.includes("spotify.com"), name: "Spotify" },
  { match: (h) => h.includes("music.youtube.com"), name: "YouTube Music" },
  { match: (h) => h.includes("youtube.com") || h.includes("youtu.be"), name: "YouTube" },
  { match: (h) => h.includes("deezer.com"), name: "Deezer" },
  { match: (h) => h.includes("music.apple.com"), name: "Apple Music" },
  { match: (h) => h.includes("soundcloud.com"), name: "SoundCloud" },
  { match: (h) => h.includes("music.amazon"), name: "Amazon Music" },
  { match: (h) => h.includes("tidal.com"), name: "Tidal" },
];

export function detectPlatform(url: string): string | null {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return PLATFORMS.find((p) => p.match(host))?.name ?? null;
  } catch {
    return null;
  }
}

export function getEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();

    // Spotify: track/album/playlist/episode/show
    if (host.includes("spotify.com")) {
      const parts = u.pathname.split("/").filter(Boolean);
      // handle locale prefix like /intl-pt/track/ID
      const typeIdx = parts.findIndex((p) =>
        ["track", "album", "playlist", "episode", "show"].includes(p),
      );
      if (typeIdx >= 0 && parts[typeIdx + 1]) {
        return `https://open.spotify.com/embed/${parts[typeIdx]}/${parts[typeIdx + 1]}`;
      }
      return null;
    }

    // YouTube
    if (host.includes("youtu.be")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host.includes("youtube.com") || host.includes("music.youtube.com")) {
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      // /embed/ID already
      const m = u.pathname.match(/\/embed\/([^/?#]+)/);
      if (m) return `https://www.youtube.com/embed/${m[1]}`;
      return null;
    }

    // SoundCloud has a stable oEmbed-style player
    if (host.includes("soundcloud.com")) {
      return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%231a1a1a`;
    }

    // Deezer
    if (host.includes("deezer.com")) {
      const m = u.pathname.match(/\/(track|album|playlist)\/(\d+)/);
      if (m) return `https://widget.deezer.com/widget/dark/${m[1]}/${m[2]}`;
      return null;
    }

    // Apple Music: replace /music.apple.com/ with /embed.music.apple.com/
    if (host.includes("music.apple.com")) {
      return `https://embed.music.apple.com${u.pathname}${u.search}`;
    }

    // Amazon Music & Tidal: no reliable public embed → universal card only
    return null;
  } catch {
    return null;
  }
}

export function getMusicInfo(url: string): MusicInfo | null {
  if (!url || !isValidUrl(url)) return null;
  return { url, platform: detectPlatform(url), embedUrl: getEmbedUrl(url) };
}
