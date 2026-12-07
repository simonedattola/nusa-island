import {
  app,
  BrowserWindow,
  clipboard,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  screen,
  shell,
  Tray,
} from 'electron';
import path from 'path';
import { getSettings, store, updateSettings, type AppStoreSchema } from './store';
import { fetchLegnanoWeather } from './services/weather';
import { getNowPlaying, mediaCommand } from './services/media';
import { listNotifications } from './services/notifications';
import { fetchLyrics } from './services/lyrics';
import { fetchIcalEvents } from './services/calendar';
import { getBridgeInfo, startIphoneBridge, stopIphoneBridge } from './services/iphone-bridge';
import { isWindows } from './services/winrt';

const DEV_URL = process.env.VITE_DEV_SERVER_URL;
const COMPACT = { w: 220, h: 32 };
const PEEK = { w: 340, h: 44 };
const EXPANDED = { w: 540, h: 380 };
const AI_EXPANDED = { w: 580, h: 440 };

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let currentMode: 'compact' | 'peek' | 'expanded' = 'compact';
let cursorOverPill = false;
let clipboardTimer: NodeJS.Timeout | null = null;
let lastClipboard = '';

function createTrayIcon() {
  const size = 16;
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dx = x - 7.5;
      const dy = y - 7.5;
      const inside = dx * dx + dy * dy <= 6.5 * 6.5;
      buf[i] = 0;
      buf[i + 1] = 0;
      buf[i + 2] = 0;
      buf[i + 3] = inside ? 255 : 0;
    }
  }
  return nativeImage.createFromBuffer(buf, { width: size, height: size });
}

function yOffset(): number {
  const s = getSettings();
  return s.notchStyle ? 0 : s.yOffset ?? 6;
}

function centerX(width: number): number {
  const display = screen.getPrimaryDisplay();
  const { width: sw } = display.workAreaSize;
  const { x } = display.bounds;
  return Math.round(x + (sw - width) / 2);
}

function applyBounds(width: number, height: number) {
  if (!mainWindow) return;
  const x = centerX(width);
  const y = yOffset();
  mainWindow.setBounds({ x, y, width, height }, false);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: COMPACT.w,
    height: COMPACT.h,
    x: centerX(COMPACT.w),
    y: yOffset(),
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    hasShadow: false,
    show: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webviewTag: true,
      backgroundThrottling: false,
    },
  });

  try {
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
  } catch {
    mainWindow.setAlwaysOnTop(true);
  }

  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Surgical click-through: ignore until cursor is over the black pill
  mainWindow.setIgnoreMouseEvents(true, { forward: true });

  if (DEV_URL) {
    mainWindow.loadURL(DEV_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    applyBounds(COMPACT.w, COMPACT.h);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function buildTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('NusaIsland');
  const rebuild = () => {
    const settings = getSettings();
    const menu = Menu.buildFromTemplate([
      {
        label: 'Mostra / Nascondi',
        click: () => {
          if (!mainWindow) return;
          if (mainWindow.isVisible()) mainWindow.hide();
          else mainWindow.show();
        },
      },
      {
        label: settings.pinnedExpanded ? 'Sblocca espansione' : 'Blocca espansione',
        click: () => {
          updateSettings({ pinnedExpanded: !settings.pinnedExpanded });
          mainWindow?.webContents.send('settings-changed', getSettings());
          rebuild();
        },
      },
      {
        label: settings.launchAtStartup ? 'Disattiva avvio con Windows' : 'Avvia con Windows',
        click: () => {
          const next = !settings.launchAtStartup;
          updateSettings({ launchAtStartup: next });
          try {
            app.setLoginItemSettings({ openAtLogin: next, path: process.execPath });
          } catch {
            /* ignore on non-Windows packaging */
          }
          rebuild();
        },
      },
      { type: 'separator' },
      {
        label: 'Esci',
        click: () => {
          app.quit();
        },
      },
    ]);
    tray?.setContextMenu(menu);
  };
  rebuild();
  tray.on('click', () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) mainWindow.hide();
    else mainWindow.show();
  });
}

