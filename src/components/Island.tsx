import { animate, motion, useMotionValue } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playSoftTone } from '../lib/audioTone';
import { nusa } from '../lib/nusa';
import {
  SIZES,
  SPRING,
  type AlarmItem,
  type AppNotification,
  type AppSettings,
  type CalendarEvent,
  type ClipboardItem,
  type IslandMode,
  type MediaInfo,
  type PeekPayload,
  type ReminderItem,
  type ShelfFile,
  type TabId,
  type TimerState,
  type WeatherBundle,
} from '../types';
import { CompactView } from './CompactView';
import { ExpandedView } from './ExpandedView';
import { PeekView } from './PeekView';

const HOVER_DELAY = 130;
const PEEK_MS = 4500;

export function Island() {
  const [mode, setMode] = useState<IslandMode>('compact');
  const [tab, setTab] = useState<TabId>('home');
  const [settings, setSettings] = useState<AppSettings>({
    notchStyle: false,
    yOffset: 6,
    launchAtStartup: false,
    icalUrl: '',
    pinnedExpanded: false,
    lastTab: 'home',
    showWeather: true,
  });
  const [showSettings, setShowSettings] = useState(false);
  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [media, setMedia] = useState<MediaInfo | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [peek, setPeek] = useState<PeekPayload | null>(null);
  const [timers, setTimers] = useState<TimerState[]>([]);
  const [alarms, setAlarms] = useState<AlarmItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [clipboardHistory, setClipboardHistory] = useState<ClipboardItem[]>([]);
  const [shelf, setShelf] = useState<ShelfFile[]>([]);
  const [localEvents, setLocalEvents] = useState<CalendarEvent[]>([]);
  const [icalEvents, setIcalEvents] = useState<CalendarEvent[]>([]);
  const [selectedDay, setSelectedDay] = useState(() => new Date().toISOString().slice(0, 10));
  const [now, setNow] = useState(Date.now());
  const [pulse, setPulse] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const hoverTimer = useRef<number | null>(null);
  const peekTimer = useRef<number | null>(null);
  const overPill = useRef(false);
  const firedTimers = useRef<Set<string>>(new Set());
  const firedAlarms = useRef<Set<string>>(new Set());

  const width = useMotionValue(SIZES.compact.w);
  const height = useMotionValue(SIZES.compact.h);
  const radius = useMotionValue(999);

  const targetSize = useMemo(() => {
    if (mode === 'expanded') {
      if (tab === 'ai') return SIZES.ai;
      return SIZES.expanded;
    }
    if (mode === 'peek') return SIZES.peek;
    return SIZES.compact;
  }, [mode, tab]);

  const syncBounds = useCallback(
    (m: IslandMode, w: number, h: number) => {
      nusa().setIslandBounds({ width: w, height: h, mode: m });
    },
    [],
  );

  useEffect(() => {
    animate(width, targetSize.w, SPRING);
    animate(height, targetSize.h, SPRING);
    animate(radius, mode === 'expanded' ? 28 : 999, SPRING);
    syncBounds(mode, targetSize.w, targetSize.h);
  }, [targetSize, mode, width, height, radius, syncBounds]);

  const expand = useCallback(
    (nextTab?: TabId) => {
      if (peekTimer.current) window.clearTimeout(peekTimer.current);
      setPeek(null);
      if (nextTab) setTab(nextTab);
      setMode('expanded');
      nusa().setMouseIgnore(false);
    },
    [],
  );

  const collapse = useCallback(() => {
    if (settings.pinnedExpanded) return;
    setShowSettings(false);
    setMode('compact');
  }, [settings.pinnedExpanded]);

  const showPeek = useCallback(
    (payload: PeekPayload) => {
      if (mode === 'expanded' && (settings.pinnedExpanded || overPill.current)) {
        return;
      }
      setPeek(payload);
      setMode('peek');
      nusa().setMouseIgnore(false);
      if (peekTimer.current) window.clearTimeout(peekTimer.current);
      peekTimer.current = window.setTimeout(() => {
        setPeek(null);
        if (!overPill.current && !settings.pinnedExpanded) setMode('compact');
      }, PEEK_MS);
    },
    [mode, settings.pinnedExpanded],
  );

  const demoParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const demoMode = demoParams.get('demo');
  const demoTab = demoParams.get('tab') as TabId | null;

  // demo deep-links for screenshots: ?demo=compact|peek|expanded&tab=music
  useEffect(() => {
    if (demoTab) setTab(demoTab);
    if (demoMode === 'expanded') {
      setMode('expanded');
    } else if (demoMode === 'peek') {
      setPeek({
        id: 'demo-peek',
        app: 'WhatsApp',
        title: 'Marco Rossi',
        body: 'Ci vediamo stasera alle 20?',
        at: new Date().toISOString(),
        kind: 'whatsapp',
        icon: 'whatsapp',
      });
      setMode('peek');
    } else if (demoMode === 'compact') {
      setMode('compact');
    }
  }, [demoMode, demoTab]);

  // bootstrap
  useEffect(() => {
    const api = nusa();
    api.getSettings().then((s) => {
      setSettings(s);
      if (!demoTab && s.lastTab) setTab(s.lastTab as TabId);
    });
    api.getWeather().then(setWeather).catch(() => undefined);
    api.getMedia().then(setMedia).catch(() => undefined);
    api.getNotifications().then(setNotifications).catch(() => undefined);
    api.getStoreSlice('timers').then((t) => setTimers((t as TimerState[]) || []));
    api.getStoreSlice('alarms').then((a) => setAlarms((a as AlarmItem[]) || []));
    api.getStoreSlice('reminders').then((r) => setReminders((r as ReminderItem[]) || []));
    api.getStoreSlice('clipboardHistory').then((c) => setClipboardHistory((c as ClipboardItem[]) || []));
    api.getStoreSlice('shelfFiles').then((f) => setShelf((f as ShelfFile[]) || []));
    api.getStoreSlice('localEvents').then((e) => setLocalEvents((e as CalendarEvent[]) || []));

    const offs = [
      api.on('peek-notification', (p) => showPeek(p as PeekPayload)),
      api.on('iphone-drop', (payload) => {
        const p = payload as { text: string; at: string };
        setClipboardHistory((prev) => {
          const next = [
            { id: `cb-${Date.now()}`, text: p.text, at: p.at, pinned: false },
            ...prev.filter((x) => x.text !== p.text),
          ].slice(0, 20);
          api.setStoreSlice('clipboardHistory', next);
          return next;
        });
      }),
      api.on('clipboard-changed', (items) => setClipboardHistory(items as ClipboardItem[])),
      api.on('shortcut-expand', () => expand()),
      api.on('settings-changed', (s) => setSettings(s as AppSettings)),
    ];

    const weatherIv = window.setInterval(() => {
      api.getWeather().then(setWeather).catch(() => undefined);
    }, 10 * 60_000);
    const mediaIv = window.setInterval(() => {
      api.getMedia().then((m) => {
        setMedia((prev) => {
          if (prev && m.title && (prev.title !== m.title || prev.artist !== m.artist)) {
            showPeek({
              id: `song-${Date.now()}`,
              app: 'Musica',
              title: m.title,
              body: m.artist,
              at: new Date().toISOString(),
              kind: 'music',
              icon: 'music',
            });
          }
          return m;
        });
      });
    }, 4000);
    const notifIv = window.setInterval(() => {
      api.getNotifications().then((list) => {
        setNotifications((prev) => {
          if (list[0] && prev[0] && list[0].id !== prev[0].id) {
            showPeek({ ...list[0], icon: list[0].kind as PeekPayload['icon'] });
          } else if (list[0] && !prev[0]) {
            showPeek({ ...list[0], icon: list[0].kind as PeekPayload['icon'] });
          }
          return list;
        });
      });
    }, 8000);
    const clockIv = window.setInterval(() => setNow(Date.now()), 250);

    return () => {
      offs.forEach((off) => off());
      window.clearInterval(weatherIv);
      window.clearInterval(mediaIv);
      window.clearInterval(notifIv);
      window.clearInterval(clockIv);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // persist slices
  useEffect(() => {
    nusa().setStoreSlice('timers', timers);
  }, [timers]);
  useEffect(() => {
    nusa().setStoreSlice('alarms', alarms);
  }, [alarms]);
  useEffect(() => {
    nusa().setStoreSlice('reminders', reminders);
  }, [reminders]);
  useEffect(() => {
    nusa().setStoreSlice('shelfFiles', shelf);
  }, [shelf]);
  useEffect(() => {
    nusa().setStoreSlice('clipboardHistory', clipboardHistory);
  }, [clipboardHistory]);
  useEffect(() => {
    nusa().updateSettings({ lastTab: tab, pinnedExpanded: settings.pinnedExpanded });
  }, [tab, settings.pinnedExpanded]);

  // ical sync
  useEffect(() => {
    if (!settings.icalUrl) {
      setIcalEvents([]);
      return;
    }
    nusa()
      .fetchIcal(settings.icalUrl)
      .then(setIcalEvents)
      .catch(() => setIcalEvents([]));
    const iv = window.setInterval(() => {
      nusa()
        .fetchIcal(settings.icalUrl)
        .then(setIcalEvents)
        .catch(() => undefined);
    }, 15 * 60_000);
    return () => window.clearInterval(iv);
  }, [settings.icalUrl]);

  // timers & alarms fire
  useEffect(() => {
    for (const t of timers) {
      if (t.endsAt <= now && !firedTimers.current.has(t.id)) {
        firedTimers.current.add(t.id);
        playSoftTone();
        setPulse(true);
        showPeek({
          id: `timer-${t.id}`,
          app: 'Timer',
          title: t.label,
          body: 'Tempo scaduto',
          at: new Date().toISOString(),
          kind: 'system',
        });
        window.setTimeout(() => setPulse(false), 4000);
        setTimers((prev) => prev.filter((x) => x.id !== t.id));
      }
    }
    const d = new Date(now);
    for (const a of alarms) {
      if (!a.enabled) continue;
      const key = `${a.id}-${d.toDateString()}`;
      if (d.getHours() === a.hour && d.getMinutes() === a.minute && d.getSeconds() < 2) {
        if (!firedAlarms.current.has(key)) {
          firedAlarms.current.add(key);
          playSoftTone();
          setPulse(true);
          showPeek({
            id: `alarm-${a.id}`,
            app: 'Sveglia',
            title: a.label,
            body: 'È ora!',
            at: new Date().toISOString(),
            kind: 'system',
          });
          window.setTimeout(() => setPulse(false), 5000);
        }
      }
    }
  }, [now, timers, alarms, showPeek]);

  const events = useMemo(
    () => [...localEvents, ...icalEvents].sort((a, b) => +new Date(a.start) - +new Date(b.start)),
    [localEvents, icalEvents],
  );

  const activeTimer = timers[0] || null;
  const clock = new Date(now).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });

  const onPillEnter = () => {
    overPill.current = true;
    nusa().reportPillHover(true);
    nusa().setMouseIgnore(false);
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      if (overPill.current) expand();
    }, HOVER_DELAY);
  };

  const onPillLeave = () => {
    overPill.current = false;
    nusa().reportPillHover(false);
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    if (!settings.pinnedExpanded && mode === 'expanded') {
      collapse();
    } else if (mode === 'compact') {
      nusa().setMouseIgnore(true);
    }
  };

  const onDropFiles = (fileList: FileList | null) => {
    if (!fileList?.length) return;
    const added: ShelfFile[] = [];
    Array.from(fileList).forEach((file) => {
      const path = nusa().getPathForFile(file) || (file as File & { path?: string }).path || file.name;
      added.push({
        id: `file-${Date.now()}-${file.name}`,
        name: file.name,
        path,
        size: file.size,
        mime: file.type,
        addedAt: new Date().toISOString(),
      });
    });
    setShelf((prev) => [...added, ...prev].slice(0, 40));
    expand('shelf');
  };

  return (
    <motion.div
      className={`relative overflow-hidden border bg-[#000000] shadow-island text-white ${
        pulse ? 'pulse-fire' : ''
      } ${dragOver ? 'ring-2 ring-nusa-accent/70' : ''}`}
      style={{
        width,
        height,
        borderRadius: radius,
        borderColor: 'rgba(255,255,255,0.10)',
      }}
      onMouseEnter={onPillEnter}
      onMouseLeave={onPillLeave}
      onDragEnter={(e) => {
        e.preventDefault();
        setDragOver(true);
        expand('shelf');
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onDropFiles(e.dataTransfer.files);
      }}
      data-mode={mode}
      data-testid="nusa-island"
    >
      {mode === 'compact' && (
        <CompactView
          clock={clock}
          weather={weather}
          media={media}
          activeTimer={activeTimer}
          unread={notifications.length}
          now={now}
        />
      )}
      {mode === 'peek' && peek && <PeekView peek={peek} />}
      {mode === 'expanded' && (
        <ExpandedView
          tab={tab}
          onTab={setTab}
          settings={settings}
          onSettings={async (s) => {
            setSettings(s);
            await nusa().updateSettings(s);
          }}
          showSettings={showSettings}
          onShowSettings={setShowSettings}
          weather={weather}
          media={media}
          onMediaRefresh={() => nusa().getMedia().then(setMedia)}
          notifications={notifications}
          onNotifRefresh={() => nusa().getNotifications().then(setNotifications)}
          shelf={shelf}
          onShelf={setShelf}
          timers={timers}
          onTimers={setTimers}
          alarms={alarms}
          onAlarms={setAlarms}
          reminders={reminders}
          onReminders={setReminders}
          clipboardHistory={clipboardHistory}
          onClipboard={setClipboardHistory}
          events={events}
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
          now={now}
        />
      )}
    </motion.div>
  );
}
