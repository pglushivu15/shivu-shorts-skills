#!/usr/bin/env python3
"""Makes every sound in ../sounds from code. No recordings and no sound service, so the files are free to pass on.
Run: python make_sounds.py [output folder]"""
import os, subprocess, sys
import numpy as np
SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds')
def rng(s): return np.random.default_rng(s)
def T(d): return np.arange(int(d * SR)) / SR
def band(n, lo, hi, s, p=2):
    """Noise between lo and hi Hz with soft edges."""
    F = np.fft.rfft(rng(s).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(F / np.sqrt((1 + (lo / np.maximum(f, 1)) ** (2 * p)) * (1 + (f / hi) ** (2 * p))), n); return x / x.std()
def slow(n, hz, s):
    """A slow random curve from 0 to 1 that joins up at the ends."""
    F = np.fft.rfft(rng(s).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); F[(f > hz) | (f == 0)] = 0
    x = np.fft.irfft(F, n); return (x - x.min()) / (x.max() - x.min())
def put(o, at, x, g=1.):
    i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x * g
def ring(d, parts, s=0):
    """Something struck: (frequency, decay, loudness) for each tone."""
    q = T(d); r = rng(s); return sum(g * np.sin(2 * np.pi * f * q + r.uniform(0, 6)) * np.exp(-q * k) for f, k, g in parts) * np.clip(q / .0008, 0, 1)
def room(x, d=.9, wet=.25, s=5):
    """A small echo, so that a sound stands somewhere."""
    q = T(d); h = rng(s).standard_normal(len(q)) * np.exp(-q * 6.5 / d); N = 1 << (len(x) + len(h)).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[:len(x)]; return x + y / (np.abs(y).max() + 1e-9) * np.abs(x).max() * wet
def voice(f0, shape, formants, air=.0, s=0):
    """A sung or laughed vowel: f0 in Hz for each sample, shape = loudness."""
    n = len(f0); r = rng(s); f0 = f0 * (1 + .012 * (slow(n, 30, s + 1) - .5) * 2); ph = 2 * np.pi * np.cumsum(f0) / SR; x = np.zeros(n)
    for k in range(1, 26):
        f = f0 * k; a = sum(g / (1 + ((f - c) / w) ** 2) for c, w, g in formants) / k ** .5; x += np.where(f < 11000, a, 0) * np.sin(ph * k + r.uniform(0, 6))
    x /= np.abs(x).max() + 1e-9; b = sum(band(n, c * .8, c * 1.2, s + 9 + i) * g for i, (c, w, g) in enumerate(formants)); return (x + air * b / b.std() * .3) * shape
def hump(d, a=.3): q = np.linspace(0, 1, int(d * SR)); return np.where(q < a, np.sin(np.pi / 2 * q / a), np.cos(np.pi / 2 * (q - a) / (1 - a))) ** 1.4

def crickets(d, s, n=3):
    o = np.zeros(int(d * SR)); r = rng(s)
    for c in range(n):
        f = r.uniform(3700, 4900); per = r.uniform(.62, 1.1); g = r.uniform(.3, 1)
        for k in np.arange(r.uniform(0, per), d, per):
            for j in range(3): q = T(.03); put(o, k + j * .045 + r.uniform(0, .003), np.sin(2 * np.pi * f * q) * np.sin(np.pi * q / .03) ** 2, g)
    return o
def wind(d, s, lo=350, hi=1500):
    n = int(d * SR); g = slow(n, .35, s); return band(n, lo, hi, s) * (.25 + .75 * g) + .5 * band(n, 700, 900, s + 1) * g ** 3 * .6
def kuan(): x = wind(12, 60) * .5; q = room(sum_drops(12, 61), 1.8, .6); return x + q * 1.3 + crickets(12, 62, 2) * .10
def sum_drops(d, s):
    o = np.zeros(int(d * SR)); r = rng(s)
    for k in np.arange(.8, d - .6, 1.9): q = T(.22); f = r.uniform(900, 1500); put(o, k + r.uniform(0, .8), np.sin(2 * np.pi * (f * q + 1800 * q * q)) * np.exp(-q * 26), r.uniform(.4, 1))
    return o
def haveli():
    x = wind(12, 70, 420, 1700) * .7; n = len(x); r = rng(71); g = slow(n, .3, 72) ** 2; ph = 2 * np.pi * np.cumsum(620 + 260 * slow(n, .5, 73)) / SR; x += np.sin(ph) * g * .35      # the wind whistles in a gap
    for k in (2.3, 2.62, 6.9, 9.4, 9.8): put(x, k, room(ring(.5, [(210, 22, 1), (540, 34, .7), (930, 50, .5), (1500, 70, .3)], int(k * 10)), .8, .4), r.uniform(.5, 1.1))
    return x
def aangan():
    x = crickets(12, 80, 4) * .8 + wind(12, 81) * .16
    for k, g in ((5.1, 1), (5.45, .8), (8.7, .9)):                   # a dog far away
        n = int(.17 * SR); u = np.linspace(0, 1, n); put(x, k, room(np.pad(voice(520 - 230 * u, hump(.17, .15), [(700, 160, 1), (1250, 200, .7), (2600, 400, .2)], .5, int(k * 7)), (0, SR)), 1.4, .8), g * .22)
    return x
def rain():
    d = 20; n = int(d * SR); x = band(n, 900, 7000, 90, 1) * (.75 + .25 * slow(n, .4, 91)) * .45; r = rng(92)
    for _ in range(2600): put(x, r.uniform(0, d - .1), ring(.05, [(r.uniform(700, 3400), r.uniform(70, 160), 1)], 0), r.uniform(.15, 1.1) ** 2 * .9)      # drops on tin
    return x
def heartbeat():                                                    # the program cuts one double beat out at 1.185 and 1.43 seconds
    o = np.zeros(4 * SR)
    for b in (.285, 1.185, 2.085, 2.985):
        for at, f, g in ((0, 66, 1), (.245, 56, .75)): q = T(.24); put(o, b + at, np.sin(2 * np.pi * (f * q - 40 * q * q)) * np.exp(-q * 19) * np.clip(q / .006, 0, 1) + band(len(q), 300, 900, 100) * np.exp(-q * 55) * .16, g)
    return o
def run():
    o = np.zeros(4 * SR); r = rng(110)
    for i, k in enumerate(np.arange(.02, 3.95, .27)):
        q = T(.16); g = 1 if i % 2 else .82; put(o, k, band(len(q), 260, 1500, 111 + i) * np.exp(-q * 42) + np.sin(2 * np.pi * 95 * q) * np.exp(-q * 34) * 1.4, g); q = T(.09)
        put(o, k + .055, band(len(q), 1800, 6000, 150 + i) * np.sin(np.pi * q / .09) ** 2 * .28, r.uniform(.6, 1.2))                      # the grit under the foot
    return o
def creaking(d, f0, f1, s, tones):
    """Wood that sticks and slips: many small clicks, each one rings in the wood."""
    n = int(d * SR); u = np.linspace(0, 1, n); f = f0 + (f1 - f0) * u + 26 * (slow(n, 6, s) - .5) * 2; ph = np.cumsum(f) / SR; c = np.zeros(n); i = np.flatnonzero(np.diff(np.floor(ph)) > 0); c[i] = rng(s).uniform(.4, 1, len(i))
    h = ring(.06, tones, s); N = 1 << (n + len(h)).bit_length(); return np.fft.irfft(np.fft.rfft(c, N) * np.fft.rfft(h, N), N)[:n]
def door(): x = creaking(2.3, 38, 105, 120, [(480, 60, 1), (910, 80, .9), (1650, 110, .6), (2700, 150, .35)]); x *= np.sin(np.linspace(0, np.pi, len(x))) ** .6 * (.35 + .65 * slow(len(x), 3, 121)); return room(np.pad(x / np.abs(x).max(), (0, int(.7 * SR))), 1.1, .4)
def pulley(): x = creaking(2.0, 62, 44, 130, [(760, 40, 1), (1340, 60, .8), (2300, 80, .5)]); x *= np.abs(np.sin(np.linspace(0, 3 * np.pi, len(x)))) ** .7; return room(np.pad(x / np.abs(x).max(), (0, SR)), 1.3, .5)
def anklets():
    o = np.zeros(3 * SR); r = rng(140)
    for k in (.05, .78, 1.5, 2.2):
        for _ in range(12): f = r.uniform(3300, 6800); put(o, k + abs(r.normal(0, .045)), ring(.45, [(f, 13, 1), (f * 1.51, 20, .5), (f * 2.02, 30, .2)], int(f)), r.uniform(.2, 1))
    return room(o, .9, .2)
def breath():
    o = np.zeros(3 * SR)
    for at, d, lo, hi, g in ((.02, 1.0, 900, 3600, .75), (1.25, 1.55, 420, 2100, 1)): n = int(d * SR); put(o, at, (band(n, lo, hi, int(at * 9) + 150) + .5 * band(n, 1100, 1500, 152)) * hump(d, .4) * (.8 + .2 * slow(n, 22, 153)), g)
    return o
def scare():
    d = 2.5; q = T(d); o = np.zeros(len(q)); r = rng(160)
    for f in (622, 659, 698, 932, 988, 1047, 1397, 1480):            # many strings, all a little wrong
        for _ in range(3): g = f * r.uniform(.985, 1.015); v = 1 + .007 * np.sin(2 * np.pi * r.uniform(5, 8) * q + r.uniform(0, 6)) + .10 * np.exp(-q * 9); ph = 2 * np.pi * np.cumsum(g * v) / SR; o += sum(np.sin(k * ph) / k for k in range(1, 6))
    o = o / np.abs(o).max() * np.clip(q / .006, 0, 1) * np.exp(-q * 1.5) + band(len(q), 500, 5000, 161) * np.exp(-q * 16) * .35 + np.sin(2 * np.pi * (70 * q - 9 * q * q)) * np.exp(-q * 3) * .55; return room(o, 1.6, .35)
def gasp(): n = int(.62 * SR); u = np.linspace(0, 1, n); x = (band(n, 900, 4200, 170) * .8 + band(n, 1300, 1900, 171) * .7) * u ** .7 * np.clip((1 - u) / .10, 0, 1); x = x / np.abs(x).max() + voice(300 + 170 * u, u ** 2 * np.clip((1 - u) / .12, 0, 1) * .22, [(850, 200, 1), (1500, 250, .8), (2900, 400, .4)], 1, 172); return room(np.pad(x, (int(.02 * SR), int(1.36 * SR))), .8, .15)
def bangles():
    o = np.zeros(int(1.5 * SR)); r = rng(180)
    for k in (.01, .05, .09, .16, .21, .33, .38, .52, .71): f = r.uniform(2300, 4300); put(o, k, ring(.35, [(f, 24, 1), (f * 1.34, 30, .8), (f * 2.13, 42, .5), (f * 2.9, 60, .3)], int(f)), r.uniform(.35, 1))
    return room(o, .6, .15)
def giggle():
    o = np.zeros(3 * SR); r = rng(190); k = .03
    for i in range(9):
        d = .115 + .012 * (i % 3); n = int(d * SR); u = np.linspace(0, 1, n); f = (470 + 70 * np.sin(i * .9) - 14 * i) * (1.10 - .22 * u); put(o, k, voice(f, hump(d, .25), [(520, 130, .8), (1150, 200, .5), (2900, 350, .5), (4100, 500, .25)], .55, 191 + i), .95 ** i * (1 if i % 4 else .75)); h = int(.05 * SR); put(o, k - .02, band(h, 1500, 5000, 210 + i) * hump(.05) * .10); k += d + .055 + (.20 if i == 4 else 0) + r.uniform(0, .02)
    return room(o, 1.5, .45)

def main():
    os.makedirs(OUT, exist_ok=True)
    for f in (kuan, haveli, aangan, rain, heartbeat, run, door, pulley, anklets, breath, scare, gasp, bangles, giggle):
        x = f(); x = x / np.abs(x).max() * .8; p = os.path.join(OUT, f.__name__ + '.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', p], input=x.astype(np.float32).tobytes(), check=True); print(f'{f.__name__}: {len(x) / SR:.1f} s')
if __name__ == '__main__': main()
