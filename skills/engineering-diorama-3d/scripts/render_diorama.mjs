import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const HERE = path.dirname(__filename);
const VID = path.resolve(HERE, '../..');
const PROJECT_NAME = path.basename(VID).replace(/[^a-zA-Z0-9_-]+/g, '_') || 'Diorama_3D';
const require = createRequire(import.meta.url);

function findFirstExisting(candidates, label, envVar) {
  for (const p of candidates.filter(Boolean)) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(`${label} not found. Set ${envVar} environment variable.`);
}

const PUPPETEER_PATH = findFirstExisting(
  [
    process.env.PUPPETEER_PATH,
    path.join(HERE, 'node_modules', 'puppeteer-core'),
    path.resolve(HERE, '../../node_modules/puppeteer-core'),
  ],
  'puppeteer-core',
  'PUPPETEER_PATH'
);

const THREE_ROOT = findFirstExisting(
  [
    process.env.THREE_PATH,
    path.join(HERE, 'node_modules', 'three'),
    path.resolve(HERE, '../../node_modules/three'),
    path.resolve(HERE, '../../../why-it-works-shorts/node_modules/three'),
  ],
  'Three.js (0.186.1 ESM)',
  'THREE_PATH'
);

const CHROME_PATH = findFirstExisting(
  [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ],
  'Chrome/Edge executable',
  'CHROME_PATH'
);

