import Store from 'electron-store';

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

export interface AppSettings {
  notchStyle: boolean;
  yOffset: number;
  launchAtStartup: boolean;
  icalUrl: string;
  pinnedExpanded: boolean;
  lastTab: string;
  showWeather: boolean;
}

export interface AppStoreSchema {
  settings: AppSettings;
  alarms: AlarmItem[];
  reminders: ReminderItem[];
  timers: TimerState[];
  clipboardHistory: ClipboardItem[];
  shelfFiles: ShelfFile[];
  localEvents: CalendarEvent[];
}

const defaults: AppStoreSchema = {
  settings: {
    notchStyle: false,
    yOffset: 6,
    launchAtStartup: false,
    icalUrl: '',
    pinnedExpanded: false,
    lastTab: 'home',
    showWeather: true,
  },
  alarms: [],
  reminders: [],
  timers: [],
  clipboardHistory: [],
  shelfFiles: [],
  localEvents: [],
};

export const store = new Store<AppStoreSchema>({
  name: 'nusaisland',
  defaults,
});

export function getSettings(): AppSettings {
  return store.get('settings');
}

export function updateSettings(partial: Partial<AppSettings>): AppSettings {
  const next = { ...store.get('settings'), ...partial };
  store.set('settings', next);
  return next;
}
