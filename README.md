# NusaIsland

Dynamic Island for Windows 11 — Electron + React 18 + TypeScript + Tailwind + Framer Motion + Lucide.

## Run on Windows 11

```powershell
cd nusa-island
npm install
npm run build:electron
npm run start:dev
```

Production-ish local run (build renderer + electron, then launch):

```powershell
npm run build:renderer
npm run build:electron
npm start
```

### Global shortcut
- `Alt+Space` — expand / focus island

### System tray
- Show/hide island
- Lock expanded (Pin)
- Start with Windows
- Quit

### iPhone Wi‑Fi bridge
HTTP server listens on `0.0.0.0:3847`.

```bash
curl -X POST http://<PC-IP>:3847/iphone-drop -H "Content-Type: application/json" -d "{\"text\":\"Ciao da iPhone\"}"
```

Local IP is shown in **Impostazioni**.

### Permissions (Windows)
- **UserNotificationListener** — allow notification access when prompted (Settings → Privacy → Notifications).
- Media control uses **GlobalSystemMediaTransportControls** (WinRT) via PowerShell.

## What works everywhere vs Windows-only

| Feature | Windows 11 | Linux / cloud VM |
|---|---|---|
| Island UI (compact / peek / expanded) | Real | Real |
| Click-through + frameless transparent window | Real | Best-effort (transparent/alwaysOnTop) |
| Legnano weather (Open-Meteo) | Real | Real |
| Timers / alarms / Web Audio tone | Real | Real |
| Clipboard history, File Shelf, Notes, calendar UI | Real | Real |
| iCal sync | Real | Real |
| iPhone bridge `:3847` | Real | Real |
| Now Playing + media keys (WinRT) | Real PowerShell | **Mock** demo track |
| Windows toast notifications listener | Real WinRT | **Mock** WhatsApp/Gmail/Grok |
| AI hub `<webview>` | Real | Real in Electron |
| Album art iTunes Search | Real | Real when title known |
| Lyrics lrclib.net | Real | Real |

## Project layout

- `electron/` — main process, preload, WinRT services, iPhone bridge, electron-store
- `src/` — React island UI and seven tabs
