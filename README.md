# NusaIsland

Dynamic Island for Windows 11 — Electron + React 18 + TypeScript + Tailwind + Framer Motion + Lucide.

## Scripts in `package.json`

| Script | What it does |
|---|---|
| `build:electron` | Compile `electron/` → `dist-electron/` (`tsc -p tsconfig.node.json`) |
| `start:dev` | Vite + Electron (dev) |
| `build:renderer` | Vite production build of the React UI |
| `start` | Build electron main, then launch Electron |
| `dev` | Vite only |
| `typecheck` | TypeScript check |

## Run on Windows 11 (PowerShell)

**Important:** run these from the folder that contains `package.json` (same folder as `electron\` and `src\`).

If you extracted the zip into `Desktop\Dynamic Island` and still have a nested `nusa-island` folder, either `cd` into that nested folder, or move its contents up so `package.json` is directly in `Dynamic Island`.

```powershell
cd "C:\Users\Famiglia\Desktop\Dynamic Island"
# If package.json is missing here, try:
# cd "C:\Users\Famiglia\Desktop\Dynamic Island\nusa-island"

Get-Content .\package.json | Select-String '"build:electron"|"start:dev"'
npm.cmd run
npm.cmd run build:electron
npm.cmd run start:dev
```

Optional (once per user) instead of always using `npm.cmd`:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Production-ish local run:

```powershell
npm.cmd run build:renderer
npm.cmd run build:electron
npm.cmd start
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
