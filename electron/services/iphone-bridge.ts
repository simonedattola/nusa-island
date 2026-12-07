import http from 'http';
import type { BrowserWindow } from 'electron';
import { clipboard } from 'electron';
import { getLocalIPv4 } from './winrt';

const PORT = 3847;

let server: http.Server | null = null;

export function getBridgePort() {
  return PORT;
}

export function getBridgeInfo() {
  return {
    port: PORT,
    ip: getLocalIPv4(),
    url: `http://${getLocalIPv4()}:${PORT}/iphone-drop`,
  };
}

export function startIphoneBridge(getWindow: () => BrowserWindow | null): void {
  if (server) return;
  server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, service: 'NusaIsland', ...getBridgeInfo() }));
      return;
    }

    if (req.method === 'POST' && (req.url === '/iphone-drop' || req.url?.startsWith('/iphone-drop'))) {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(chunk as Buffer);
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') as { text?: string };
        const text = (body.text || '').trim();
        if (!text) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'text required' }));
          return;
        }
        clipboard.writeText(text);
        const win = getWindow();
        win?.webContents.send('iphone-drop', { text, at: new Date().toISOString() });
        win?.webContents.send('peek-notification', {
          id: `iphone-${Date.now()}`,
          app: 'iPhone',
          title: 'Drop da iPhone',
          body: text.slice(0, 120),
          at: new Date().toISOString(),
          kind: 'system',
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: String(e) }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'not found' }));
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[NusaIsland] iPhone bridge on 0.0.0.0:${PORT} (IP ${getLocalIPv4()})`);
  });
}

export function stopIphoneBridge(): void {
  server?.close();
  server = null;
}
