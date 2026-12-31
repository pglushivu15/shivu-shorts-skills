#!/usr/bin/env python3
"""Hindi horror 3D: characters, storyboard, voice timing, sound and video. Run with -h for commands.
Everything is written inside the workspace folder (--work, default: current folder)."""
import argparse, base64, hashlib, http.server, json, math, os, platform, re, shutil, subprocess, sys, threading, time, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); SKILL = os.path.dirname(HERE); ENGINE = os.path.join(SKILL, 'engine'); PRESETS = os.path.join(SKILL, 'characters'); sys.path.insert(0, HERE)
for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding='utf-8')
    except Exception: pass
FPS = 24
def jload(p):
    with open(p, encoding='utf-8-sig') as f: return json.load(f)
def jsave(p, d):
    os.makedirs(os.path.dirname(os.path.abspath(p)), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False, indent=1)
def die(m): print('STOP:', m); sys.exit(1)
def run(cmd, **k): return subprocess.run(cmd, check=True, **k)
def ffdur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip() or 0)

# ---------- character library ----------
class Library:
    def __init__(s, work): s.dir = os.path.join(work, 'characters'); s.cache = os.path.join(work, '.cache', 'meshes'); os.makedirs(s.dir, exist_ok=True)
    def path(s, i): return os.path.join(s.dir, i, 'character.json')
    @staticmethod
    def lock(d): return hashlib.sha1(json.dumps({k: v for k, v in d.items() if k not in ('status', 'locked', 'about', 'name', 'caption', 'used_in')}, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]
    def ids(s): return sorted({d for r in (s.dir, PRESETS) if os.path.isdir(r) for d in os.listdir(r) if os.path.exists(os.path.join(r, d, 'character.json'))})
    def get(s, i, adopt=True):
        p = s.path(i)
        if not os.path.exists(p):
            q = os.path.join(PRESETS, i, 'character.json')
            if not os.path.exists(q): die(f"no character called '{i}'. Known: {', '.join(s.ids())}. Make one with new-character.")
            d = jload(q)
            if adopt: jsave(p, d); print(f'  added {i} to your library')
            return d
        d = jload(p)
        if d.get('status') == 'approved' and d.get('locked') != s.lock(d): die(f"'{i}' is approved, but its file was changed. An approved face must stay the same in every video. Undo the change, or save it as a new look: new-character --from {i} --id {i}-look2")
        return d
    def used(s, i, story):
        p = s.path(i); d = jload(p); u = d.setdefault('used_in', [])
        if story not in u: u.append(story); jsave(p, d)

def make_job(lib, timeline, ids, lite_ids, w, h, loud=None):
    import sculpt
    cast = {}
    for i in ids:
        d = lib.get(i); cast[i] = dict(full=sculpt.ensure(d, lib.cache) if i not in lite_ids or i in ids and i in timeline['_full'] else {}, lite=sculpt.ensure(d, lib.cache, crowd=True) if i in lite_ids else {}); cast[i]['def'] = d
    return dict(width=w, height=h, timeline=timeline, cast=cast, shared=sculpt.ensure(None, lib.cache, extra=['foot-bare'] if any(a.get('feetBack') or a.get('hem') is not None for s in timeline['shots'] for a in s.get('actors', [])) else []), loud=loud, loudFps=FPS)

# ---------- timeline ----------
WHITE = '#fff6e8'
def words_of(line): return [w for p in parts_of(line) for w in p['text'].split()]
def parts_of(line): return line.get('parts') or [dict(who=line.get('who', 'narrator'), text=line['text'])]
def draft_timings(story):
    t = .15; out = []; P = story.get('pace')
    if P:                                                            # `pace`: how fast the narrator of this series really speaks, so a storyboard without a voice already has the right length
        for l in story['lines']:
            ws = []; s0 = t; W = words_of(l)
            for i, w in enumerate(W):
                d = P['base'] + P['char'] * len(re.sub(r'[^\u0900-\u097Fa-zA-Z0-9]', '', w)); ws.append([w, round(t, 3), round(t + d, 3)]); e = w.rstrip('"”’'); t += d + next((P[k] for k in ('...', '।', '?', '!', ',') if e.endswith(k)), P['gap']) + (P['line'] if i == len(W) - 1 else 0)
            out.append(dict(start=round(s0, 3), end=round(ws[-1][2], 3), words=ws))
        return dict(draft=True, duration=round(t, 3), lines=out)
    for l in story['lines']:
        ws = []; s0 = t
        for w in words_of(l): d = .20 + .042 * len(re.sub(r'[^\u0900-\u097Fa-zA-Z0-9]', '', w)); ws.append([w, round(t, 3), round(t + d, 3)]); t += d + (.34 if w.rstrip('"”’').endswith(('...', '…')) else .22 if w.rstrip('"”’')[-1:] in '।?!' else .02)
        out.append(dict(start=round(s0, 3), end=round(ws[-1][2], 3), words=ws)); t += .16
    return dict(draft=True, duration=round(t, 3), lines=out)
def chunks_of(line, tm, colors):
    out = []; i = 0
    for p in parts_of(line):
        ws = p['text'].split(); cur = []; who = p.get('who', 'narrator')
        def flush():
            nonlocal cur
            if cur: out.append(dict(t0=cur[0][1], t1=cur[-1][2], text=' '.join(w[0] for w in cur), who=who, color=colors.get(who, WHITE))); cur = []
        for n, w in enumerate(ws):
            cur.append([w, *tm['words'][i][1:]]); i += 1; L = sum(len(x[0]) + 1 for x in cur); last = w.rstrip('"”’'); left = next((k for k, x in enumerate(ws[n:]) if x.rstrip('"”’').endswith(('...', '…', '।', '?', '!', ','))), len(ws) - n - 1)
            if last.endswith(('...', '…', '।', '?', '!', ',')) or (left != 1 and (L >= 17 or len(cur) >= 3)): flush()
        flush()
    return out
def bare(w): return re.sub(r'[^\w\u0900-\u0963\u0966-\u097F]', '', unicodedata.normalize('NFD', w))
def expand_shot(s, words, line=0):
    """Fills in what a shot leaves open: the moment a word is spoken. words: [word, start, end] of the line, or None for a test picture."""
    D = s['t1'] - s['t0']
    def at(w):
        if words is None: return .5
        for x in words:
            if bare(x[0]) == bare(w): return round((x[1] - s['t0']) / D, 4)
        die(f"line {line}: the word '{w}' is not in this line")
    def go(v):                                                       # [from, to, "word", seconds] becomes [from, to, start, end] in parts of the shot
        if isinstance(v, dict): return {k: go(x) for k, x in v.items()}
        if isinstance(v, list):
            if len(v) in (3, 4) and isinstance(v[2], str) and not isinstance(v[0], (str, list)): a = at(v[2]); return [v[0], v[1], a, round(a + (v[3] if len(v) > 3 else .6) / D, 4)]
            return [go(x) for x in v]
        return v
    for k in ('actors', 'props', 'door', 'inside', 'grab', 'swing', 'prints', 'beat', 'gate', 'dawn', 'tint', 'bonfire', 'gust', 'bone', 'gain', 'lamps'):
        if k in s: s[k] = go(s[k])
    for q in [s['prints']] if isinstance(s.get('prints'), dict) else s.get('prints') or []:
        if isinstance(q.get('at'), str): q['at'] = round(at(q['at']) * D, 3)      # the first footprint falls on this word
    if isinstance(s.get('beat'), dict) and isinstance(s['beat'].get('until'), str): s['beat']['until'] = at(s['beat']['until'])
    return s
def pulses_of(shots):
    """`beat` on a shot: the dhol beats by itself like a heart, dub-dub. {"every": seconds from one double beat to the next, a number or [from, to, start, end], "until": a word or a part of the shot, "loud": 0-1}. It goes on across cuts."""
    def val(v, u):
        if not isinstance(v, list): return v
        a, b = (v[2] if len(v) > 2 else 0), (v[3] if len(v) > 3 else 1); x = min(1, max(0, (u - a) / max(1e-4, b - a))); return v[0] + (v[1] - v[0]) * x * x * (3 - 2 * x)
    out = []; nxt = None
    for s in shots:
        b = s.get('beat')
        if not b: nxt = None; continue
        b = {} if b is True else b; D = s['t1'] - s['t0']; stop = s['t0'] + D * b.get('until', 1); t = max(s['t0'], nxt if nxt is not None else s['t0'] + b.get('first', .12)); k = b.get('power', 1)
        while t < stop - .02:
            u = (t - s['t0']) / D; e = val(b.get('every', .86), u); L = val(b.get('loud', 1), u); out.append([round(t, 3), k, round(L, 3)]); d = t + .25 * min(1.5, max(.8, e / .86))
            if d < stop - .02 and not b.get('single'): out.append([round(d, 3), round(k * .62, 3), round(L, 3)])
            t += e
        nxt = t if stop >= s['t1'] - .001 else None
    return out
def cuts_of(sh, tm, a, b, line):
    """Where the shots of a line begin. `from`: the shot starts exactly when that word is spoken. The other shots share the time between by `share`."""
    fix = {0: a, len(sh): b}
    for m, s in enumerate(sh):
        if m and s.get('from'): fix[m] = max(a, next((w[1] for w in tm['words'] if bare(w[0]) == bare(s['from'])), None) or die(f"line {line}: the word '{s['from']}' is not in this line")) - .05
    k = sorted(fix); out = [a]
    for i, j in zip(k, k[1:]):
        tot = sum(s.get('share', 1) for s in sh[i:j]); t = fix[i]
        for s in sh[i:j]: t += (fix[j] - fix[i]) * s.get('share', 1) / tot; out.append(t)
    if any(y - x < .15 for x, y in zip(out, out[1:])): die(f'line {line}: a shot would be shorter than 0.15 s. Check `from` and `share`.')
    return out
def build_timeline(lib, story, timings):
    colors = {}
    for i in lib.ids():
        p = lib.path(i) if os.path.exists(lib.path(i)) else os.path.join(PRESETS, i, 'character.json'); colors[i] = jload(p).get('caption', WHITE)
    colors.update(story.get('colors', {})); colors['narrator'] = story.get('narrator_color', WHITE); L = timings['lines']
    if len(L) != len(story['lines']): die(f"the voice timing has {len(L)} lines but the story has {len(story['lines'])}. Run align again.")
    gaps = []; add = 0.
    if any(l.get('hold') for l in story['lines']):                   # `hold`: extra seconds after a line. Everything later moves, and the same silence goes into the voice
        timings = json.loads(json.dumps(timings)); L = timings['lines']; raw = [(x['start'], x['end']) for x in L]
        for n, (l, x) in enumerate(zip(story['lines'], L)):
            x['start'] = round(x['start'] + add, 3); x['end'] = round(x['end'] + add, 3); x['words'] = [[w[0], round(w[1] + add, 3), round(w[2] + add, 3), *w[3:]] for w in x['words']]
            if l.get('hold'): gaps.append([round((raw[n][1] + (raw[n + 1][0] if n + 1 < len(L) else timings['duration'])) / 2, 3), l['hold']]); add += l['hold']
        timings['duration'] = round(timings['duration'] + add, 3)
    dur = timings['duration'] + story.get('tail', .6); shots = []; chunks = []; sfx = []; beats = []; hits = []; flashes = []
    for n, (l, tm) in enumerate(zip(story['lines'], L)):
        a = 0 if n == 0 else max(0, tm['start'] - .08); b = L[n + 1]['start'] - .08 if n + 1 < len(L) else dur; ch = chunks_of(l, tm, colors)
        chunks += ch; sh = l['shots']; tot = sum(s.get('share', 1) for s in sh); t = a; cuts = cuts_of(sh, tm, a, b, n + 1) if any(s.get('from') for s in sh) else None
        for m, s in enumerate(sh):
            q = dict(s); t = cuts[m] if cuts else t; q['t0'] = round(t, 4); t = cuts[m + 1] if cuts else t + (b - a) * s.get('share', 1) / tot; q['t1'] = round(t, 4); q['line'] = n + 1; q['name'] = f"{n + 1}{chr(97 + m)}"; expand_shot(q, tm['words'], n + 1); shots.append(q)
            for e in s.get('sfx', []):
                e = dict(name=e) if isinstance(e, str) else dict(e); at = q['t0'] + e.get('at', 0) + e.get('when', 0) * (q['t1'] - q['t0']); at = max(q['t0'], next((w[1] for w in tm['words'] if bare(w[0]) == bare(e['word'])), None) or die(f"line {n + 1}: the word '{e['word']}' is not in this line")) + e.get('at', 0) if e.get('word') else at
                if e['name'] == 'heartbeat': ts = [w[1] for w in tm['words']] if e.get('words') else [at + k * e.get('every', .82) for k in range(e.get('n', 3))]; ts = [x for x in ts if x < dur - .1]; beats += ts; sfx += [dict(name='heartbeat', t=x, gain=e.get('gain', 1)) for x in ts]
                else:
                    sfx.append(dict(name=e['name'], t=at, gain=e.get('gain', 1), dur=e.get('dur', q['t1'] - at)))
                    if e['name'] in ('sting', 'scare', 'boom', 'slam', 'thunder') and e.get('jolt', True): hits.append(at)
                if e.get('flash', e['name'] == 'thunder'): flashes.append(at)
            for v in s.get('actors', []): v.setdefault('id', '')
    for a, b in zip(chunks, chunks[1:]): a['t1'] = min(b['t0'], a['t1'] + .45)
    if chunks: chunks[-1]['t1'] = min(dur, chunks[-1]['t1'] + .7)
    E = story.get('end'); end = dict(t0=dur, q=E['q'], sub=E.get('sub', ''), handle=E.get('handle', '')) if E else None; total = dur + (E.get('hold', 2.8) if E else 0); full = set(); lite = set()
    if E and E.get('back'):                                          # `back`: the end card stands on a dark picture of one shot instead of plain black
        k = dict(shot=E['back']) if isinstance(E['back'], str) else dict(E['back']); end['back'] = dict(shot=k['shot'], light=k.get('light', .25), y=k.get('y', .46), t1=round(total, 3))
        if k['shot'] not in [s['name'] for s in shots]: die(f"end card: there is no shot {k['shot']}")
    for s in shots:
        for a in s.get('actors', []): full.add(a.get('as') or a['id'])
        for c in (s.get('crowd') or {}).get('use', []): lite.add(c)
    if E: sfx.append(dict(name='heartbeat', t=dur + .5, gain=.8))
    return dict(fps=FPS, duration=round(total, 3), shots=shots, chunks=chunks, beats=sorted(beats), hits=hits, flashes=flashes, sfx=sfx, end=end, part=story.get('part', ''), day=story.get('day', ''), recap=dict(text=story['recap'], t1=3, **({'y': story['recapY']} if story.get('recapY') else {})) if story.get('recap') else None, _full=sorted(full), _lite=sorted(lite), **({'pulses': pulses_of(shots)} if any(s.get('beat') for s in shots) else {}), **({'gaps': gaps} if gaps else {}), **({'mix': story['mix']} if story.get('mix') else {}))
def load_story(a, lib):
    p = os.path.abspath(a.story); st = jload(p); d = os.path.dirname(p); st['_dir'] = d; tp = os.path.join(d, 'timings.json'); tm = jload(tp) if os.path.exists(tp) and not getattr(a, 'draft', False) else draft_timings(st)
    if tm.get('draft'): print('  no voice timing yet, using estimated timing')
    return st, tm, build_timeline(lib, st, tm)

# ---------- browser stage ----------
class Stage:
    def __init__(s, job, cache):
        from playwright.sync_api import sync_playwright
        body = json.dumps(job, ensure_ascii=False).encode()
        class H(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a): pass
            def do_GET(self):
                u = self.path.split('?')[0]
                if u == '/favicon.ico': self.send_response(204); self.end_headers(); return
                if u == '/job.json': data, ty = body, 'application/json'
                else:
                    root, rel = (cache, u[6:]) if u.startswith('/mesh/') else (ENGINE, u.lstrip('/') or 'index.html'); f = os.path.normpath(os.path.join(root, rel))
                    if not f.startswith(os.path.normpath(root)) or not os.path.isfile(f): self.send_response(404); self.end_headers(); return
                    data = open(f, 'rb').read(); ty = {'.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2'}.get(os.path.splitext(f)[1], 'application/octet-stream')
                self.send_response(200); self.send_header('Content-Type', ty); self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)
        s.srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.srv.serve_forever, daemon=True).start(); s.pw = sync_playwright().start(); win = platform.system() == 'Windows'; err = None
        base = ['--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-vsync', '--force-color-profile=srgb']; tries = [('chrome', base + (['--use-angle=d3d11'] if win else [])), ('msedge', base + (['--use-angle=d3d11'] if win else []))] if win or platform.system() == 'Darwin' else []; soft = base + ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader']; tries += [(None, soft), ('chrome', soft)]
        for ch, args in tries:
            try: s.b = s.pw.chromium.launch(args=args, **({'channel': ch} if ch else {})); break
            except Exception as e: err = e
        else: die(f'could not open Chrome. Install Google Chrome, or run: python -m playwright install chromium\n{err}')
        s.pg = s.b.new_page(viewport=dict(width=job['width'], height=job['height'])); s.errs = []; s.pg.on('pageerror', lambda e: s.errs.append(str(e))); s.pg.on('console', lambda m: s.errs.append(m.text) if m.type == 'error' else None); s.pg.goto(f'http://127.0.0.1:{s.srv.server_port}/index.html')
        t = time.time()
        while not s.pg.evaluate('window.ready===1'):
            if s.errs or time.time() - t > 240: m = '; '.join(s.errs[:3]) or 'the stage took too long to load'; s.close(); die('stage error: ' + m[:900])
            time.sleep(.15)
        s.gpu = s.pg.evaluate('window.gpu')
    def frame(s, t, q=.92):
        n = len(s.errs); d = s.pg.evaluate('([t,q])=>shot(t,q)', [t, q]); bad = [e for e in s.errs[n:] if 'favicon' not in e]
        if bad: print('  warning:', bad[0][:500])
        return base64.b64decode(d.split(',')[1])
    def close(s):
        try: s.b.close(); s.pw.stop()
        except Exception: pass
        s.srv.shutdown()