function findFfmpeg() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  const winGetRoot = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages');
  if (fs.existsSync(winGetRoot)) {
    for (const entry of fs.readdirSync(winGetRoot)) {
      if (!entry.toLowerCase().includes('ffmpeg')) continue;
      const pkgDir = path.join(winGetRoot, entry);
      for (const sub of fs.readdirSync(pkgDir)) {
        const candidate = path.join(pkgDir, sub, 'bin', 'ffmpeg.exe');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return 'ffmpeg';
}

const FFMPEG_PATH = findFfmpeg();
const FONTS_ROOT = fs.existsSync(path.join(HERE, 'fonts'))
  ? path.join(HERE, 'fonts')
  : path.resolve(HERE, '../resources/fonts');

const mode = process.argv[2] || 'test';
const FPS = mode === 'full' && Number(process.argv[3]) > 0 ? Number(process.argv[3]) : 24;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.json': 'application/json',
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
        if (cleanUrl === '/favicon.ico') {
          res.writeHead(204);
          res.end();
          return;
        }
        let targetPath;
        if (cleanUrl === '/' || cleanUrl === '/index.html') {
          targetPath = path.join(HERE, 'index.html');
        } else if (cleanUrl.startsWith('/three/')) {
          targetPath = path.join(THREE_ROOT, cleanUrl.slice('/three/'.length));
        } else if (cleanUrl.startsWith('/fonts/')) {
          targetPath = path.join(FONTS_ROOT, cleanUrl.slice('/fonts/'.length));
        } else {
          targetPath = path.join(HERE, cleanUrl.replace(/^\/+/, ''));
        }

        if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
          res.writeHead(404);
          res.end('Not Found: ' + cleanUrl);
          return;
        }
        const ext = path.extname(targetPath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        fs.createReadStream(targetPath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

fs.mkdirSync(path.join(HERE, 'debug'), { recursive: true });
fs.mkdirSync(path.join(VID, '07_Export'), { recursive: true });
fs.mkdirSync(path.join(VID, '05_Audio'), { recursive: true });

const puppeteer = require(PUPPETEER_PATH);
const { server, port } = await startStaticServer();
const errors = [];
let browser;

try {
  browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--no-first-run',
      '--autoplay-policy=no-user-gesture-required',
      '--window-size=1080,1920',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console.error: ' + m.text());
  });
  page.on('requestfailed', (req) => {
    errors.push(`requestfailed: ${req.url()} (${req.failure()?.errorText || 'unknown'})`);
  });

  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle0', timeout: 120000 });
  await page.waitForFunction(() => window.READY === true || Boolean(window.FATAL_ERROR), { timeout: 60000 });

  const fatal = await page.evaluate(() => window.FATAL_ERROR || null);
  if (fatal) throw new Error('Scene FATAL_ERROR:\n' + fatal);

  const D = await page.evaluate(() => Number(window.DURATION) || 6.0);

  const grab = (t) =>
    page.evaluate((sec) => {
      window.seek(sec);
      return document.getElementById('cv').toDataURL('image/png').split(',')[1];
    }, t);

  async function writeEffectsWav() {
    const hasSound = await page.evaluate(
      () => typeof window.SOUND !== 'undefined' && typeof window.scoreSound === 'function'
    );
    if (!hasSound) {
      console.log('No window.scoreSound found; skipping effects.wav');
      return;
    }
    const b64 = await page.evaluate(async (dur) => {
      const { inter, peak, sr } = await window.SOUND.renderOffline(window.scoreSound, dur, 48000, {
        voiceover: false,
      });
      const i16 = new Int16Array(inter.length);
      for (let i = 0; i < inter.length; i++) {
        i16[i] = Math.max(-1, Math.min(1, inter[i])) * 32767;
      }
      const bytes = new Uint8Array(i16.buffer);
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
        s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      }
      console.log('fx peak', peak.toFixed(3), 'sr', sr);
      return btoa(s);
    }, D);
    const pcm = Buffer.from(b64, 'base64');
    const hdr = Buffer.alloc(44);
    hdr.write('RIFF', 0);
    hdr.writeUInt32LE(36 + pcm.length, 4);
    hdr.write('WAVEfmt ', 8);
    hdr.writeUInt32LE(16, 16);
    hdr.writeUInt16LE(1, 20);
    hdr.writeUInt16LE(2, 22);
    hdr.writeUInt32LE(48000, 24);
    hdr.writeUInt32LE(48000 * 4, 28);
    hdr.writeUInt16LE(4, 32);
    hdr.writeUInt16LE(16, 34);
    hdr.write('data', 36);
    hdr.writeUInt32LE(pcm.length, 40);
    fs.writeFileSync(path.join(VID, '05_Audio', 'effects.wav'), Buffer.concat([hdr, pcm]));
  }

  if (mode === 'test') {
    const times =
      process.argv.slice(3).length > 0
        ? process.argv.slice(3).map(Number)
        : [0.5, D * 0.35, D * 0.7, Math.max(0, D - 0.5)];
    for (const t of times) {
      const label = Number(t).toFixed(2).replace(/\.00$/, '');
      const outPath = path.join(HERE, 'debug', `f_${label}.png`);
      fs.writeFileSync(outPath, Buffer.from(await grab(Number(t)), 'base64'));
      console.log('wrote', outPath);
    }
    console.log('DURATION', D, 'captured', times.length, 'frames; errors:', JSON.stringify(errors));
  } else if (mode === 'audio') {
    await writeEffectsWav();
    console.log('audio rendered -> 05_Audio/effects.wav; errors:', JSON.stringify(errors));
  } else {
    const outMp4 = path.join(VID, '07_Export', `${PROJECT_NAME}_9x16_video_only.mp4`);
    const frames = Math.round(D * FPS);
    const ff = spawn(
      FFMPEG_PATH,
      [
        '-loglevel', 'error', '-y',
        '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '16',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] }
    );
    const t0 = Date.now();
    for (let i = 0; i < frames; i++) {
      const buf = Buffer.from(await grab(i / FPS), 'base64');
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 48 === 0) {
        console.log(`frame ${i}/${frames}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      }
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    await writeEffectsWav();
    console.log(
      `done ${frames} frames (${FPS}fps) -> ${outMp4} in ${((Date.now() - t0) / 1000).toFixed(1)}s; errors: ${JSON.stringify(errors)}`
    );
  }
} finally {
  if (browser) await browser.close();
  server.close();
}
