import type { ReactNode } from 'react';
import {
  Bell,
  CalendarDays,
  Home,
  Music2,
  Paperclip,
  Pin,
  PinOff,
  Settings,
  Sparkles,
  Timer,
} from 'lucide-react';
import type {
  AlarmItem,
  AppNotification,
  AppSettings,
  CalendarEvent,
  ClipboardItem,
  MediaInfo,
  ReminderItem,
  ShelfFile,
  TabId,
  TimerState,
  WeatherBundle,
} from '../types';
import { SettingsPanel } from './SettingsPanel';
import { AIHubTab } from './tabs/AIHubTab';
import { AlarmsTab } from './tabs/AlarmsTab';
import { FileShelfTab } from './tabs/FileShelfTab';
import { HomeTab } from './tabs/HomeTab';
import { MusicTab } from './tabs/MusicTab';
import { NotesTab } from './tabs/NotesTab';
import { NotificationsTab } from './tabs/NotificationsTab';

const TABS: Array<{ id: TabId; label: string; icon: ReactNode }> = [
  { id: 'home', label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
  { id: 'music', label: 'Musica', icon: <Music2 className="w-3.5 h-3.5" /> },
  { id: 'ai', label: 'AI', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'notifications', label: 'Alert', icon: <Bell className="w-3.5 h-3.5" /> },
  { id: 'shelf', label: 'Shelf', icon: <Paperclip className="w-3.5 h-3.5" /> },
  { id: 'alarms', label: 'Timer', icon: <Timer className="w-3.5 h-3.5" /> },
  { id: 'notes', label: 'Note', icon: <CalendarDays className="w-3.5 h-3.5" /> },
];

export function ExpandedView(props: {
  tab: TabId;
  onTab: (t: TabId) => void;
  settings: AppSettings;
  onSettings: (s: AppSettings) => void;
  showSettings: boolean;
  onShowSettings: (v: boolean) => void;
  weather: WeatherBundle | null;
  media: MediaInfo | null;
  onMediaRefresh: () => void;
  notifications: AppNotification[];
  onNotifRefresh: () => void;
  shelf: ShelfFile[];
  onShelf: (f: ShelfFile[]) => void;
  timers: TimerState[];
  onTimers: (t: TimerState[]) => void;
  alarms: AlarmItem[];
  onAlarms: (a: AlarmItem[]) => void;
  reminders: ReminderItem[];
  onReminders: (r: ReminderItem[]) => void;
  clipboardHistory: ClipboardItem[];
  onClipboard: (c: ClipboardItem[]) => void;
  events: CalendarEvent[];
  selectedDay: string;
  onSelectDay: (d: string) => void;
  now: number;
}) {
  const {
    tab,
    onTab,
    settings,
    onSettings,
    showSettings,
    onShowSettings,
    weather,
    media,
    onMediaRefresh,
    notifications,
    onNotifRefresh,
    shelf,
    onShelf,
    timers,
    onTimers,
    alarms,
    onAlarms,
    reminders,
    onReminders,
    clipboardHistory,
    onClipboard,
    events,
    selectedDay,
    onSelectDay,
    now,
  } = props;

  const nextEvent =
    events
      .filter((e) => new Date(e.start).getTime() >= Date.now() - 30 * 60_000)
      .sort((a, b) => +new Date(a.start) - +new Date(b.start))[0] || null;

  return (
    <div className="relative w-full h-full flex flex-col p-3 text-white">
      <div className="flex items-center gap-1 mb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onTab(t.id)}
            title={t.label}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] border transition ${
              tab === t.id
                ? 'bg-white text-black border-white'
                : 'border-transparent text-white/55 hover:bg-white/10'
            }`}
          >
            {t.icon}
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => onSettings({ ...settings, pinnedExpanded: !settings.pinnedExpanded })}
            className="p-1.5 rounded-full hover:bg-white/10"
            title={settings.pinnedExpanded ? 'Sblocca' : 'Pin'}
          >
            {settings.pinnedExpanded ? (
              <Pin className="w-3.5 h-3.5 text-nusa-accent" />
            ) : (
              <PinOff className="w-3.5 h-3.5 text-white/60" />
            )}
          </button>
          <button
            onClick={() => onShowSettings(true)}
            className="p-1.5 rounded-full hover:bg-white/10"
            title="Impostazioni"
          >
            <Settings className="w-3.5 h-3.5 text-white/70" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        {tab === 'home' && (
          <HomeTab
            now={new Date(now)}
            weather={weather}
            nextEvent={nextEvent}
            notifications={notifications}
          />
        )}
        {tab === 'music' && <MusicTab media={media} onRefresh={onMediaRefresh} />}
        {tab === 'ai' && <AIHubTab />}
        {tab === 'notifications' && (
          <NotificationsTab items={notifications} onRefresh={onNotifRefresh} />
        )}
        {tab === 'shelf' && <FileShelfTab files={shelf} onChange={onShelf} />}
        {tab === 'alarms' && (
          <AlarmsTab
            timers={timers}
            alarms={alarms}
            reminders={reminders}
            now={now}
            onTimers={onTimers}
            onAlarms={onAlarms}
            onReminders={onReminders}
          />
        )}
        {tab === 'notes' && (
          <NotesTab
            clipboardHistory={clipboardHistory}
            onClipboard={onClipboard}
            events={events}
            selectedDay={selectedDay}
            onSelectDay={onSelectDay}
          />
        )}
      </div>

      {showSettings && (
        <SettingsPanel
          settings={settings}
          onClose={() => onShowSettings(false)}
          onChange={onSettings}
        />
      )}
    </div>
  );
}
