import { Pause, Play, SkipBack, SkipForward, TextQuote } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { nusa } from '../../lib/nusa';
import type { LyricsResult, MediaInfo } from '../../types';

export function MusicTab({ media, onRefresh }: { media: MediaInfo | null; onRefresh: () => void }) {
  const [lyrics, setLyrics] = useState<LyricsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);

  useEffect(() => {
    setLyrics(null);
    setShowLyrics(false);
  }, [media?.title, media?.artist]);

  const loadLyrics = async () => {
    if (!media?.title || !media.artist) return;
    setLoading(true);
    try {
      const res = await nusa().getLyrics(media.artist, media.title);
      setLyrics(res);
      setShowLyrics(true);
    } finally {
      setLoading(false);
    }
  };

  const activeLine = useMemo(() => {
    if (!lyrics?.synced) return 0;
    // without exact playback position, gently scroll by time-in-view
    const t = (Date.now() / 1000) % Math.max(lyrics.lines.length * 3, 1);
    let idx = 0;
    for (let i = 0; i < lyrics.lines.length; i++) {
      if (lyrics.lines[i].time <= t) idx = i;
    }
    return idx;
  }, [lyrics]);

  return (
    <div className="h-full flex flex-col gap-3 text-white/90">
      <div className="flex gap-3 items-center">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/10 shrink-0 border border-white/10">
          {media?.artworkUrl ? (
            <img src={media.artworkUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/30 text-xs">Art</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold truncate">{media?.title || 'Nessun brano'}</div>
          <div className="text-[12px] text-white/50 truncate">{media?.artist || '—'}</div>
          <div className="text-[10px] text-white/35 mt-1">
            {media?.source === 'winrt' ? 'Windows media' : media?.source === 'mock' ? 'Demo (mock)' : media?.source || ''}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          className="p-2 rounded-full hover:bg-white/10"
          onClick={() => nusa().mediaCommand('previous').then(onRefresh)}
        >
          <SkipBack className="w-5 h-5" />
        </button>
        <button
          className="p-2.5 rounded-full bg-white text-black hover:bg-white/90"
          onClick={() => nusa().mediaCommand('playpause').then(onRefresh)}
        >
          {media?.playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <button
          className="p-2 rounded-full hover:bg-white/10"
          onClick={() => nusa().mediaCommand('next').then(onRefresh)}
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      <button
        onClick={loadLyrics}
        disabled={loading || !media?.title}
        className="self-start inline-flex items-center gap-1.5 text-[12px] px-3 py-1.5 rounded-full border border-white/15 hover:bg-white/10 disabled:opacity-40"
      >
        <TextQuote className="w-3.5 h-3.5" />
        {loading ? 'Caricamento…' : 'Mostra Testo'}
      </button>

      {showLyrics && (
        <div className="flex-1 min-h-0 overflow-y-auto nusa-scroll rounded-2xl border border-white/10 px-3 py-2">
          {!lyrics && <div className="text-[12px] text-white/40">Nessun testo trovato su lrclib.net</div>}
          {lyrics?.lines.map((line, i) => (
            <div
              key={`${line.time}-${i}`}
              className={`text-[12px] py-0.5 transition-colors ${
                i === activeLine ? 'text-white font-medium' : 'text-white/40'
              }`}
            >
              {line.text || ' '}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
