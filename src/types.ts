export type IslandMode = 'compact' | 'peek' | 'expanded';

export type TabId =
  | 'home'
  | 'music'
  | 'ai'
  | 'notifications'
  | 'shelf'
  | 'alarms'
  | 'notes';

export interface AppSettings {
  notchStyle: boolean;
  yOffset: number;
  launchAtStartup: boolean;
  icalUrl: string;
  pinnedExpanded: boolean;
  lastTab: string;
  showWeather: boolean;
}

export interface WeatherBundle {
  now: { temp: number; weatherCode: number; humidity?: number; wind?: number };
  hourly: Array<{ time: string; temp: number; weatherCode: number }>;
  daily: Array<{ date: string; min: number; max: number; weatherCode: number }>;
  place: string;
}

export interface MediaInfo {
  title: string;
  artist: string;
  album?: string;
  playing: boolean;
  artworkUrl?: string;
  source?: string;
}

export interface AppNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  at: string;
  kind?: 'whatsapp' | 'gmail' | 'grok' | 'system' | 'other';
}

export interface PeekPayload {
  id: string;
  app: string;
  title: string;
  body: string;
  at: string;
  kind?: string;
  icon?: 'music' | 'whatsapp' | 'gmail' | 'grok' | 'system';
}

export interface AlarmItem {
  id: string;
  label: string;
  hour: number;
  minute: number;
  enabled: boolean;
  days: number[];
}

export interface ReminderItem {
  id: string;
  text: string;
  at: string;
  done: boolean;
}

export interface TimerState {
  id: string;
  label: string;
  endsAt: number;
  totalMs: number;
  kind: 'timer' | 'pomodoro';
}

export interface ClipboardItem {
  id: string;
  text: string;
  at: string;
  pinned: boolean;
}

export interface ShelfFile {
  id: string;
  name: string;
  path: string;
  size: number;
  mime?: string;
  addedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  source: 'local' | 'ical';
  allDay?: boolean;
}

export interface LyricsResult {
  synced: boolean;
  lines: Array<{ time: number; text: string }>;
  plain?: string;
  source: string;
}

export const SPRING = { type: 'spring' as const, stiffness: 450, damping: 32, mass: 0.75 };

export const SIZES = {
  compact: { w: 220, h: 32 },
  peek: { w: 340, h: 44 },
  expanded: { w: 540, h: 380 },
  ai: { w: 580, h: 440 },
};
