"""Builds the whole soundtrack: places, heartbeats, dhol, scares, voice. Sounds from ../sounds (or the user's own in <workspace>/sounds) on top, the deep sounds made from code quietly underneath for headphones.
Every background must also be heard on a phone, which plays almost nothing below 500 Hz: phone_loss() measures that and `horror3d.py check` tests it."""
import json, os, re, subprocess, wave
import numpy as np
SR = 48000
def rng(s): return np.random.default_rng(s)
def lp(x, k):
    k = max(3, int(k)); w = np.hanning(k); w /= w.sum(); n = len(x)
    if k < 200 or n < k: return np.convolve(x, w, 'same')
    N = 1 << (n + k).bit_length(); i = (k - 1) // 2; return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(w, N), N)[i:i + n]      # the same result, much quicker for long sounds
def hp(x, k): return x - lp(x, k)
def t_(d): return np.arange(int(d * SR)) / SR
def env(q, a, d): return np.clip(q / a, 0, 1) * np.exp(-np.maximum(q - a, 0) * d)
# ---------- the recordings ----------
SOUNDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds'); FILES = 'kuan haveli aangan heartbeat run door pulley anklets breath scare gasp bangles rain giggle'.split(); OWN = os.environ.get('HORROR_SOUNDS'); UNDER = .35; _kept = {}      # UNDER: how loud the old deep sounds stay
def find(name):
    """The user's own sound file wins over the one that comes with the skill."""
    return next((p for d in (OWN, SOUNDS) if d for p in [os.path.join(d, name + '.mp3')] if os.path.exists(p)), None)
def load(p):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(x, np.float32).astype(float)
def clip(name, level=1., trim=True):
    """One recording. level = loudness of its strongest tenth of a second. trim: starts exactly when the sound starts. None if the file is missing."""
    k = name, trim
    if k not in _kept:
        p = find(name); x = load(p) if p else np.zeros(0)
        if not len(x): print('  sound file missing:', name + '.mp3, using the old sound')
        else:
            w = int(.1 * SR); c = np.cumsum(np.pad(x * x, w)); x = x / np.sqrt((c[w:] - c[:-w]).max() / w)
            if trim: e = np.sqrt(np.maximum(0, smooth(x * x, SR * .01))); i = max(0, int(np.argmax(e > .06)) - int(.012 * SR)); x = x[i:] * np.clip(np.arange(len(x) - i) / (.006 * SR), 0, 1)
        _kept[k] = x
    x = _kept[k]; return x * level if len(x) else None
def some(name, level): x = clip(name, level); return np.zeros(SR // 2) if x is None else x
def loop(name, d, at=0, lo=0, hi=0):
    """A background recording for d seconds. The end melts into the start, loud moments are held back a little, and it goes on from where the film is (at). lo, hi: keep only this part of it."""
    k = name, 'loop', lo, hi
    if k not in _kept:
        x = clip(name, 1., False)
        if x is None: return None
        if lo or hi: x = cut(x, lo, hi)
        e = np.sqrt(np.maximum(0, smooth(x * x, SR * .5))); x = x * (e / e.mean() + .05) ** -.45; m = int(.25 * SR); u = np.sin(np.linspace(0, np.pi / 2, m)); x[:m] = x[:m] * u + x[-m:] * u[::-1]; x = x[:-m]; _kept[k] = x / x.std()
    x = _kept[k]; i = int(at * SR) % len(x); return np.resize(np.roll(x, -i), int(d * SR))
def cut(x, lo=0, hi=0):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones(len(f))
    if lo: g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 8)
    if hi: g *= 1 / (1 + (f / hi) ** 8)
    return np.fft.irfft(F * g, len(x))
