import { Copy, Pin, PinOff, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { nusa } from '../../lib/nusa';
import type { CalendarEvent, ClipboardItem } from '../../types';

export function NotesTab({
  clipboardHistory,
  onClipboard,
  events,
  selectedDay,
  onSelectDay,
}: {
  clipboardHistory: ClipboardItem[];
  onClipboard: (items: ClipboardItem[]) => void;
  events: CalendarEvent[];
  selectedDay: string;
  onSelectDay: (isoDate: string) => void;
}) {
  const [q, setQ] = useState('');
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return clipboardHistory;
    return clipboardHistory.filter((c) => c.text.toLowerCase().includes(needle));
  }, [clipboardHistory, q]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0

  const dayEvents = events.filter((e) => e.start.slice(0, 10) === selectedDay);

  const togglePin = (id: string) => {
    const next = clipboardHistory
      .map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
    onClipboard(next);
  };

  return (
    <div className="h-full grid grid-cols-2 gap-3 text-white/90 min-h-0">
      <div className="min-h-0 flex flex-col gap-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-white/35" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cerca appunti…"
            className="w-full bg-white/5 border border-white/15 rounded-full pl-8 pr-3 py-1.5 text-[11px] outline-none"
          />
        </div>
        <div className="flex-1 overflow-y-auto nusa-scroll space-y-1.5">
          {filtered.slice(0, 20).map((c) => (
            <div key={c.id} className="rounded-2xl border border-white/10 px-2.5 py-2">
              <div className="text-[11px] selectable whitespace-pre-wrap break-words line-clamp-3">{c.text}</div>
              <div className="flex items-center gap-1 mt-1.5">
                <button
                  className="p-1 rounded-full hover:bg-white/10"
                  onClick={() => nusa().writeClipboard(c.text)}
                  title="Copia di nuovo"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button className="p-1 rounded-full hover:bg-white/10" onClick={() => togglePin(c.id)}>
                  {c.pinned ? <PinOff className="w-3 h-3 text-nusa-accent" /> : <Pin className="w-3 h-3" />}
                </button>
                <span className="ml-auto text-[9px] text-white/30">
                  {new Date(c.at).toLocaleString('it-IT', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-[11px] text-white/35 py-4 text-center">Nessun appunto</div>
          )}
        </div>
      </div>

      <div className="min-h-0 flex flex-col gap-2">
        <div className="text-[12px] font-medium capitalize">
          {now.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-[9px] text-white/35 text-center">
          {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d) => (
            <div key={d}>{d}</div>
          ))}
          {Array.from({ length: startWeekday }).map((_, i) => (
            <div key={`e-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const has = events.some((e) => e.start.slice(0, 10) === iso);
            const selected = selectedDay === iso;
            return (
              <button
                key={iso}
                onClick={() => onSelectDay(iso)}
                className={`h-6 rounded-md text-[10px] ${
                  selected ? 'bg-white text-black' : has ? 'bg-white/10 text-white' : 'hover:bg-white/5'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
        <div className="flex-1 overflow-y-auto nusa-scroll space-y-1">
          <div className="text-[11px] text-white/45">Agenda {selectedDay}</div>
          {dayEvents.length === 0 && <div className="text-[11px] text-white/30">Nessun evento</div>}
          {dayEvents.map((e) => (
            <div key={e.id} className="rounded-xl border border-white/10 px-2 py-1.5 text-[11px]">
              <div className="font-medium">{e.title}</div>
              <div className="text-white/40">
                {new Date(e.start).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                {e.source === 'ical' ? ' · Google' : ' · locale'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