def sheet_image(frames, labels, out, cols, th=460):
    import io; from PIL import Image, ImageDraw, ImageFont
    ims = [Image.open(io.BytesIO(f)).convert('RGB') for f in frames]; tw = round(ims[0].width * th / ims[0].height); rows = math.ceil(len(ims) / cols); S = Image.new('RGB', (cols * (tw + 8) + 8, rows * (th + 34) + 8), '#15161a'); d = ImageDraw.Draw(S)
    try: f = ImageFont.load_default(size=17)
    except TypeError: f = ImageFont.load_default()
    for i, (m, l) in enumerate(zip(ims, labels)): x, y = 8 + (i % cols) * (tw + 8), 8 + (i // cols) * (th + 34); S.paste(m.resize((tw, th), Image.LANCZOS), (x, y)); d.text((x + 4, y + th + 6), l, fill='#e8e8e8', font=f)
    S.save(out, quality=90)

# ---------- commands ----------
def cmd_setup(a, lib):
    ok = True; print('Python', sys.version.split()[0]); need = dict(numpy='numpy', skimage='scikit-image', PIL='pillow', playwright='playwright', faster_whisper='faster-whisper')
    for m, p in need.items():
        try: __import__(m); print(f'  {p}: ok')
        except Exception:
            if not a.install: print(f'  {p}: missing'); ok = False; continue
            r = subprocess.run([sys.executable, '-m', 'pip', 'install', p]); ok &= r.returncode == 0
    for t in ('ffmpeg', 'ffprobe'):
        if shutil.which(t): print(f'  {t}: ok')
        else: print(f'  {t}: missing' + (' (Windows: winget install Gyan.FFmpeg, then open a new terminal. Mac: brew install ffmpeg. Linux: sudo apt install ffmpeg)' if t == 'ffmpeg' else '')); ok = False
    if not ok: print('NOT READY. Run: python scripts/horror3d.py setup --install'); sys.exit(1)
    import importlib; importlib.invalidate_caches(); import sound; miss = [n for n in sound.FILES if not sound.find(n)]; print('  sounds:', 'ok' if not miss else 'missing ' + ', '.join(miss)); ok &= not miss
    if ok:
        tl = sheet_timeline('sample-postman', lib.get('sample-postman', adopt=False)); g = Stage(dict(width=180, height=320, timeline=dict(shots=[dict(t0=0, t1=1, set='black', actors=[], cam=dict(on=[0, 5, 0]))], chunks=[], beats=[], hits=[], flashes=[], end=None), cast={}, shared={}), lib.cache); g.frame(.5); print('  picture engine: ok,', g.gpu); soft = re.search('swiftshader|basic render|llvmpipe', g.gpu, re.I); g.close()
        if soft: print('  note: no graphics chip in use, so rendering will be slow')
    print('READY' if ok else 'NOT READY. Run: python scripts/horror3d.py setup --install'); sys.exit(0 if ok else 1)
def cmd_characters(a, lib):
    for i in lib.ids():
        mine = os.path.exists(lib.path(i)); d = jload(lib.path(i) if mine else os.path.join(PRESETS, i, 'character.json')); print(f"{i:22s} {d.get('status', 'draft') if mine else 'starter':9s} {d.get('name', '')} - {d.get('about', '')}" + (f"  [used in: {', '.join(d['used_in'])}]" if d.get('used_in') else ''))
def cmd_new(a, lib):
    if not re.fullmatch(r'[a-z0-9-]+', a.id): die('use small letters, numbers and - in the id')
    if os.path.exists(lib.path(a.id)): die(f'{a.id} already exists')
    d = lib.get(a.base, adopt=False); d = {k: v for k, v in d.items() if k not in ('locked', 'used_in')}; d.update(id=a.id, status='draft', based_on=a.base); jsave(lib.path(a.id), d); print('Edit this file, then run sheet:', lib.path(a.id))
def sheet_timeline(i, d):
    N = i; base = dict(set='black', light='ghost' if d.get('face', {}).get('dead') else 'fire', fx=['clear']); sh = []
    if d.get('kind') == 'horse': cams = [(dict(size=9, angle='front', move='still'), {}), (dict(size=16, angle='side', move='still', part='chest'), {}), (dict(size=17, angle='left', move='still'), {})]; labels = ['front', 'side', 'three quarter']
    else:
        cams = [(dict(size='close', angle='front'), dict(mood='dead' if d.get('face', {}).get('dead') else 'calm')), (dict(size='close', angle='left'), {}), (dict(size='close', angle='side'), dict(look='away')), (dict(size='close', angle='front'), dict(mood='hollow' if d.get('face', {}).get('dead') else 'terror')), (dict(size='close', angle='right'), dict(mood='dead' if d.get('face', {}).get('dead') else 'sad')), (dict(size=14.5, angle='front'), dict(pose='idle')), (dict(size=14.5, angle='left'), dict(pose='claw' if d.get('face', {}).get('dead') else 'hold')), (dict(size=14.5, angle='back'), {})]; labels = ['front', 'left', 'side', 'mouth open' if d.get('face', {}).get('dead') else 'terror', 'right', 'full', 'pose', 'back']
        if d.get('body', {}).get('type') == 'none': cams, labels = cams[:5], labels[:5]
    for n, (c, p) in enumerate(cams): sh.append(dict(t0=n, t1=n + 1, **base, actors=[dict(id=N, blink=False, at=[0, 2], **p)], cam=dict(on=N, **{'move': 'still', **c})))
    return dict(shots=sh, chunks=[], beats=[], hits=[], flashes=[], end=None, _full=[N], _lite=[], labels=labels)
def cmd_sheet(a, lib):
    for i in a.id:
        d = lib.get(i); tl = sheet_timeline(i, d); g = Stage(make_job(lib, tl, [i], [], 540, 960), lib.cache); fr = [g.frame(n + .5) for n in range(len(tl['shots']))]; g.close(); o = os.path.join(lib.dir, i, 'sheet.jpg'); sheet_image(fr, tl['labels'], o, 4 if len(fr) > 5 else len(fr)); print('Character sheet:', o)
def cmd_approve(a, lib):
    for i in a.id: d = lib.get(i); d['status'] = 'approved'; d['locked'] = lib.lock(d); jsave(lib.path(i), d); print(f'{i}: approved and locked')
def story_stage(a, lib, st, tl, w, h, loud=None):
    g = Stage(make_job(lib, tl, sorted(set(tl['_full']) | set(tl['_lite'])), tl['_lite'], w, h, loud), lib.cache); return g
def cmd_storyboard(a, lib):
    st, tm, tl = load_story(a, lib); pick = set(a.only.split(',')) if a.only else None; sh = [s for s in tl['shots'] if not pick or s['name'] in pick or str(s['line']) in pick]; g = story_stage(a, lib, st, tl, 540, 960); fr = []; lb = []
    for s in sh:
        for u in ([.12, .5, .92] if a.three else [a.at]): fr.append(g.frame(s['t0'] + (s['t1'] - s['t0']) * u)); lb.append(f"{s['name']}  {s['t0']:.1f}-{s['t1']:.1f}s")
    if tl['end'] and not pick: fr.append(g.frame(tl['end']['t0'] + 1.6)); lb.append('end card')
    g.close(); per = a.cols * 3; outs = []
    for n in range(0, len(fr), per): o = os.path.join(st['_dir'], f"storyboard{'-check' if pick else ''}-{n // per + 1}.jpg"); sheet_image(fr[n:n + per], lb[n:n + per], o, a.cols); outs.append(o)
    print(f"{len(sh)} shots, {tl['duration']:.1f} s in total"); [print('Storyboard:', o) for o in outs]
def cmd_align(a, lib):
    import align; st = jload(a.story); d = os.path.dirname(os.path.abspath(a.story)); v = a.voice or os.path.join(d, 'voice.mp3')
    if not os.path.exists(v): die(f'voice file not found: {v}')
    tm = align.align(v, [words_of(l) for l in st['lines']], a.model, st.get('language', 'hi')); jsave(os.path.join(d, 'timings.json'), tm); bad = [n + 1 for n, l in enumerate(tm['lines']) if l['match'] < .5]; print(f"Voice {tm['duration']:.1f} s. Timing saved." + (f' Listen to these lines, they were hard to match: {bad}' if bad else ' Every line matched.'))
def render(a, lib, w, h, fps, out, crf):
    import sound; st, tm, tl = load_story(a, lib); d = st['_dir']; voice = os.path.join(d, 'voice.mp3'); voice = voice if os.path.exists(voice) and not tm.get('draft') else None; lim = st.get('max_seconds', 60)
    if tl['duration'] >= lim: print(f"  WARNING: {tl['duration']:.1f} s is over the {lim} s limit")
    wk = os.path.join(d, '.work'); os.makedirs(wk, exist_ok=True); wav = os.path.join(wk, 'mix.wav'); loud = sound.mix(tl, voice, wav, FPS); g = story_stage(a, lib, st, tl, w, h, loud); print('  graphics:', g.gpu); N = int(round(tl['duration'] * fps)); per = fps * 4; key = hashlib.sha1((json.dumps(g_job_key(tl, lib)) + f'{w}{h}{fps}{crf}m10').encode()).hexdigest()[:10]; segs = []; t0 = time.time(); done = 0
    for n in range(0, N, per):
        f = os.path.join(wk, f'seg-{key}-{n:05d}.mp4'); segs.append(f)
        if os.path.exists(f): done += min(per, N - n); continue
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', str(crf), '-maxrate', '10M' if h > 1000 else '3M', '-bufsize', '12M' if h > 1000 else '6M', '-pix_fmt', 'yuv420p', '-r', str(fps), f + '.part.mp4'], stdin=subprocess.PIPE)
        for i in range(n, min(N, n + per)): p.stdin.write(g.frame(i / fps, .95))
        p.stdin.close()
        if p.wait(): die('ffmpeg could not save the video part')
        os.replace(f + '.part.mp4', f); k = n + per - done; el = time.time() - t0; print(f'  {min(N, n + per)}/{N} pictures, about {max(0, el / max(1, k) * (N - n - per)) / 60:.1f} min left', flush=True)
    g.close(); ls = os.path.join(wk, 'list.txt'); open(ls, 'w', encoding='utf-8').write(''.join(f"file '{os.path.basename(s)}'\n" for s in segs)); os.makedirs(os.path.dirname(out), exist_ok=True)
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', ls, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]); print('Saved:', out); return st, tl
def g_job_key(tl, lib): return [{k: v for k, v in tl.items() if k != 'mix'}, [jload(lib.path(i)) for i in sorted(set(tl['_full']) | set(tl['_lite']))], [os.path.getmtime(os.path.join(ENGINE, f)) for f in ('stage.js', 'actor.js', 'village.js', 'more.js')]]
def cmd_preview(a, lib): st = jload(a.story); render(a, lib, 540, 960, 12, os.path.join(os.path.dirname(os.path.abspath(a.story)), 'preview.mp4'), 23)
def cmd_render(a, lib):
    st = jload(a.story); d = os.path.dirname(os.path.abspath(a.story))
    if not os.path.exists(os.path.join(d, 'timings.json')) and not a.draft: die('no voice timing. Make the voice, then run align. (Use --draft to render without a voice.)')
    out = os.path.join(d, 'final', re.sub(r'[^A-Za-z0-9 ._-]', '', st.get('file_name') or st['id']) + '.mp4'); st, tl = render(a, lib, 1080, 1920, FPS, out, 18)
    for i in sorted(set(tl['_full']) | set(tl['_lite'])): lib.used(i, st['id'])
    check(out, st.get('max_seconds', 60))
def check(p, lim=60):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration,size', '-of', 'json', p], capture_output=True, text=True).stdout; j = json.loads(r); v = [s for s in j['streams'] if s['codec_type'] == 'video'][0]; dur = float(j['format']['duration']); mb = int(j['format']['size']) / 1e6; e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-vf', 'blackdetect=d=0.4:pix_th=0.05,freezedetect=n=0.0003:d=0.8', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    lu = re.findall(r'I:\s+(-?[\d.]+) LUFS', e); pk = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e); fz = [float(x) for x in re.findall(r'freeze_start: ([\d.]+)', e)]; rows = [('size', f"{v['width']}x{v['height']}", (v['width'], v['height']) == (1080, 1920)), ('length', f'{dur:.1f} s', dur < lim), ('file', f'{mb:.0f} MB', mb < 100), ('sound', f"{lu[-1] if lu else '?'} LUFS, peak {pk[-1] if pk else '?'}", bool(lu) and -16.5 < float(lu[-1]) < -12 and float(pk[-1]) < -.5), ('frozen parts', str([x for x in fz if x < dur - 3.5] or 'none'), not [x for x in fz if x < dur - 3.5])]
    if any(s['codec_type'] == 'audio' for s in j['streams']): import sound; rows += sound.phone_test(p)
    for n, t, ok in rows: print(f"  {'ok ' if ok else 'FIX'} {n}: {t}")
