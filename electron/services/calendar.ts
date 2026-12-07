import type { CalendarEvent } from '../store';

export async function fetchIcalEvents(url: string): Promise<CalendarEvent[]> {
  if (!url) return [];
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`iCal ${res.status}`);
    const text = await res.text();
    return parseIcs(text);
  } catch {
    return [];
  }
}

function parseIcs(text: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const blocks = text.split('BEGIN:VEVENT');
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i].split('END:VEVENT')[0];
    const summary = matchField(block, 'SUMMARY') || 'Evento';
    const dtStart = matchField(block, 'DTSTART');
    const dtEnd = matchField(block, 'DTEND');
    if (!dtStart) continue;
    const start = icsDateToIso(dtStart);
    const end = dtEnd ? icsDateToIso(dtEnd) : undefined;
    events.push({
      id: `ical-${start}-${summary.slice(0, 24)}`,
      title: unescapeIcs(summary),
      start,
      end,
      source: 'ical',
      allDay: /^\d{8}$/.test(dtStart.replace(/[^0-9]/g, '').slice(0, 8)) && !dtStart.includes('T'),
    });
  }
  return events
    .filter((e) => new Date(e.start).getTime() > Date.now() - 7 * 86400000)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
    .slice(0, 80);
}

function matchField(block: string, key: string): string | null {
  const re = new RegExp(`^${key}[^:]*:(.+)$`, 'mi');
  const m = block.match(re);
  return m ? m[1].trim() : null;
}

function icsDateToIso(raw: string): string {
  const clean = raw.replace(/[^0-9TZ]/g, '');
  if (/^\d{8}$/.test(clean)) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}T00:00:00`;
  }
  if (/^\d{8}T\d{6}Z?$/.test(clean)) {
    const y = clean.slice(0, 4);
    const mo = clean.slice(4, 6);
    const d = clean.slice(6, 8);
    const h = clean.slice(9, 11);
    const mi = clean.slice(11, 13);
    const s = clean.slice(13, 15);
    const z = clean.endsWith('Z') ? 'Z' : '';
    return `${y}-${mo}-${d}T${h}:${mi}:${s}${z}`;
  }
  return raw;
}

function unescapeIcs(s: string): string {
  return s.replace(/\\n/g, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';');
}
