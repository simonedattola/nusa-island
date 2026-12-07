export interface LyricLine {
  time: number;
  text: string;
}

export interface LyricsResult {
  synced: boolean;
  lines: LyricLine[];
  plain?: string;
  source: string;
}

export async function fetchLyrics(artist: string, title: string): Promise<LyricsResult | null> {
  if (!artist || !title) return null;
  const params = new URLSearchParams({
    artist_name: artist,
    track_name: title,
  });
  try {
    const res = await fetch(`https://lrclib.net/api/get?${params.toString()}`);
    if (!res.ok) {
      const search = await fetch(
        `https://lrclib.net/api/search?${new URLSearchParams({ q: `${artist} ${title}` })}`,
      );
      if (!search.ok) return null;
      const results = (await search.json()) as Array<{
        syncedLyrics?: string;
        plainLyrics?: string;
      }>;
      const hit = results[0];
      if (!hit) return null;
      return parseLyrics(hit.syncedLyrics, hit.plainLyrics);
    }
    const data = (await res.json()) as { syncedLyrics?: string; plainLyrics?: string };
    return parseLyrics(data.syncedLyrics, data.plainLyrics);
  } catch {
    return null;
  }
}

function parseLyrics(synced?: string, plain?: string): LyricsResult | null {
  if (synced) {
    const lines: LyricLine[] = [];
    for (const line of synced.split(/\r?\n/)) {
      const m = line.match(/\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
      if (!m) continue;
      const time = Number(m[1]) * 60 + Number(m[2]);
      lines.push({ time, text: m[3].trim() });
    }
    if (lines.length) return { synced: true, lines, source: 'lrclib' };
  }
  if (plain) {
    const lines = plain
      .split(/\r?\n/)
      .filter(Boolean)
      .map((text, i) => ({ time: i * 3, text }));
    return { synced: false, lines, plain, source: 'lrclib' };
  }
  return null;
}
