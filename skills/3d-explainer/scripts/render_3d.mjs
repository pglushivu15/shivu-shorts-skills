import { createRequire } from 'module';
import { spawn } from 'child_process';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const VID = path.resolve(HERE, '../..');
const PROJECT_NAME = path.basename(VID).replace(/[^a-zA-Z0-9_-]+/g, '_') || 'Explainer_3D';

function findPuppeteer() {
  const candidates = [
    process.env.PUPPETEER_PATH,
    path.join(HERE, 'node_modules', 'puppeteer-core'),
    path.resolve(HERE, '../../node_modules/puppeteer-core'),
  ].filter(Boolean);

  for (const p of candidates) {
    if (existsSync(p)) return require(p);
  }
  throw new Error(
    'puppeteer-core not found. Set PUPPETEER_PATH env var or install puppeteer-core.'
  );
}

const puppeteer = findPuppeteer();
const PAGE = pathToFileURL(path.join(HERE, 'shell_9x16.html')).href;
const mode = process.argv[2] || 'test';
const fpsArg = mode === 'full' && Number(process.argv[3]) > 0 ? Number(process.argv[3]) : 24;
const FPS = fpsArg;

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const chromeExe = chromeCandidates.find((p) => existsSync(p));
if (!chromeExe) throw new Error('Chrome/Edge executable not found. Set CHROME_PATH env var.');
const ffmpegExe = process.env.FFMPEG_PATH || 'ffmpeg';

mkdirSync(path.join(HERE, 'debug'), { recursive: true });
mkdirSync(path.join(VID, '07_Export'), { recursive: true });
mkdirSync(path.join(VID, '05_Audio'), { recursive: true });

const browser = await puppeteer.launch({
  executablePath: chromeExe,
  headless: 'new',
  userDataDir: path.join(HERE, 'debug', '.chrome_profile'),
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
await page.setViewport({ width: 1080, height: 1920 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});

await page.goto(PAGE, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction('window.READY === true', { timeout: 60000 });
const D = await page.evaluate(() => window.DURATION);

const grab = (t) =>
  page.evaluate((t) => {
    window.seek(t);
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
      voiceover: true,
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
  writeFileSync(path.join(VID, '05_Audio', 'effects.wav'), Buffer.concat([hdr, pcm]));
}

if (mode === 'test') {
  const times =
    process.argv.slice(3).length > 0
      ? process.argv.slice(3).map(Number)
      : [0.5, D * 0.25, D * 0.5, D * 0.75, Math.max(0, D - 0.5)];
  for (const t of times) {
    const label = Number(t).toFixed(2).replace(/\.00$/, '');
    writeFileSync(
      path.join(HERE, 'debug', `f_${label}.png`),
      Buffer.from(await grab(Number(t)), 'base64')
    );
  }
  console.log('DURATION', D, 'captured', times.length, 'frames; errors:', JSON.stringify(errors));
} else if (mode === 'audio') {
  await writeEffectsWav();
  console.log('audio rendered; errors:', JSON.stringify(errors));
} else {
  const outMp4 = path.join(VID, '07_Export', `${PROJECT_NAME}_9x16_video_only.mp4`);
  const frames = Math.round(D * FPS);
  const ff = spawn(
    ffmpegExe,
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
    if (i % 120 === 0) {
      console.log(`frame ${i}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await writeEffectsWav();
  console.log(
    `done ${frames} frames (${FPS}fps) -> ${outMp4} in ${((Date.now() - t0) / 1000).toFixed(0)}s; errors: ${JSON.stringify(errors)}`
  );
}

await browser.close();