def band(n, lo, hi, s): x = cut(rng(s).standard_normal(n), lo, hi); return x / x.std()
def edge(x, k): return band(len(x), 600, 1900, 22) * smooth(np.abs(x), SR * .02) * k      # the part of a deep sound that a phone can play: rough air that follows it
def over(a, b): n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
def smooth(x, k):                                                   # like lp, but quick for long sounds (the ends join, as in a loop)
    k = max(3, int(k)); w = np.hanning(k); g = np.zeros(max(len(x), k)); g[:k] = w / w.sum(); return np.fft.irfft(np.fft.rfft(x, len(g)) * np.fft.rfft(np.roll(g, -(k // 2))), len(g))[:len(x)]
def phone_loss(x, cut_at=500):
    """How many dB a sound loses on a phone speaker: everything below 500 Hz is removed."""
    F = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); return float(10 * np.log10((F.sum() + 1e-12) / (F[f >= cut_at].sum() + 1e-12)))
PHONE = 10                                                           # a background may lose this many dB on a phone, no more
def phone_test(video):
    """The phone test for a finished video: every place's background, the heartbeat, and the video's own sound between the words. Returns rows for `check`."""
    r = {k: phone_loss(bed(k, 12, 3)) for k in PLACES}; r['heartbeat'] = phone_loss(heartbeat()); rows = [('phone, backgrounds', ', '.join(f'{k} {v:.0f}' for k, v in r.items()) + f' dB lost, {PHONE} allowed', max(r.values()) <= PHONE)]
    x = load(video); w = SR // 10; n = len(x) // w; F = np.fft.rfft(x); F[np.fft.rfftfreq(len(x), 1 / SR) < 500] = 0; e, h = (((y[:n * w].reshape(n, w)) ** 2).mean(1) for y in (x, np.fft.irfft(F, len(x)))); top = np.percentile(e, 95) if n else 0; q = (e < top / 8) & (e > 1e-6)      # the parts without voice or scares
    v = [(float(10 * np.log10(e[a:a + 50][q[a:a + 50]].sum() / (h[a:a + 50][q[a:a + 50]].sum() + 1e-12))), a // 10) for a in range(0, n, 50) if q[a:a + 50].sum() >= 3]      # every 5 seconds by itself, so one deep place cannot hide
    if not v: return rows + [('phone, this video', 'no quiet part to measure', True)]
    w, at = max(v); return rows + [('phone, this video', f'the sound between the words loses {w:.0f} dB at the worst place (from {at} s), {PHONE} allowed', w <= PHONE)]
# ---------- one-shot sounds: each returns a mono array ----------
def _heartbeat(d=0, s=0):
    q = t_(.75); th = lambda at, f, g: g * np.sin(2 * np.pi * (f * (q - at) - 26 * (q - at) ** 2)) * np.exp(-np.maximum(q - at, 0) * 15) * (q >= at) * np.clip((q - at) / .004, 0, 1); return 1.05 * (th(0, 62, 1) + .35 * th(0, 122, 1) + .72 * th(.17, 54, 1) + .2 * th(.17, 104, 1))
def _boom(d=0, s=0): q = t_(2.6); return .95 * np.sin(2 * np.pi * (52 * q - 6 * q * q)) * np.exp(-q * 1.9) + lp(rng(1).standard_normal(len(q)), 14) * .8 * np.exp(-q * 15)
def _sting(d=0, s=0):
    q = t_(2.8); st = sum(np.sin(2 * np.pi * f * q * (1 + .0016 * np.sin(2 * np.pi * 5.2 * q + i)) + i) + .4 * np.sin(4 * np.pi * f * q + i) for i, f in enumerate((311, 330, 466, 494, 699, 739))); return np.pad(_boom(), (0, len(q) - len(_boom())))[:len(q)] * .8 + st * .055 * env(q, .015, 1.25)
def slam(d=0, s=0): q = t_(.9); return lp(rng(3).standard_normal(len(q)), 7) * 1.4 * np.exp(-q * 22) + .9 * np.sin(2 * np.pi * (85 * q - 40 * q * q)) * np.exp(-q * 9)
def whoosh(d=0, s=0): q = t_(.8); return hp(lp(rng(4).standard_normal(len(q)), 26), 400) * np.sin(np.pi * q / .8) ** 3 * 1.5
def riser(d=2, s=0): q = t_(max(.6, d)); u = q / q[-1]; return (np.sin(2 * np.pi * np.cumsum(70 + 420 * u ** 2.4) / SR) * .16 + np.sin(2 * np.pi * np.cumsum(74 + 455 * u ** 2.4) / SR) * .16 + lp(rng(5).standard_normal(len(q)), 40) * .8) * u ** 2.2
def _breath(d=0, s=0): q = t_(1.5); n = hp(lp(rng(6).standard_normal(len(q)), 12), 120); return n * (np.sin(np.pi * np.clip(q / .6, 0, 1)) ** 2 + .7 * np.sin(np.pi * np.clip((q - .75) / .7, 0, 1)) ** 2) * .5
def bone(d=0, s=0):
    q = t_(1.0); o = np.zeros(len(q)); r = rng(7)
    for _ in range(17): i = int(r.uniform(0, .72) * SR); m = int(.03 * SR); o[i:i + m] += lp(r.standard_normal(m), r.integers(3, 9)) * np.exp(-np.arange(m) / (m / 6)) * r.uniform(.5, 1.5)
    return o
def ghungroo(d=2, s=0):
    q = t_(max(.5, d)); o = np.zeros(len(q)); r = rng(8 + s)
    for k in np.arange(0, d, .294):
        for _ in range(9): i = int((k + r.uniform(0, .07)) * SR); m = min(int(.25 * SR), len(q) - i); f = r.uniform(3600, 6400); u = np.arange(max(0, m)) / SR; o[i:i + max(0, m)] += np.sin(2 * np.pi * f * u) * np.exp(-u * 26) * .035
    return o
def _dhol(d=2, s=0, bpm=1.):
    """Two-headed drum loop. Low beat, high answer. Same speed as the drummer's hands."""
    n = int(max(.3, d) * SR); o = np.zeros(n + SR); r = rng(9); step = 1 / 3.4 / bpm / 2
    lo = lambda q: np.sin(2 * np.pi * (88 * q - 70 * q * q * (q < .25) - 4 * (q >= .25))) * np.exp(-q * 9) * .95 + lp(r.standard_normal(len(q)), 9) * np.exp(-q * 60) * .5; hi = lambda q: (np.sin(2 * np.pi * 318 * q) * .5 + np.sin(2 * np.pi * 477 * q) * .3) * np.exp(-q * 26) + lp(r.standard_normal(len(q)), 3) * np.exp(-q * 75) * .45
    for k in range(int(d / step)):
        m = k % 8; g = (1, .35, .75, .55, .95, .4, .8, .65)[m]; q = t_(.5); x = (lo if m in (0, 3, 4, 6) else hi)(q) * g * r.uniform(.9, 1.05); i = int((k * step + r.uniform(0, .006)) * SR); o[i:i + len(x)] += x[:len(o) - i]
    return o[:n] * .62
def shehnai(d=3, s=0):
    q = t_(max(.6, d)); notes = (293.7, 311.1, 370, 311.1, 293.7, 277.2, 293.7, 233.1); f = np.zeros(len(q)); st = .62
    for i in range(len(q) // int(st * SR) + 1): f[int(i * st * SR):int((i + 1) * st * SR)] = notes[i % 8]
    f = lp(f, 2400) * (1 + .009 * np.sin(2 * np.pi * 5.6 * q)) * (1 - .02 * q / max(1, q[-1])); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k ** .8 for k in range(1, 9)); return hp(x, 160) * .05 * np.clip(q / .15, 0, 1) * np.clip((q[-1] - q) / .2, 0, 1)
def whispers(d=2, s=0):
    q = t_(max(.6, d)); r = rng(10); o = np.zeros(len(q))
    for v in range(4): n = hp(lp(r.standard_normal(len(q)), 5 + 2 * v), 30); a = np.clip(lp(r.standard_normal(len(q)), 4300) * 34, 0, 1); o += n * a * .30
    return o * np.clip(q / .2, 0, 1) * np.clip((q[-1] - q) / .3, 0, 1)
def _steps(d=2, s=0):
    q = t_(max(.4, d)); o = np.zeros(len(q)); r = rng(11)
    for k in np.arange(0, d, .27): i = int(k * SR); m = min(int(.12 * SR), len(q) - i); u = np.arange(max(0, m)) / SR; o[i:i + max(0, m)] += (lp(r.standard_normal(max(1, m)), 9)[:max(0, m)] * .8 + np.sin(2 * np.pi * 90 * u) * .7) * np.exp(-u * 34)
    return o
def _thunder(d=0, s=0): q = t_(3.2); return lp(rng(12).standard_normal(len(q)), 90) * 3.2 * env(q, .03, 1.2)
def _creak(d=0, s=0): q = t_(1.3); f = 140 + 60 * np.sin(2 * np.pi * .9 * q) + 25 * lp(rng(13).standard_normal(len(q)), 900) * 20; return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * lp(rng(14).standard_normal(len(q)), 20) * 2 * np.sin(np.pi * q / 1.3)
def bell(d=0, s=0): q = t_(3.2); return sum(np.sin(2 * np.pi * f * q) * np.exp(-q * k) * g for f, k, g in ((523, 1.1, .3), (1046, 1.6, .2), (1430, 2.4, .16), (2110, 3.4, .1), (260, .8, .25)))
def drop(d=0, s=0): q = t_(.35); return np.sin(2 * np.pi * (700 * q + 1500 * q * q)) * np.exp(-q * 22) * .5
def _swell(d=2, s=0): q = t_(max(.6, d)); return sum(np.sin(2 * np.pi * f * q + i) for i, f in enumerate((73.4, 77.8, 110, 116.5))) * .10 * np.sin(np.pi * np.clip(q / q[-1], 0, 1)) ** 1.5
# ---------- the same moments with real recordings on top, and the deep ones kept quietly underneath ----------
def dhol(d=2, s=0): x = _dhol(d); return x + edge(x, .36)
def thump(d=0, s=0):                                              # one deep stroke on the dhol, for a drum that beats like a heart
    q = t_(.85); r = rng(15); x = np.sin(2 * np.pi * (92 * q - 70 * q * q * (q < .25) - 4 * (q >= .25))) * np.exp(-q * 7.5) * .95 + lp(r.standard_normal(len(q)), 9) * np.exp(-q * 55) * .55; sk = np.sin(2 * np.pi * (640 * q - 500 * q * q)) * np.exp(-q * 34) * .22 + band(len(q), 520, 1500, 16) * np.exp(-q * 26) * .20; return (x * .62 + sk + edge(x, .30)) * np.clip(q / .002, 0, 1)
def boom(d=0, s=0): x = _boom(); return x + edge(x, .42)
def thunder(d=0, s=0): x = _thunder(); return x + edge(x, .30)
def swell(d=2, s=0): x = _swell(d); return x + edge(x, .55)
def heartbeat(d=0, s=0):                                             # one double beat of the recording, plus a soft knock that a phone can play
    x = clip('heartbeat', .42, trim=False); o = _heartbeat()
    if x is None: return o + edge(o, .3)
    q = t_(.75); y = np.zeros(len(q))
    for a, b, at in ((1.185, 1.41, 0), (1.43, 1.93, .18)): c = x[int(a * SR):int(b * SR)]; m = len(c); u = np.arange(m) / SR; c = c * np.clip(u / .006, 0, 1) * np.clip((u[-1] - u) / .05, 0, 1); i = int(at * SR); y[i:i + m] += c[:len(y) - i]
    for at, g in ((.012, 1.), (.192, .62)): v = np.maximum(q - at, 0); y += (q >= at) * g * .52 * np.clip(v / .003, 0, 1) * ((np.sin(2 * np.pi * (760 * v - 1500 * v * v)) + .4 * np.sin(2 * np.pi * 1130 * v)) * np.exp(-v * 42) + band(len(q), 550, 1500, 21) * .8 * np.exp(-v * 34))
    return y + o * UNDER
def sting(d=0, s=0): x = clip('scare', .50); o = _sting(); return o if x is None else over(o * UNDER, x)
def creak(d=0, s=0): x = clip('door', .34); o = _creak(); return o if x is None else over(o * .12, x)
def breath(d=0, s=0): x = clip('breath', .13); return _breath() if x is None else x
def steps(d=2, s=0):                                                 # someone running on dry earth, for as long as the shot lasts. Each step also has a low thud
    x = clip('run', .25)
    if x is None: return _steps(d)
    x = np.tile(x, int(max(.4, d) * SR / len(x)) + 1)[:int(max(.4, d) * SR)]; q = np.arange(len(x)) / SR; return (x + np.sin(2 * np.pi * 85 * q) * smooth(np.abs(x), SR * .03) * UNDER) * np.clip((q[-1] - q) / .12, 0, 1)
def pulley(d=0, s=0): return some('pulley', .16)
def gasp(d=0, s=0): return some('gasp', .24)
def bangles(d=0, s=0): return some('bangles', .15)
def giggle(d=0, s=0): return some('giggle', .20)                     # a small child laughs softly in the dark
def anklets(d=3, s=0): x = some('anklets', .11); x = np.tile(x, int(max(.5, d) * SR / len(x)) + 1)[:int(max(.5, d) * SR)]; q = np.arange(len(x)) / SR; return x * np.clip((q[-1] - q) / .15, 0, 1)
FX = dict(heartbeat=heartbeat, boom=boom, sting=sting, scare=sting, door=creak, pulley=pulley, run=steps, anklets=anklets, gasp=gasp, bangles=bangles, giggle=giggle, slam=slam, whoosh=whoosh, riser=riser, breath=breath, bone=bone, ghungroo=ghungroo, dhol=dhol, shehnai=shehnai, whispers=whispers, steps=steps, thunder=thunder, creak=creak, bell=bell, drop=drop, swell=swell, thump=thump)
LONG = {'riser', 'ghungroo', 'dhol', 'shehnai', 'whispers', 'steps', 'swell', 'run', 'anklets'}      # these last as long as the shot
# ---------- the sound of each place ----------
def _bed(kind, d, s=1):
    q = t_(d); n = len(q); r = rng(s); wind = lp(r.standard_normal(n), 230) * .40 * (.6 + .4 * np.sin(2 * np.pi * .23 * q + 1)); drone = .085 * (np.sin(2 * np.pi * 46 * q) + .7 * np.sin(2 * np.pi * 46.6 * q) + .35 * np.sin(2 * np.pi * 69.3 * q)) * (.7 + .3 * np.sin(2 * np.pi * .19 * q)); o = drone + wind * (1.5 if kind in ('bridge', 'banyan', 'haveli') else 1.2 if kind == 'kuan' else .8 if kind != 'room' else .35)
    if kind in ('maidan', 'room'):
        c = np.zeros(n + 2000)
        for _ in range(int(d * (8 if kind == 'maidan' else 3))): i = r.integers(0, n); m = r.integers(100, 800); c[i:i + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (m / 5)) * r.uniform(.015, .085)
        o = o + c[:n]
    if kind in ('lane', 'banyan', 'maidan', 'kuan', 'aangan'): o = o + np.sin(2 * np.pi * 4100 * q) * (np.sin(2 * np.pi * 17 * q) > .3) * (np.sin(2 * np.pi * .8 * q) > -.2) * .0055
    if kind == 'bridge': o = o + hp(lp(r.standard_normal(n), 60), 900) * .55 * (.7 + .3 * np.sin(2 * np.pi * .4 * q))
    return o
PLACES = ('rain', 'maidan', 'bridge', 'lane', 'room', 'banyan', 'kuan', 'haveli', 'aangan', 'black')
def bed(kind, d, s=1, at=0):
    """The background of a place: a real recording that a phone can play, with the old deep wind and drone quietly underneath. at: where in the film it starts."""
    L = lambda n, g, lo=0, hi=0: (lambda x: 0 if x is None else x * g)(loop(n, d, at, lo, hi)); old = _bed(kind, d, s); q = t_(d); n = len(q)
    if kind == 'kuan':
        o = L('kuan', .043); c = clip('pulley', 1.)
        if c is not None:                                            # the rope creaks slowly, never twice the same
            for k in range(int(at // 5.5), int((at + d) // 5.5) + 1): r = rng(40 + k); sp = r.uniform(.72, .92); y = np.interp(np.arange(0, len(c), sp), np.arange(len(c)), c) * r.uniform(.045, .07); i = int((k * 5.5 + r.uniform(.6, 1.6) - at) * SR); a = max(0, i); y = y[a - i:][:max(0, n - a)]; o = o + np.pad(y, (a, n - a - len(y))) if a < n and len(y) else o
    elif kind == 'haveli': o = L('haveli', .058)
    elif kind == 'rain': o = L('rain', .046)
    elif kind == 'aangan': o = L('aangan', .046)
    elif kind == 'lane': o = L('aangan', .034) + L('kuan', .024, 0, 2600)
    elif kind == 'banyan': o = L('kuan', .042) + L('haveli', .016, 300, 1500)
    elif kind == 'bridge': o = cut(rng(31).standard_normal(n), 550, 2600) * .11 * (.75 + .25 * np.sin(2 * np.pi * .4 * q)) + L('kuan', .018)      # the river
    elif kind == 'maidan': o = _fire(d, 8, 3) + L('aangan', .026)
    elif kind == 'room': o = _fire(d, 3, 4) * .8 + L('kuan', .026, 500, 2200) + L('aangan', .010)
    else: o = L('kuan', .040, 550, 2200)                             # nowhere: only air
    return old * UNDER + o
def _fire(d, k, s):
    n = int(d * SR); r = rng(s + 50); c = np.zeros(n + 4000)
    for _ in range(int(d * k * 1.6)): i = r.integers(0, n); m = r.integers(120, 1400); c[i:i + m] += lp(r.standard_normal(m), r.integers(3, 14)) * np.exp(-np.arange(m) / (m / 5)) * r.uniform(.05, .26) ** 1.2
    return c[:n] + cut(r.standard_normal(n), 550, 2400) * .045 * (.7 + .3 * np.sin(2 * np.pi * .7 * np.arange(n) / SR))
def mix(tl, voice, out, fps=24):
    n = int((tl['duration'] + .05) * SR); amb = np.zeros(n); fx = np.zeros(n); r = 0
    def add(b, at, x, g=1.):
        i = max(0, int(at * SR)); x = x[:max(0, n - i)]; b[i:i + len(x)] += x * g
    # places, with short crossfades; "silence": true mutes everything but the voice and heartbeats
    runs = []
    for s in tl['shots']:
        k = ('' if s.get('silence') else s.get('bed') or s.get('set', 'maidan'))
        if runs and runs[-1][0] == k: runs[-1][2] = s['t1']
        else: runs.append([k, s['t0'], s['t1']])
    mute = np.ones(n)
    for k, a, b in runs:
        if k: x = bed(k, b - a + .3, 3, a); u = np.arange(len(x)) / SR; add(amb, a - .1, x * np.clip(u / .15, 0, 1) * np.clip((b - a + .3 - u) / .2, 0, 1))
        else: mute[int(a * SR):int(b * SR)] = .0
    mute = lp(mute, 1600)
    d0 = None
    for s in tl['shots']:                                            # the drum keeps one steady loop across cuts
        on = s.get('dhol'); lv = {True: 1., 'far': .32, 'near': 1.}.get(on, 0.)
        if on and d0 is not None and abs(d0[1] - s['t0']) < .01: d0[1] = s['t1']; d0[2].append((s['t0'], s['t1'], lv)); continue
        if d0: _drum(add, fx, d0)
        d0 = [s['t0'], s['t1'], [(s['t0'], s['t1'], lv)]] if on else None
    if d0: _drum(add, fx, d0)
    if tl.get('pulses'):
        hit = thump()
        for at, k, L in tl['pulses']: add(fx, at, hit, k * L * .95)
    fx *= mute; hb = np.zeros(n)
    for e in tl['sfx']:
        if e['name'] not in FX: print('  unknown sound:', e['name']); continue
        x = FX[e['name']](min(12, e.get('dur', 2)) if e['name'] in LONG else 0); add(hb if e['name'] == 'heartbeat' else fx, e['t'], x, .8 * e.get('gain', 1))
    v = np.zeros(n); loud = None
    if voice:
        x = load(voice)
        if tl.get('gaps'):                                           # a line with "hold": the voice waits, and everything after it comes later
            p, a = [], 0
            for at, d in sorted(tl['gaps']): i = min(len(x), int(at * SR)); p += [x[a:i], np.zeros(int(d * SR))]; a = i
            x = np.concatenate(p + [x[a:]])
        m = min(n, len(x)); v[:m] = x[:m]; act = np.abs(v[np.abs(v) > .02]); v *= .17 / (np.sqrt((act ** 2).mean()) + 1e-6) if len(act) else 1; e = np.sqrt(np.maximum(lp(v ** 2, SR * .035), 0)); hop = SR / fps; loud = [round(float(min(1, e[min(n - 1, int(i * hop))] / .22)), 3) for i in range(int(tl['duration'] * fps) + 2)]; q = tl.get('mix') or {}
        if q.get('even'):                                           # `mix.even`: whispers come up to the level of the other words. The mouths keep the real loudness
            on = (np.abs(v) > .012).astype(float); on = (lp(on, SR * .05) > .05).astype(float); lv = np.sqrt(np.maximum(lp(v ** 2, SR * .5), 0) / (lp(on, SR * .5) + .02)); v = v * lp(np.clip((.15 / (lv + 1e-3)) ** q['even'], .7, 3.2), SR * .08)
        duck = 1 - .58 * np.clip(lp(np.abs(v), SR * .25) / .06, 0, 1)
        if q.get('under'): u = 1 - (1 - q['under']) * np.clip(lp(np.abs(v), SR * .3) / .05, 0, 1); amb *= u; fx *= u; hb *= u      # `mix.under`: how much of the background stays while someone speaks
    else: duck = 1
    o = v * 1.15 + amb * mute * duck * .85 + fx * (1 - (1 - duck) * .85) * .55 + hb * .85; o = np.tanh(o * 1.05); L = o.copy(); R = o.copy(); w = lp(rng(99).standard_normal(n), 300) * .10 * mute; L += w; R -= w; f = np.clip((tl['duration'] - np.arange(n) / SR) / .5, 0, 1); L *= f; R *= f; tmp = out + '.raw.wav'
    y = np.stack([L, R], 1); y /= max(1e-6, np.abs(y).max()) / .92
    with wave.open(tmp, 'wb') as h: h.setnchannels(2); h.setsampwidth(2); h.setframerate(SR); h.writeframes((y * 32767).astype('<i2').tobytes())
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr; j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit={(tl.get('mix') or {}).get('limit', 0.84)}:level=false", '-ar', str(SR), out], check=True); return loud
def _drum(add, b, d):
    x = dhol(d[1] - d[0]); g = np.zeros(len(x))
    for a, e, l in d[2]: g[int((a - d[0]) * SR):int((e - d[0]) * SR)] = l
    far = lp(x, 60); g2 = lp(g, 900); add(b, d[0], np.where(g > .5, x, far) * g2 * 1.05)
