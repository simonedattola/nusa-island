import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = '/cursor/stores/self/media';
fs.mkdirSync(outDir, { recursive: true });

const shots = [
  { name: 'nusa-compact.png', url: 'http://127.0.0.1:5173/?demo=compact', w: 900, h: 220 },
  { name: 'nusa-peek.png', url: 'http://127.0.0.1:5173/?demo=peek', w: 900, h: 240 },
  { name: 'nusa-expanded-home.png', url: 'http://127.0.0.1:5173/?demo=expanded&tab=home', w: 900, h: 560 },
  { name: 'nusa-expanded-music.png', url: 'http://127.0.0.1:5173/?demo=expanded&tab=music', w: 900, h: 560 },
  { name: 'nusa-expanded-alarms.png', url: 'http://127.0.0.1:5173/?demo=expanded&tab=alarms', w: 900, h: 560 },
];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ deviceScaleFactor: 2 });

for (const shot of shots) {
  await page.setViewportSize({ width: shot.w, height: shot.h });
  await page.goto(shot.url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1800);
  const island = page.locator('[data-testid="nusa-island"]');
  await island.waitFor({ state: 'visible', timeout: 10000 });
  const dest = path.join(outDir, shot.name);
  await page.screenshot({ path: dest, omitBackground: false });
  console.log('wrote', dest);
}

await browser.close();
