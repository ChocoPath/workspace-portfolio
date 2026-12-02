// Renders the PNG icons and the link-preview image into public/, using headless Chrome.
// Run it after changing the favicon, the scene or the owner details:
//   npm run dev            (in one terminal)
//   npm run share-assets   (in another)
// Options (env): CHROME=/path/to/chrome, SITE=http://localhost:5173/
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { owner, site } from '../src/data/sections.js';
import { themes } from '../src/theme.js';

const SITE = process.env.SITE ?? 'http://localhost:5173/';
const CHROME =
  process.env.CHROME ??
  {
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  }[process.platform] ??
  'google-chrome';
const PUBLIC = new URL('../public/', import.meta.url).pathname;
const PORT = 9399;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  await fetch(SITE);
} catch {
  console.error(`Can't reach ${SITE}. Start the dev server first: npm run dev`);
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), 'share-assets-'));
const chrome = spawn(
  CHROME,
  ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--hide-scrollbars',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'],
  { stdio: 'ignore' }
);

let targets = [];
for (let i = 0; i < 50 && !targets.length; i++) {
  try {
    targets = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).filter((t) => t.type === 'page');
  } catch {}
  await wait(200);
}
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)(d);
    pending.delete(d.id);
  }
};
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const evaluate = async (expression) =>
  (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
const viewport = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
const save = async (name, transparent = false) => {
  await send('Emulation.setDefaultBackgroundColorOverride', transparent ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(PUBLIC, name), Buffer.from(shot.result.data, 'base64'));
  console.log('wrote public/' + name);
};

try {
  await send('Page.enable');

  // Icons from public/favicon.svg. Small favicon: transparent corners. Home-screen icons: full
  // bleed on the wall colour, since iOS and Android apply their own rounded mask.
  const icons = [
    { name: 'favicon-32.png', size: 32, bleed: false },
    { name: 'apple-touch-icon.png', size: 180, bleed: true },
    { name: 'icon-192.png', size: 192, bleed: true },
    { name: 'icon-512.png', size: 512, bleed: true },
  ];
  // Inlined: a data: page can't load images from the dev server.
  const svg = 'data:image/svg+xml;base64,' + readFileSync(join(PUBLIC, 'favicon.svg')).toString('base64');
  for (const icon of icons) {
    await viewport(icon.size, icon.size);
    const inset = icon.bleed ? Math.round(icon.size * 0.08) : 0;
    const html = `<body style="margin:0;background:${icon.bleed ? themes.night.wall : 'transparent'}">
      <img src="${svg}" style="display:block;margin:${inset}px;width:${icon.size - inset * 2}px;height:${icon.size - inset * 2}px"></body>`;
    await send('Page.navigate', { url: 'data:text/html,' + encodeURIComponent(html) });
    await wait(400);
    await save(icon.name, !icon.bleed);
  }

  // Link preview: the real scene at 1200 x 630, with a name card.
  await viewport(1200, 630);
  await send('Page.navigate', { url: SITE });
  for (let i = 0; i < 150; i++) {
    await wait(200);
    if (await evaluate(`!document.getElementById('boot') && !!document.querySelector('.app:not(.is-booting)')`)) break;
  }
  await evaluate('document.fonts.ready.then(() => true)');
  await wait(2500); // let the power-on finish
  const host = new URL(site.url).host;
  await evaluate(`(() => {
    const css = document.createElement('style');
    css.textContent = \`
      .header, .hint { display: none !important; }
      .og-card { position: fixed; left: 44px; bottom: 40px; z-index: 50; padding: 22px 28px 24px;
        border-radius: 18px; background: var(--panel); border: 1px solid var(--line);
        box-shadow: 0 20px 50px rgba(0,0,0,.35); }
      .og-name { margin: 0; font: 700 46px/1.05 'Space Grotesk', sans-serif; color: var(--text); letter-spacing: -0.01em; }
      .og-role { margin: 8px 0 0; font: 500 20px Inter, sans-serif; color: var(--muted); }
      .og-url { margin: 14px 0 0; font: 600 16px Inter, sans-serif; color: var(--accent); }\`;
    document.head.append(css);
    const card = document.createElement('div');
    card.className = 'og-card';
    card.innerHTML = '<p class="og-name"></p><p class="og-role"></p><p class="og-url"></p>';
    card.children[0].textContent = ${JSON.stringify(owner.name)};
    card.children[1].textContent = ${JSON.stringify(`${owner.role} · ${owner.location}`)};
    card.children[2].textContent = ${JSON.stringify(`${host} · explore the 3D desk →`)};
    document.body.append(card);
    return true;
  })()`);
  await wait(300);
  await save(site.image);
} finally {
  ws.close();
  chrome.kill();
  await wait(300);
  rmSync(profile, { recursive: true, force: true });
}