def cmd_check(a, lib): check(a.file)
def main():
    ap = argparse.ArgumentParser(description=__doc__); ap.add_argument('--work', default='.'); sp = ap.add_subparsers(dest='c', required=True); q = sp.add_parser('setup', help='check everything'); q.add_argument('--install', action='store_true'); sp.add_parser('characters', help='list the library')
    q = sp.add_parser('new-character', help='start a new character or a new look'); q.add_argument('--id', required=True); q.add_argument('--from', dest='base', required=True); q = sp.add_parser('sheet', help='picture of a character from all sides'); q.add_argument('id', nargs='+'); q = sp.add_parser('approve', help='lock a character so it never changes'); q.add_argument('id', nargs='+')
    q = sp.add_parser('storyboard', help='one picture per shot'); q.add_argument('story'); q.add_argument('--only', help='lines or shots, like 3,5b'); q.add_argument('--three', action='store_true', help='start, middle and end of each shot'); q.add_argument('--at', type=float, default=.55); q.add_argument('--cols', type=int, default=6); q.add_argument('--draft', action='store_true')
    q = sp.add_parser('align', help='match the voice to the script'); q.add_argument('story'); q.add_argument('--voice'); q.add_argument('--model', default='small'); q = sp.add_parser('preview', help='small quick video'); q.add_argument('story'); q.add_argument('--draft', action='store_true'); q = sp.add_parser('render', help='final 1080x1920 video'); q.add_argument('story'); q.add_argument('--draft', action='store_true'); q = sp.add_parser('check', help='check a finished video'); q.add_argument('file')
    a = ap.parse_args(); lib = Library(os.path.abspath(a.work)); os.environ['HORROR_SOUNDS'] = os.path.join(os.path.abspath(a.work), 'sounds'); dict(setup=cmd_setup, characters=cmd_characters, sheet=cmd_sheet, approve=cmd_approve, storyboard=cmd_storyboard, align=cmd_align, preview=cmd_preview, render=cmd_render, check=cmd_check, **{'new-character': cmd_new})[a.c](a, lib)
if __name__ == '__main__': main()
