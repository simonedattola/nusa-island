/// <reference types="vite/client" />

interface NusaApi {
  platform: string;
  isWindows: boolean;
  getPathForFile: (file: File) => string;
  invoke: <T = unknown>(channel: string, ...args: unknown[]) => Promise<T>;
  on: (channel: string, listener: (...args: unknown[]) => void) => () => void;
  setMouseIgnore: (ignore: boolean) => void;
  setIslandBounds: (payload: { width: number; height: number; mode: string }) => void;
  reportPillHover: (over: boolean) => void;
  getSettings: () => Promise<import('./types').AppSettings>;
  updateSettings: (partial: Partial<import('./types').AppSettings>) => Promise<import('./types').AppSettings>;
  getStoreSlice: (key: string) => Promise<unknown>;
  setStoreSlice: (key: string, value: unknown) => Promise<unknown>;
  getWeather: () => Promise<import('./types').WeatherBundle>;
  getMedia: () => Promise<import('./types').MediaInfo>;
  mediaCommand: (cmd: string) => Promise<boolean>;
  getLyrics: (artist: string, title: string) => Promise<import('./types').LyricsResult | null>;
  getNotifications: () => Promise<import('./types').AppNotification[]>;
  getBridgeInfo: () => Promise<{ port: number; ip: string; url: string }>;
  getClipboard: () => Promise<string>;
  writeClipboard: (text: string) => Promise<boolean>;
  openPath: (p: string) => Promise<string>;
  showItemInFolder: (p: string) => Promise<boolean>;
  fetchIcal: (url: string) => Promise<import('./types').CalendarEvent[]>;
  toggleVisible: () => Promise<boolean>;
  quit: () => Promise<void>;
}

declare global {
  interface Window {
    nusa: NusaApi;
  }
}

export {};
