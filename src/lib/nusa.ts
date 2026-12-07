import type {
  AppNotification,
  AppSettings,
  CalendarEvent,
  ClipboardItem,
  LyricsResult,
  MediaInfo,
  ShelfFile,
  WeatherBundle,
} from '../types';

const browserFallback = {
  platform: 'browser',
  isWindows: false,
  getPathForFile: () => '',
  invoke: async () => null,
  on: () => () => undefined,
  setMouseIgnore: () => undefined,
  setIslandBounds: () => undefined,
  reportPillHover: () => undefined,
  getSettings: async (): Promise<AppSettings> => ({
    notchStyle: false,
    yOffset: 6,
    launchAtStartup: false,
    icalUrl: '',
    pinnedExpanded: false,
    lastTab: 'home',
    showWeather: true,
  }),
  updateSettings: async (partial: Partial<AppSettings>) => ({
    notchStyle: false,
    yOffset: 6,
    launchAtStartup: false,
    icalUrl: '',
    pinnedExpanded: false,
    lastTab: 'home',
    showWeather: true,
    ...partial,
  }),
  getStoreSlice: async () => [],
  setStoreSlice: async (_k: string, v: unknown) => v,
  getWeather: async (): Promise<WeatherBundle> => {
    const res = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=45.5955&longitude=8.9145&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FRome&forecast_days=3',
    );
    const data = await res.json();
    return {
      place: 'Legnano (MI)',
      now: {
        temp: Math.round(data.current.temperature_2m),
        weatherCode: data.current.weather_code,
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m,
      },
      hourly: (data.hourly.time as string[]).slice(0, 12).map((time: string, i: number) => ({
        time,
        temp: Math.round(data.hourly.temperature_2m[i]),
        weatherCode: data.hourly.weather_code[i],
      })),
      daily: (data.daily.time as string[]).map((date: string, i: number) => ({
        date,
        min: Math.round(data.daily.temperature_2m_min[i]),
        max: Math.round(data.daily.temperature_2m_max[i]),
        weatherCode: data.daily.weather_code[i],
      })),
    };
  },
  getMedia: async (): Promise<MediaInfo> => ({
    title: 'Midnight City',
    artist: 'M83',
    album: "Hurry Up, We're Dreaming",
    playing: true,
    source: 'mock',
  }),
  mediaCommand: async () => true,
  getLyrics: async (): Promise<LyricsResult | null> => null,
  getNotifications: async (): Promise<AppNotification[]> => [
    {
      id: '1',
      app: 'WhatsApp',
      title: 'Marco Rossi',
      body: 'Ci vediamo stasera alle 20?',
      at: new Date().toISOString(),
      kind: 'whatsapp',
    },
  ],
  getBridgeInfo: async () => ({ port: 3847, ip: '127.0.0.1', url: 'http://127.0.0.1:3847/iphone-drop' }),
  getClipboard: async () => '',
  writeClipboard: async () => true,
  openPath: async () => '',
  showItemInFolder: async () => true,
  fetchIcal: async (): Promise<CalendarEvent[]> => [],
  toggleVisible: async () => true,
  quit: async () => undefined,
};

export function nusa() {
  return window.nusa ?? browserFallback;
}

export type StoreSlices = {
  alarms: unknown[];
  reminders: unknown[];
  timers: unknown[];
  clipboardHistory: ClipboardItem[];
  shelfFiles: ShelfFile[];
  localEvents: CalendarEvent[];
};