function registerIpc() {
  ipcMain.on('set-mouse-ignore', (_e, ignore: boolean) => {
    if (!mainWindow) return;
    if (ignore) mainWindow.setIgnoreMouseEvents(true, { forward: true });
    else mainWindow.setIgnoreMouseEvents(false);
  });

  ipcMain.on('pill-hover', (_e, over: boolean) => {
    cursorOverPill = over;
    if (!mainWindow) return;
    if (over) mainWindow.setIgnoreMouseEvents(false);
    else if (currentMode === 'compact') mainWindow.setIgnoreMouseEvents(true, { forward: true });
  });

  ipcMain.on(
    'set-island-bounds',
    (_e, payload: { width: number; height: number; mode: 'compact' | 'peek' | 'expanded' }) => {
      currentMode = payload.mode;
      applyBounds(payload.width, payload.height);
      if (!mainWindow) return;
      if (payload.mode === 'compact' && !cursorOverPill) {
        mainWindow.setIgnoreMouseEvents(true, { forward: true });
      } else {
        mainWindow.setIgnoreMouseEvents(false);
      }
    },
  );

  ipcMain.handle('settings:get', () => getSettings());
  ipcMain.handle('settings:update', (_e, partial: Record<string, unknown>) => {
    const next = updateSettings(partial as Parameters<typeof updateSettings>[0]);
    applyBounds(
      currentMode === 'expanded' ? EXPANDED.w : currentMode === 'peek' ? PEEK.w : COMPACT.w,
      currentMode === 'expanded' ? EXPANDED.h : currentMode === 'peek' ? PEEK.h : COMPACT.h,
    );
    try {
      if (typeof partial.launchAtStartup === 'boolean') {
        app.setLoginItemSettings({ openAtLogin: partial.launchAtStartup, path: process.execPath });
      }
    } catch {
      /* noop */
    }
    return next;
  });

  ipcMain.handle('store:get', (_e, key: keyof AppStoreSchema) => store.get(key));
  ipcMain.handle('store:set', (_e, key: keyof AppStoreSchema, value: unknown) => {
    store.set(key, value as never);
    return store.get(key);
  });

  ipcMain.handle('weather:get', async () => fetchLegnanoWeather());
  ipcMain.handle('media:get', async () => getNowPlaying());
  ipcMain.handle('media:command', async (_e, cmd: string) =>
    mediaCommand(cmd as 'play' | 'pause' | 'playpause' | 'next' | 'previous'),
  );
  ipcMain.handle('lyrics:get', async (_e, artist: string, title: string) => fetchLyrics(artist, title));
  ipcMain.handle('notifications:list', async () => listNotifications());
  ipcMain.handle('bridge:info', () => getBridgeInfo());
  ipcMain.handle('clipboard:read', () => clipboard.readText());
  ipcMain.handle('clipboard:write', (_e, text: string) => {
    clipboard.writeText(text);
    return true;
  });
  ipcMain.handle('shell:open-path', async (_e, p: string) => shell.openPath(p));
  ipcMain.handle('shell:show-item', (_e, p: string) => {
    shell.showItemInFolder(p);
    return true;
  });
  ipcMain.handle('calendar:ical', async (_e, url: string) => fetchIcalEvents(url));
  ipcMain.handle('window:toggle', () => {
    if (!mainWindow) return false;
    if (mainWindow.isVisible()) mainWindow.hide();
    else mainWindow.show();
    return mainWindow.isVisible();
  });
  ipcMain.handle('app:quit', () => {
    app.quit();
  });
  ipcMain.handle('env:info', () => ({
    isWindows,
    platform: process.platform,
    sizes: { COMPACT, PEEK, EXPANDED, AI_EXPANDED },
  }));
}

function watchClipboard() {
  lastClipboard = clipboard.readText();
  clipboardTimer = setInterval(() => {
    const text = clipboard.readText();
    if (!text || text === lastClipboard) return;
    lastClipboard = text;
    const history = store.get('clipboardHistory') || [];
    const next = [
      {
        id: `cb-${Date.now()}`,
        text,
        at: new Date().toISOString(),
        pinned: false,
      },
      ...history.filter((h) => h.text !== text),
    ].slice(0, 20);
    // keep pinned first
    next.sort((a, b) => Number(b.pinned) - Number(a.pinned));
    store.set('clipboardHistory', next.slice(0, 20));
    mainWindow?.webContents.send('clipboard-changed', next);
  }, 1200);
}

function registerShortcuts() {
  globalShortcut.register('Alt+Space', () => {
    mainWindow?.webContents.send('shortcut-expand');
    if (mainWindow && !mainWindow.isVisible()) mainWindow.show();
  });
}

app.whenReady().then(() => {
  registerIpc();
  createWindow();
  buildTray();
  registerShortcuts();
  startIphoneBridge(() => mainWindow);
  watchClipboard();

  // Seed a demo peek on non-Windows after short delay for demos
  if (!isWindows) {
    setTimeout(() => {
      mainWindow?.webContents.send('peek-notification', {
        id: 'welcome',
        app: 'NusaIsland',
        title: 'Benvenuto',
        body: 'Dynamic Island pronta (mock media/notifiche su non-Windows).',
        at: new Date().toISOString(),
        kind: 'system',
      });
    }, 2500);
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  stopIphoneBridge();
  if (clipboardTimer) clearInterval(clipboardTimer);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
