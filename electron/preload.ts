import { contextBridge, ipcRenderer, webUtils } from 'electron';

export type IslandMode = 'compact' | 'peek' | 'expanded';

const api = {
  platform: process.platform,
  isWindows: process.platform === 'win32',

  getPathForFile: (file: File) => {
    try {
      return webUtils.getPathForFile(file);
    } catch {
      return '';
    }
  },

  invoke: <T = unknown>(channel: string, ...args: unknown[]) =>
    ipcRenderer.invoke(channel, ...args) as Promise<T>,

  on: (channel: string, listener: (...args: unknown[]) => void) => {
    const wrapped = (_: Electron.IpcRendererEvent, ...args: unknown[]) => listener(...args);
    ipcRenderer.on(channel, wrapped);
    return () => ipcRenderer.removeListener(channel, wrapped);
  },

  setMouseIgnore: (ignore: boolean) => ipcRenderer.send('set-mouse-ignore', ignore),
  setIslandBounds: (payload: {
    width: number;
    height: number;
    mode: IslandMode;
  }) => ipcRenderer.send('set-island-bounds', payload),
  reportPillHover: (over: boolean) => ipcRenderer.send('pill-hover', over),

  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (partial: Record<string, unknown>) => ipcRenderer.invoke('settings:update', partial),
  getStoreSlice: (key: string) => ipcRenderer.invoke('store:get', key),
  setStoreSlice: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),

  getWeather: () => ipcRenderer.invoke('weather:get'),
  getMedia: () => ipcRenderer.invoke('media:get'),
  mediaCommand: (cmd: string) => ipcRenderer.invoke('media:command', cmd),
  getLyrics: (artist: string, title: string) => ipcRenderer.invoke('lyrics:get', artist, title),
  getNotifications: () => ipcRenderer.invoke('notifications:list'),
  getBridgeInfo: () => ipcRenderer.invoke('bridge:info'),
  getClipboard: () => ipcRenderer.invoke('clipboard:read'),
  writeClipboard: (text: string) => ipcRenderer.invoke('clipboard:write', text),
  openPath: (p: string) => ipcRenderer.invoke('shell:open-path', p),
  showItemInFolder: (p: string) => ipcRenderer.invoke('shell:show-item', p),
  fetchIcal: (url: string) => ipcRenderer.invoke('calendar:ical', url),
  toggleVisible: () => ipcRenderer.invoke('window:toggle'),
  quit: () => ipcRenderer.invoke('app:quit'),
};

contextBridge.exposeInMainWorld('nusa', api);

export type NusaApi = typeof api;
