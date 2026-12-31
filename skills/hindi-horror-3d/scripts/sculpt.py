"""Sculpts characters, hands, feet and the horse from numbers. No Blender, no downloads.
Same numbers in -> same mesh out, so a saved character looks identical in every video.
Units: 1 = about half a head. Head centre is (0,0,0), y up, z towards the camera."""
import hashlib, json, os, struct
import numpy as np
from skimage import measure
VERSION = 10                      # raise when a shape formula changes, so old cached meshes are rebuilt
F = np.float32
FACE = dict(age=.4, width=1., length=1., nose=1., cheek=1., hollow=1., chin=1., lips=1., ears=1., grin=0., smile=0., female=0., dead=0.)

# ---------- shape helpers ----------
def L(*v): return np.sqrt(sum(a * a for a in v))
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(x, y, z, c, r):
    a, b, d = (x - c[0]), (y - c[1]), (z - c[2])
    k0 = L(a / r[0], b / r[1], d / r[2]); k1 = L(a / r[0] ** 2, b / r[1] ** 2, d / r[2] ** 2) + 1e-6
    return k0 * (k0 - 1) / k1
def cap(x, y, z, a, b, ra, rb):
    ab = [b[i] - a[i] for i in range(3)]; q = sum(v * v for v in ab) + 1e-9
    t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1] + (z - a[2]) * ab[2]) / q, 0, 1)
    return L(x - a[0] - ab[0] * t, y - a[1] - ab[1] * t, z - a[2] - ab[2] * t) - (ra + (rb - ra) * t)
def noise(x, y, z, f, seed=0):
    r = np.random.default_rng(seed); s = 0
    for _ in range(5):
        k = r.normal(size=3); k = k / np.linalg.norm(k) * f * r.uniform(.7, 1.4); s = s + np.sin(x * k[0] + y * k[1] + z * k[2] + r.uniform(0, 6.28))
    return (s / 5).astype(F)
def lerp(a, b, t): t = np.clip(t, 0, 1)[:, None]; return a * (1 - t) + np.array(b, F) * t
def soft_curve(ys, v):                                          # rounds the corners of a strand's path
    t = np.linspace(ys[-1], ys[0], 90); q = np.interp(t, ys[::-1], v[::-1])
    for _ in range(3): q = np.convolve(np.pad(q, 6, mode='edge'), np.ones(13) / 13, 'valid')
    return t, q
def hexlin(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

EX, EY, EZ, ER = .335, .06, .47, .262      # eyes: the engine uses the same numbers
def mouth_y(ax, f): return (-.800 + 1.15 * ax ** 2) if f['grin'] else (-.735 + (-.30 + .9 * f['smile']) * ax ** 2)
def grin_taper(ax): return np.sqrt(np.clip(1 - (np.clip(ax - .13, 0, 1) / .205) ** 2, 0, 1))      # soft_mouth: how far the grin stays open towards its corners
def lip_thin(ax): e = np.clip((ax - .15) / .19, 0, 1); return .115 * e * e * (3 - 2 * e)      # soft_mouth: closed lips thin out to nothing at the corners
def stretch(y, f): return np.where(y < -.25, -.25 + (y + .25) / f['length'], y)

# ---------- head ----------
def head_sdf(f):
    if f.get('child'): return child_sdf(f)
    w, fem, dead, age, grin = f['width'], f['female'], f['dead'], f['age'], f['grin']
    def s(x, y, z):
        x = x + .02 * np.sin(y * 2.1); y = stretch(y, f); ax = np.sqrt(x * x + 1e-5)
        d = ell(ax, y, z, (0, .55, -.12), (.80 * w, .88, .90))
        d = smin(d, ell(ax, y, z, (0, -.32, .10), (.55 * w, .95, .60)), .26)
        ch = .185 * f['chin'] * (1 - .12 * fem); d = smin(d, cap(ax, y, z, (0, -1.12, .43), (.10, -1.10, .41), ch, ch * .86), .22)
        d = smin(d, cap(ax, y, z, (.60 * w, -.42, -.05), (.22, -1.05, .30), .14 * (1 - .25 * fem), .12), .20)
        d = smin(d, ell(ax, y, z, (.47 * w, -.27, .40), (.19, .10 * f['cheek'], .16)), .15)
        hx = .57 + .05 * grin; d = smax(d, -ell(ax, y, z, (hx * w, -.66, .52), (.19 * f['hollow'], .32, .24 * f['hollow'])), .20)
        if f.get('jowl'): j = f['jowl']; d = smin(d, ell(ax, y, z, (.44 * w, -.72, .20), (.17 + .13 * j, .40, .42)), .28); d = smin(d, ell(ax, y, z, (0, -1.16, .20), (.30 + .16 * j, .24, .40)), .16); d = smin(d, cap(ax, y, z, (0, -1.0, -.18), (0, -2.1, -.33), .40, .41), .12)      # heavy cheeks and double chin, only when asked for
        if f.get('jaw'): j = f['jaw']; d = smin(d, ell(ax, y, z, (.40 * w, -.74, .14), (.18 + .08 * j, .36, .40)), .24); d = smin(d, ell(ax, y, z, (.27 * w, -.46, .26), (.34, .44, .37)), .22); d = smin(d, ell(ax, y, z, (.54 * w, .02, -.02), (.17, .52, .42)), .22); d = smin(d, cap(ax, y, z, (0, -1.07, .36), (.20 * j, -1.05, .32), .17, .15), .18)      # wide jaw, full round cheeks, no dents at the temples
        d = smin(d, cap(ax, y, z, (.10, .36, .74), (.56 * w, .40, .50), .085 * (1 - .35 * fem), .07), .13)
        d = smax(d, -ell(ax, y, z, (EX, EY, EZ + .24), (.31 + .03 * dead, .29 + .04 * dead, .28)), .10)
        px, py, pz = ax - EX, y - EY, z - EZ; r = L(px, py, pz)
        up = .150 - 1.15 * (px + .02) ** 2; lo = -.150 + 1.0 * (px - .02) ** 2
        op = np.where(pz > 0, smax(py - up, lo - py, .02), 1.0)
        d = smin(d, smax(np.abs(r - (ER + .022)) - .024, -op, .018), .055)
        bag = L((r - ER - .030), py + .225 - .95 * px ** 2) - .013 * (.35 + age); d = smin(d, np.where((pz > 0) & (np.abs(px) < .22), bag, 1.0), .035)
        n = f['nose']; tip = -.40 - .10 * (n - 1); out = 1.00 + .10 * (n - 1)
        if f.get('snub'):                                       # short, soft nose
            d = smin(d, cap(ax, y, z, (0, .20, .70), (0, -.28, .86), .062, .075), .09); d = smin(d, ell(ax, y, z, (0, -.335, .885), (.105, .085, .095)), .07)
            d = smin(d, ell(ax, y, z, (.105, -.365, .80), (.064, .056, .080)), .05); d = smax(d, -ell(ax, y, z, (.052, -.428, .845), (.028, .030, .042)), .022)
        else:
            d = smin(d, cap(ax, y, z, (0, .24, .70), (0, tip + .04, out - .01), .070, .085 * (1 - .12 * fem)), .085)
            d = smin(d, ell(ax, y, z, (0, tip, out), (.105 * n ** .5, .095, .105)), .07)
            d = smin(d, ell(ax, y, z, (.115, tip - .03, out - .13), (.075 * (1 - .2 * fem), .070, .095)), .05)
            d = smax(d, -ell(ax, y, z, (.060, tip - .105, out - .075), (.034, .040, .052)), .025)
        d = smin(d, ell(ax, y, z, (0, -.74, .60), (.27, .19, .17)), .14)
        my = mouth_y(ax, f)
        if not grin:
            q = f['lips'] * (1 + .15 * fem); zf = .765 - .75 * ax ** 2
            lu = L(y - (my + .043 + .028 * np.exp(-((ax - .06) / .05) ** 2) - .10 * ax), (z - zf) * .9) - (.047 * q - .085 * ax ** 1.4)
            ld = L(y - (my - .062 + .12 * ax), (z - zf + .012) * .9) - (.062 * q - .15 * ax ** 1.3)
            if f.get('soft_mouth'): e = lip_thin(ax); lu, ld, m1, m2 = lu + e, ld + e, .34, .34
            else: m1, m2 = .28, .27
            d = smin(d, np.where(ax < m1, lu, 1), .028); d = smin(d, np.where(ax < m2, ld, 1), .030)
            slit = smax(np.abs(y - my) - np.clip(.013 - .035 * ax ** 1.5, .002, 1), np.abs(z - (zf - .07)) - .15, .01); d = smax(d, -(smax(slit, ax - .225, .04) if f.get('soft_mouth') else np.where(ax < .245, slit, 1)), .010)
        else:
            zf = .770 - .95 * ax ** 2; gap = np.clip(.078 - .32 * ax ** 1.7, .004, 1); q1, q2, m1, m2 = np.clip(.030 - .03 * ax, .008, 1), np.clip(.034 - .03 * ax, .008, 1), .40, .39
            if f.get('soft_mouth'): gap = np.maximum(gap * grin_taper(ax), .003); tp = np.sqrt(np.clip((.405 - ax) / .10, 0, 1)); q1, q2, m1, m2 = q1 * tp, q2 * tp, .43, .43      # the grin closes to a point instead of a blunt end
            o1, o2, bk, sk = .020, .022, 0, 0
            if f.get('soft_mouth'): t = np.clip((ax - .24) / .15, 0, 1); t = t * t * (3 - 2 * t); o1, o2, bk, sk = .020 * (1 - t), .022 * (1 - t), .060 * t, .10 * np.clip((ax - .325) / .09, 0, 1) ** 1.5; d = smin(d, ell(ax, y, z, (.255, -.712, .480), (.125, .100, .140)), .15)      # the grin ends in the cheek, not in the air
            r1 = L((y - my) - (gap + o1), (z - zf + bk)) - q1 + sk; r2 = L((y - my) + (gap + o2), (z - zf + .01 + bk)) - q2 + sk
            d = smin(d, np.where(ax < m1, r1, 1), .035); d = smin(d, np.where(ax < m2, r2, 1), .035)
            cut = smax(np.abs(y - my) - gap, ax - (.325 if f.get('soft_mouth') else .315), .02); d = smax(d, -smax(cut, (.50 - .55 * ax ** 2) - z, .02), .014)
            d = d + .030 * np.exp(-((ax - (.43 - .16 * np.clip((y + .62) / .35, -1, 1) ** 2)) / .020) ** 2) * np.exp(-((y + .60) / .20) ** 2) * (z > .2)
        if f.get('tuck'): d = d + .045 * f['tuck'] * np.clip(1 - ((x + .525) ** 2 + (y - .425) ** 2 + (z - .57) ** 2) / .135 ** 2, 0, 1) ** 2      # sinks the end of one brow ridge that came through long hair
        d = d + .016 * np.exp(-(ax / .028) ** 2) * np.exp(-((y + .60) / .07) ** 2)
        e = f['ears']; ea = ell(ax, y, z, (.78 * w, .0, -.12), (.085, .27 * e, .17 * e)); ea = smax(ea, -ell(ax, y, z, (.85 * w, .02, -.07), (.06, .18 * e, .10 * e)), .03)
        d = smin(d, smin(ea, ell(ax, y, z, (.77 * w, -.24 * e, -.06), (.055, .085, .07)), .05), .06)
        d = smin(d, cap(ax, y, z, (0, -.75, -.22), (0, -2.1, -.34), .36 * (1 - .14 * fem), .38 * (1 - .14 * fem)), .16)
        d = smin(d, cap(ax, y, z, (.50, -.62, -.22), (.10, -1.75, .02), .07, .06), .10)
        d = smin(d, ell(ax, y, z, (0, -1.38, .06), (.07 * (1 - fem) + .01, .11, .08)), .06)
        # age lines, skin unevenness
        fr = np.exp(-(ax / .42) ** 2) * np.clip((y - .44) / .05, 0, 1) * (z > .2); d = d + .0085 * age * fr * np.sin((y + .10 * np.cos(ax * 5)) * 58)
        nl = np.exp(-((ax - (.20 + .30 * (-.40 - y))) / .022) ** 2) * np.clip((-.40 - y) / .08, 0, 1) * np.clip((y + .82) / .12, 0, 1) * (z > .3); d = d + .016 * (.25 + .75 * age) * nl
        d = d + .016 * np.exp(-((ax - .055) / .016) ** 2) * np.exp(-((y - .36) / .075) ** 2) * (z > .3) * (.4 + .6 * min(age, 1))
        d = d + .007 * age * np.exp(-((ax - .60) / .10) ** 2) * (z > .05) * np.exp(-((y - .04) / .13) ** 2) * np.sin((y - .04) * 75 + ax * 10)
        ub = np.clip((r - ER - .05) / .02, 0, 1) * np.exp(-((r - ER - .11) / .05) ** 2) * (py < -.05) * (z > .2); d = d + .006 * age * ub * np.sin(r * 105)
        d = d + .010 * max(0, age - .7) * np.exp(-((ax - .5) / .2) ** 2) * np.exp(-((y + .75) / .3) ** 2) * (z > 0) * np.sin(ax * 40 + y * 28)
        return (d + .0050 * age * noise(x, y, z, 17, 3) + .0016 * noise(x, y, z, 48, 4)).astype(F)
    return s
def child_sdf(f):                                                # a child's own skull: full forehead and cheeks, button nose, no brow ridge, no eye bags, thin neck
    w, n = f['width'], f['nose']
    def s(x, y, z):
        x = x + .012 * np.sin(y * 2.1); y = stretch(y, f); ax = np.sqrt(x * x + 1e-5); m = ax * 1.22
        d = ell(ax, y, z, (0, .52, -.13), (.84 * w, .93, .93)); d = smin(d, ell(ax, y, z, (0, .42, .20), (.66 * w, .62, .59)), .25); d = smin(d, ell(ax, y, z, (0, -.42, .12), (.60 * w, .78, .62)), .28)
        d = smin(d, ell(ax, y, z, (.34 * w, -.46, .33), (.28, .33, .28)), .24); d = smin(d, ell(ax, y, z, (0, -1.03, .42), (.20 * f['chin'], .15, .19)), .22)
        d = smax(d, -ell(ax, y, z, (EX, EY + .02, EZ + .29), (.285, .245, .245)), .12); px, py, pz = ax - EX, y - EY, z - EZ; r = L(px, py, pz)
        up = .176 - 1.05 * (px + .01) ** 2; lo = -.166 + 1.0 * (px - .01) ** 2; op = np.where(pz > 0, smax(py - up, lo - py, .02), 1.0); d = smin(d, smax(np.abs(r - (ER + .020)) - .020, -op, .016), .090)
        d = smin(d, cap(ax, y, z, (0, .06, .69), (0, -.18, .735), .040, .050), .12); d = smin(d, ell(ax, y, z, (0, -.285, .790), (.145 * n, .128 * n, .135 * n)), .055); d = smin(d, ell(ax, y, z, (.110 * n, -.315, .750), (.064 * n, .060 * n, .075)), .045); d = smax(d, -ell(ax, y, z, (.050 * n, -.392, .800), (.018, .015, .026)), .016)
        d = smin(d, ell(ax, y, z, (0, -.72, .53), (.25, .19, .18)), .16); my = mouth_y(m, f); q = f['lips']; zf = .722 - .70 * ax ** 2; thin = .5 * np.clip(m - .17, 0, 1) ** 1.5
        lu = L(y - (my + .038 + .018 * np.exp(-((m - .06) / .05) ** 2) - .10 * m), (z - zf) * .9) - (.043 * q - .085 * m ** 1.4 - thin); ld = L(y - (my - .054 + .12 * m), (z - zf + .010) * .9) - (.056 * q - .15 * m ** 1.3 - thin)
        d = smin(d, np.where(m < .30, lu, 1), .030); d = smin(d, np.where(m < .29, ld, 1), .032); slit = smax(np.abs(y - my) - np.clip(.011 - .035 * m ** 1.5, .001, 1), np.abs(z - (zf - .07)) - .15, .01); d = smax(d, -smax(slit, m - .225, .04), .012); d = smin(d, ell(ax, y, z, (.232, float(mouth_y(.28, f)), .60), (.050, .042, .075)), .045)      # round mouth corners
        e = f['ears']; ea = ell(ax, y, z, (.80 * w, -.02, -.12), (.085, .25 * e, .16 * e)); ea = smax(ea, -ell(ax, y, z, (.87 * w, .0, -.07), (.06, .17 * e, .09 * e)), .03); d = smin(d, smin(ea, ell(ax, y, z, (.78 * w, -.23 * e, -.06), (.05, .075, .065)), .05), .06)
        d = smin(d, cap(ax, y, z, (0, -.70, -.14), (0, -2.9, -.21), .27, .265), .12); return (d + .0012 * noise(x, y, z, 48, 4)).astype(F)
    return s
def child_col(f, c):                                              # clear, even skin: no rings, no age lines, softer shading in the hollows
    skin = hexlin(c.get('skin', '#b58863')); blood = skin * [1.08, .66, .66]
    def s(p, n, ao):
        x, y, z = p.T; y = stretch(y, f); ax = np.abs(x); m = ax * 1.22; q = np.tile(skin.astype(F), (len(p), 1)) * (1 + .06 * noise(x, y, z, 6, 31) + .04 * noise(x, y, z, 17, 32))[:, None]; g = lambda cx, cy, sx, sy, cz: np.exp(-((ax - cx) / sx) ** 2 - ((y - cy) / sy) ** 2) * (z > cz)
        q = lerp(q, blood, .50 * g(.42, -.42, .19, .16, .2) + .30 * g(0, -.31, .10, .09, .7) + .30 * (ax > .76 * f['width']) * (y < .4) * (y > -.4)); my = mouth_y(m, f); lip = np.clip(1.25 - np.abs(y - my + .008) / (.092 - .30 * m ** 1.35 + 1e-3), 0, 1) * np.clip((.285 - m) / .06, 0, 1) * (z > .55)
        q = lerp(q, hexlin(c['lip_color']) if c.get('lip_color') else skin * [.80, .50, .55], .75 * np.clip(lip * 2.2, 0, 1)); q = lerp(q, [.05, .014, .014], np.exp(-((y - my) / .012) ** 4) * np.clip((.245 - m) / .03, 0, 1) * (z > .45))
        if c.get('bindi'): q = lerp(q, hexlin(c['bindi']), (L(x, y - .43) < .042) * (z > .4) * .95)
        return q * (.46 + .54 * ao)[:, None]
    return s
def head_col(f, c):
    if f.get('child'): return child_col(f, c)
    skin = hexlin(c.get('skin', '#b58863')); dead = f['dead']; fh = c.get('facial_hair', {}); hc = hexlin(fh.get('color', '#1d1512')) * .6
    def s(p, n, ao):
        x, y, z = p.T; y = stretch(y, f); ax = np.abs(x); q = np.tile(skin.astype(F), (len(p), 1))
        q = q * (1 + (.10 + .14 * dead) * noise(x, y, z, 6, 31) + (.07 + .08 * dead) * noise(x, y, z, 17, 32))[:, None]
        g = lambda cx, cy, sx, sy, cz=0.: np.exp(-((ax - cx) / sx) ** 2 - ((y - cy) / sy) ** 2) * (z > cz)
        blood = skin * [1.06, .60, .66]; q = lerp(q, blood, (1 - dead) * .60 * (g(0, -.40, .16, .14, .75) + .8 * g(.45, -.26, .22, .17, .2)))
        q = lerp(q, blood, (1 - dead) * .5 * (ax > .74 * f['width']) * (y < .4) * (y > -.4))
        r = L(ax - EX, y - EY); q = lerp(q, skin * [.42, .34, .58], (1 - dead) * .80 * c.get('rings', 1) * np.exp(-((r - .27) / .085) ** 2) * (z > .25))
        q = lerp(q, skin * [.34, .20, .36], (1 - dead) * .9 * c.get('rings', 1) * np.exp(-((r - .19) / .030) ** 2) * (z > .60) * (np.abs(y - EY) > .09))
        my = mouth_y(ax, f)
        if not f['grin']:
            lip = np.clip(1.25 - np.abs(y - my + .01) / (.105 - .30 * ax ** 1.35 + 1e-3), 0, 1) * (ax < .27) * (z > .60)
            if f.get('soft_mouth'): lip = lip * np.clip((.268 - ax) / .07, 0, 1)
            lc = hexlin(c['lip_color']) if c.get('lip_color') else skin * [.66, .40, .60]; q = lerp(q, lc, .85 * np.clip(lip * 2.2, 0, 1) * (1 - .6 * dead))
            q = lerp(q, [.022, .006, .007], np.exp(-((y - my) / .016) ** 4) * (ax < .25) * ((z > .6) | (z < 9)) * (z > .45))
            if f.get('soft_mouth'): q = lerp(q, [.022, .006, .007], (np.abs(y - my) < .045) * np.clip((.245 - ax) / .03, 0, 1) * (z > .40) * np.clip((.765 - .75 * ax ** 2 - .050 - 1.3 * lip_thin(ax) - z) / .02, 0, 1))      # dark inside the mouth
        else: lip = 0; q = lerp(q, [.055, .012, .014], .9 * np.exp(-((y - my) / (.115 * (.30 + .70 * grin_taper(ax)) if f.get('soft_mouth') else .115)) ** 4) * np.clip((.345 - ax) / .03, 0, 1) * (z > .35))
        if dead:
            q = lerp(q, [.018, .010, .014], dead * .97 * np.exp(-np.clip((r - .26) / .10, 0, 9) ** 2) * (z > .15)); q = lerp(q, skin * .14, dead * .55 * np.exp(-((r - .36) / .10) ** 2) * (z > .15) * (y < EY))
            v = np.abs(noise(x, y, z, 6.5, 53) + .35 * noise(x, y, z, 17, 54)); q = lerp(q, [.030, .022, .040], dead * c.get('cracks', .8) * np.exp(-(v / .035) ** 2) * np.clip(noise(x, y, z, 2.2, 55) * 3 + .4, 0, 1))
        gr = .75 + .25 * noise(x, y, z, 90, 34)
        st = np.clip(1.6 * (1.2 - L(ax / .56, (y + .95) / .46)), 0, 1) * (z > .02) * (1 - np.clip(lip * 3, 0, 1)); q = lerp(q, hc * 1.6 + skin * .12, (.10 * (1 - f['female']) + .85 * fh.get('beard', 0)) * st * gr)
        ms = np.exp(-((y + .605 + .32 * ax) / .040) ** 2) * (ax < .29) * (ax > .012) * (z > .5); q = lerp(q, hc, .95 * fh.get('moustache', .2) * ms * gr)
        if c.get('bindi'): q = lerp(q, hexlin(c['bindi']), (L(x, (y - .43) * 1.0) < .042) * (z > .4) * .95)
        rn = np.random.default_rng(5); fk = np.zeros(len(p), F)
        for _ in range(int(46 * c.get('freckles', .6))):
            u, v = rn.uniform(-.55, .55), rn.uniform(-.55, .02); fk = np.maximum(fk, np.exp(-(((x - u) ** 2 + (y - v) ** 2) / rn.uniform(.008, .016) ** 2)) * rn.uniform(.45, .9))
        q = lerp(q, skin * [.55, .42, .40], fk * (z > .2))
        return q * (.20 + .80 * ao)[:, None]
    return s
def teeth_sdf(f):
    def s(x, y, z):
        y = stretch(y, f); ax = np.abs(x); my = mouth_y(ax, f); w = .058 if f['grin'] else .050; i = np.round(ax / w - .5); u = ax - (i + .5) * w; j = .010 * np.sin(i * 7.3 + np.sign(x)) * (.4 + f['dead'])
        if f['grin']:
            zf = .690 - .95 * ax ** 2; gap = .078 - .32 * ax ** 1.7
            a = np.maximum(np.maximum(np.abs(u) - .0245, np.abs(y - (my + gap * .74 + j * .4)) - gap * .50), np.abs(z - zf) - .035); b = np.maximum(np.maximum(np.abs(u + .006) - .0235, np.abs(y - (my - gap * .76 - j * .4)) - gap * .48), np.abs(z - zf + .012) - .035); lim = .325
        else:
            sp = .012 if f.get('soft_mouth') or f.get('child') else 0; zf = .665 - .85 * ax ** 2; a = np.maximum(np.maximum(np.abs(u) - .0215, np.abs(y - (my + .046 + sp + j * .3)) - .034), np.abs(z - zf) - .022); b = np.maximum(np.maximum(np.abs(u + .005) - .0205, np.abs(y - (my - .046 - sp)) - .028), np.abs(z - zf + .02) - .022); lim = .200
        return (np.where(ax < lim, np.minimum(a, b), .1) - .006).astype(F)
    return s
def teeth_col(f, c):
    base = hexlin(c.get('teeth', '#b9a680' if f['dead'] else '#d9cfba'))
    def s(p, n, ao): x, y, z = p.T; y = stretch(y, f); return lerp(np.tile(base.astype(F), (len(p), 1)), base * [.25, .14, .10], (np.abs(y - mouth_y(np.abs(x), f)) / .11) ** 2 * f['grin']) * (.2 + .8 * ao)[:, None]
    return s

# ---------- hair and headwear ----------
def turban_field(x, y, z):
    s = np.where(x > 0, 1, -1); ax = np.sqrt(x * x + .003); return y * 6.4 + ax * (2.6 + .7 * s) + .35 * noise(x, y, z, 3.2, 8)
def turban_sdf(f, h):
    k = h.get('size', 1.)
    def s(x, y, z):
        q = ell(x, y, z, (.02, .98, -.14), (1.00 * max(k, f['width']), .60 * k, 1.06 * k)); q = smax(q, -(y - (.50 - .10 * z + .05 * np.sin(x * 2.4))), .10); c = turban_field(x, y, z)
        d = q - .085 * np.abs(np.sin(np.pi * c * .5)) ** .55 - .010 * np.sin(np.pi * c * 2.5 + 2 * noise(x, y, z, 4, 9))
        return smin(d, ell(x, y, z, (.12, .95 + .6 * k, -.10), (.34, .22, .36)) - .03 * np.abs(np.sin(9 * np.arctan2(z + .1, x - .12))), .10).astype(F)
    return s
def hair_sdf(f, h):
    t = h.get('type', 'short'); w = f['width']
    def s(x, y, z):
        ax = np.abs(x); a = np.arctan2(x, z + .3); line = .60 - .55 * np.clip(-z + .15, 0, 1) - .10 * np.cos(a * 7) * (t == 'short')
        if t == 'bun':
            d = ell(x, y, z, (0, .56, -.16), (.86 * w, .95, .95)) - .016 * np.abs(np.sin((ax * 1.2 + z * .35) * 34 + noise(x, y, z, 5, 61))) + .05 * np.exp(-(ax / .018) ** 2) * (y > .6)
            d = smax(d, -(y - (.98 - 1.05 * ax ** 1.2 - 1.3 * np.clip(.35 - z, 0, 2))), .05); return smin(d, ell(x, y, z, (0, .25, -1.12), (.36, .36, .28)) - .015 * np.sin(18 * np.arctan2(y - .25, x)), .06).astype(F)
        if t == 'long':
            d = ell(x, y, z, (0, .50, -.20), (.92 * w, 1.02, 1.0)); d = smin(d, cap(x, y, z, (0, .2, -.45), (0, -2.6, -.62), .82, .70), .3)
            g = np.abs(np.sin((a * 11 + 1.2 * noise(x, y * .4, z, 5, 62)))); d = d - .045 * g
            face = L(x / (.56 * w), (y + .35) / 1.18, 0 * z); return smax(d, np.where(z > -.1, 1 - face, -1) * .5, .04).astype(F)
        cl = np.abs(np.sin(a * 9 + y * 5 + 2.2 * noise(x, y, z, 4, 63))) ** .7; d = ell(x, y, z, (0, .60, -.14), (.84 * w, .92, .95)) - (.075 + .05 * (y > .9)) * cl - .012 * np.sin(a * 60 + 4 * noise(x, y, z, 6, 64))
        return smax(d, -(y - line), .05).astype(F)
    return s
def pallu_sdf(f, h):
    def s(x, y, z):
        fold = .035 * np.abs(np.sin(np.arctan2(x, z + .3) * 7 + 1.2 * noise(x, y, z, 2.4, 71) + y * .8)); o = ell(x, y, z, (0, .42, -.26), (1.02 * f['width'], 1.22, 1.12)); o = smin(o, cap(x, y, z, (0, -.5, -.38), (0, -2.7, -.40), .98, 1.30), .35) - fold
        sh = np.abs(o + .03) - .035; op = L(x / (.74 * f['width']), (y + .30) / 1.32) - 1; op = np.where(z > -.02, op, 1.0)
        sh = smax(sh, -op * .7, .05); return smin(sh, L(op * .7, o + .02) - .040, .03).astype(F)
    return s
def cloth_col(base, accent, kind, seed=0, field=None):
    b, a = hexlin(base), hexlin(accent)
    def s(p, n, ao):
        x, y, z = p.T; q = np.tile(b.astype(F), (len(p), 1)); q = q * (1 + .12 * noise(x, y, z, 9, 42 + seed))[:, None]; th = np.arctan2(z + .22, x); wob = .6 * noise(x, y, z, 2.3, 21)
        if kind == 'turban':
            c = turban_field(x, y, z); m = np.abs(np.mod(c, 2) - 1); q = lerp(q, a, np.exp(-((m - .22) / .055) ** 2) * .9)
        elif kind == 'stripes': q = lerp(q, a, (np.abs(np.mod(y * 2.6 + wob, 1) - .5) < .13) * .85)
        elif kind == 'check': q = lerp(q, a, ((np.abs(np.mod(y * 2.4 + wob, 1) - .5) < .11) * .6 + (np.abs(np.mod(th * 3.2 + wob, 1) - .5) < .09) * .6))
        elif kind == 'butti':
            u, v = np.mod(th * 4.5 + .8 * wob, 1) - .5, np.mod(y * 4.4 + wob, 1) - .5; r, an = L(u, v), np.arctan2(v, u); q = lerp(q, a, .60 * np.clip(np.clip((.20 + .07 * np.cos(an * 4) - r) / .03, 0, 1) - np.clip((.075 - r) / .02, 0, 1), 0, 1))
        elif kind == 'border': q = lerp(q, a, (np.abs(L(x / .80, (y + .30) / 1.38) - 1) < .10) * (z > -.05) * .9)
        elif kind == 'veil': q = lerp(q, a, np.clip(.5 + (.10 - np.abs(L(x / .80, (y + .30) / 1.38) - 1)) / .035, 0, 1) * np.clip(.5 + (z + .05) / .04, 0, 1) * .9)
        elif kind == 'hem': q = lerp(q, a, ((y < -6.75) | (np.abs(x) < .07) * (z > 0)) * .85)
        elif kind == 'sari': q = lerp(q, a, ((y < -9.2) | (np.abs(x * .8 + y * .35 + 1.75) < .16) * (z > 0)) * .85)
        return q * (.12 + .88 * ao)[:, None]
    return s

# ---------- shawl and body ----------
def natural_sdf(buttons=(-2.62, -3.12, -3.62), slit=-4.25):                                              # kurta over real shoulders: sloping, no seam across the chest, folds that start at the armpit
    ky = np.array([-7.4, -6.4, -5.4, -4.5, -3.7, -3.1, -2.5]); (ty, wx), (_, wz) = (soft_curve(ky[::-1], np.array(v)[::-1]) for v in ([1.36, 1.27, 1.13, 1.04, 1.09, 1.15, 1.10], [.95, .88, .78, .71, .74, .74, .66]))
    def s(x, y, z):
        ax = np.sqrt(x * x + 1e-4); c = z + .12; th = np.arctan2(c, x); t = np.clip((-3.4 - y) / 3.8, 0, 1); rx, rz = np.interp(y, ty, wx).astype(F), np.interp(y, ty, wz).astype(F)
        fo = (.010 + .105 * t ** 1.25) * np.abs(np.sin(th * 5.5 + 1.5 * noise(x, y * .28, z, 1.5, 81))) ** .8 + .012 * noise(x, y, z, 2.6, 82); d = smax((L(x / rx, c / rz) - 1) * np.minimum(rx, rz) * .85 - fo, y + 2.95, .5)
        d = smin(d, ell(ax, y, z, (0, -3.15, -.12), (1.12, 1.05, .72)), .35); d = smin(d, cap(ax, y, z, (0, -2.34, -.20), (1.08, -2.76, -.14), .36, .355), .30)
        pull = np.exp(-((ax - .88) / .30) ** 2 - ((y + 3.35) / .50) ** 2); d = d - .030 * pull * (np.abs(np.sin((y * 1.0 + ax * 1.5) * 6.5 + noise(x, y, z, 2, 83))) - .5)
        fr = (z > 0) * np.clip((y - slit) / .06, 0, 1); d = d - .014 * fr * np.clip((.115 - ax) / .02, 0, 1) + .016 * fr * np.exp(-((x - .115) / .014) ** 2)
        for b in buttons: d = smin(d, np.where(z > 0, smax(L(x, y - b) - .036, np.abs(d) - .024, .01), 1.), .008)
        return smax(d, -7.2 - y, .06).astype(F)
    return s
def trunk(ax, y, z): return smin(ell(ax, y, z, (0, -3.15, -.12), (1.12, 1.05, .72)), cap(ax, y, z, (0, -2.34, -.20), (1.08, -2.76, -.14), .36, .355), .30)      # the same sloping shoulders as the kurta
SARI_Y = np.array([-9.9, -8.6, -7.4, -6.3, -5.5, -4.6, -3.8, -3.1, -2.5]); SARI_X, SARI_Z = ([1.50, 1.40, 1.31, 1.22, 1.13, .95, 1.03, 1.12, 1.08], [1.16, 1.08, 1.00, .92, .84, .70, .73, .75, .66])
def sari_column(x, y, z):                                       # waist, hips and skirt as one smooth shape
    (ty, wx), (_, wz) = (soft_curve(SARI_Y[::-1], np.array(v)[::-1]) for v in (SARI_X, SARI_Z)); rx, rz = np.interp(y, ty, wx).astype(F), np.interp(y, ty, wz).astype(F); return smax((L(x / rx, (z + .12) / rz) - 1) * np.minimum(rx, rz) * .85, y + 2.95, .5)
def pallu_band(x, y, z):                                        # where the loose end lies: up from the right hip, across the chest, over the left shoulder, down the back
    c = z + .12; u = np.clip(x + 1.1, 0, 3); top = -4.75 + 1.10 * u + .28 * u * u; bot = -6.25 + 1.0 * u + .08 * u * u; a = (top - y) / (top - bot)
    front = np.minimum(np.minimum(top - y, y - bot) * .72, c + .05); inner = x - .16 - .05 * np.sin(y * 1.6); back = np.minimum(np.minimum(inner, y + 7.35 + .12 * np.sin(x * 5)), .05 - c); hip = np.minimum(np.minimum(-4.75 - .30 * u - y, y + 6.25 - .30 * u) * .9, .05 - c)
    return front, back, hip, a, inner, top
def sari_sdf():
    def s(x, y, z):
        ax = np.sqrt(x * x + 1e-4); c = z + .12; th = np.arctan2(c, x); t = np.clip((-4.5 - y) / 5.2, 0, 1); n1 = noise(x, y * .25, z, 1.5, 84); base = smin(sari_column(x, y, z), trunk(ax, y, z), .32)
        pl = np.exp(-(x / .40) ** 4) * (c > 0); soft = np.abs(np.sin(th * 5 + 1.6 * n1)) ** .8; knife = np.abs(np.sin(x * 11.5 + .5 * n1)) ** .7      # knife pleats in front, broad soft folds round the rest
        body = base - (.008 + .115 * t ** 1.1) * (soft * (1 - pl) + .75 * knife * pl) - .012 * noise(x, y, z, 2.6, 82)
        pull = np.exp(-((ax - .88) / .30) ** 2 - ((y + 3.35) / .50) ** 2) * (x < 0); body = body - .026 * pull * (np.abs(np.sin((y + ax * 1.5) * 6.5 + noise(x, y, z, 2, 83))) - .5)
        fr, bk, hp, a, inner, top = pallu_band(x, y, z); fold = .050 * np.abs(np.sin(np.pi * (a * 4.2 + .22 * n1))) ** .8; fb = .060 * np.abs(np.sin(np.pi * (inner * 3.1 + .30 * n1))) ** .8
        d = smin(body, smax(base - .070 - fold, -fr, .05), .035); d = smin(d, smax(base - .070 - .075 * np.clip((-4.4 - y) / 2, 0, 1) - fb, -bk, .05), .035); d = smin(d, smax(base - (.070 + fold) * np.clip((.5 - x) / 1.3, 0, 1), -hp, .05), .035)
        return smax(d, -9.7 - y, .06).astype(F)
    return s
def sari_col(base, accent):
    under = cloth_col(base, base, 'plain', 5); a = hexlin(accent)
    def s(p, n, ao):
        x, y, z = p.T; q = under(p, n, np.ones_like(ao)); fr, bk, hp, ac, inner, top = pallu_band(x, y, z); c = z + .12
        e = lambda v: np.clip(.5 + v / .05, 0, 1); u = (top - y) * .72; m = np.maximum(e(-9.2 - y), np.maximum(e(c + .05) * e(.19 - u) * e(u + .035) * (y > -4.95), e(.05 - c) * e(bk + .035) * np.maximum(e(.17 - inner), e(-6.98 - y))) * (y < -2.0))      # borders: hem, edge of the pallu, its loose end
        return lerp(q, a, m * .85) * (.12 + .88 * ao)[:, None]
    return s
def veil_sdf(f, h):                                             # the pallu over the head: the same frame round the face, then it settles on the shoulders and melts into the sari
    def s(x, y, z):
        fold = .035 * np.abs(np.sin(np.arctan2(x, z + .3) * 7 + 1.2 * noise(x, y, z, 2.4, 71) + y * .8)); o = ell(x, y, z, (0, .42, -.26), (1.02 * f['width'], 1.22, 1.12)); o = smin(o, cap(x, y, z, (0, -.5, -.38), (0, -2.7, -.40), .98, 1.30), .35) - fold; o = smin(o, ell(x, y, z, (0, .25, -1.14), (.40, .42, .42)) - fold * .5, .30)      # room for a hair bun
        ax = np.sqrt(x * x + 1e-4); c = z + .12; neck = smax((L(x / 1.01, (z + .32) / 1.05) - 1) * 1.0, (-2.10 - y) * .8, .45); low = np.interp(c, [-.5, .3], [-4.45, -3.45]).astype(F) + .22 * np.sin(x * 2.2 + .6) + .80 * np.clip((x - .05) / .5, 0, 1) * np.clip(c / .3, 0, 1); lay = -.07 + .20 * np.clip((y - low) / 1.0, 0, 1) ** .7
        n = smin(neck, smin(sari_column(x, y, z), trunk(ax, y, z), .32) - lay, .62) - fold * (.55 + .75 * np.clip((-1.8 - y) / .8, 0, 1)) * np.clip((y - low) / .7, 0, 1); t = np.clip((-.95 - y) / .80, 0, 1); t = t * t * (3 - 2 * t); o = o * (1 - t) + n * t
        sh = np.abs(o + .03) - .035; op = L(x / (.74 * f['width']), (y + .30) / 1.32) - 1; op = np.where(z > -.02, op, 1.0)
        sh = smax(sh, -op * .7, .05); return smin(sh, L(op * .7, o + .02) - .040, .03).astype(F)
    return s
def shoe_parts(x, y, z):                                        # plain leather jutti with the instep showing
    skin = smin(cap(x, y, z, (0, .30, -.17), (0, .06, .04), .145, .160), ell(x, y, z, (0, .02, .14), (.175, .135, .32)), .10); up = smin(ell(x, y, z, (0, -.02, .30), (.255, .165, .54)), ell(x, y, z, (0, .03, -.26), (.215, .21, .245)), .14); up = smin(up, cap(x, y, z, (0, -.02, .74), (0, .07, .95), .10, .035), .12)
    up = smax(up, -ell(x, y, z, (0, .24, -.06), (.185, .245, .37)), .03); sole = smax((L(x / .262, (z - .20) / .73) - 1) * .26, np.abs(y + .165) - .030, .02); return skin, smax(up, -.17 - y, .03), sole
def shoe_sdf():
    def s(x, y, z): a, b, c = shoe_parts(x, y, z); return np.minimum(smin(a, b, .012), c).astype(F)
    return s
def shoe_col(skin, col):
    k, c = hexlin(skin) * .92, hexlin(col)
    def s(p, n, ao):
        x, y, z = p.T; a, b, d = shoe_parts(x, y, z); q = np.where((a < np.minimum(b, d))[:, None], k, np.where((d < b)[:, None], c * .45, c * 1.)).astype(F); trim = (np.abs(ell(x, y, z, (0, .24, -.06), (.185, .245, .37))) < .030) & (a > b); q = np.where(trim[:, None], c * 2.1, q)
        return q * ((.30 + .70 * ao) * (1 + .10 * noise(x, y, z, 9, 91)))[:, None]
    return s
def shawl_sdf():
    def s(x, y, z):
        th = np.arctan2(z + .22, x); n1 = noise(x, y, z, 2.3, 21); n2 = noise(x, y, z, 4.6, 22)
        def roll(cy, R, r, tilt, ph, amp, k):
            yy = y - cy - tilt * np.sin(th + ph) * .5 - .07 * n1; rr = L(x * .92, z + .22) - R; a = np.arctan2(yy, rr)
            return (L(rr, yy * 1.05) - r) * .85 - amp * np.abs(np.sin(a * k + th * 1.5 + 1.3 * n1 + ph)) ** .6
        d = roll(-1.62, .74, .30, .62, .5, .060, 3.5); d = smin(d, roll(-2.02, .98, .36, -.60, 1.6, .070, 4.0), .035); d = smin(d, roll(-2.62, 1.22, .42, .34, 3.4, .075, 4.0), .04)
        return (d - .012 * n2).astype(F)
    return s
def body_sdf(kind):
    hem = -9.7 if kind == 'sari' else -7.2
    def s(x, y, z):
        t = np.clip((y + 2.6) / (hem + 2.6), 0, 1); rx = 1.28 - .30 * np.sin(np.clip(t * 2.2, 0, 1) * np.pi) + .16 * t; rz = .78 + .14 * t; th = np.arctan2(z + .15, x)
        fo = (.02 + .10 * t ** 1.4) * np.abs(np.sin(th * (6 if kind != 'sari' else 9) + 1.5 * noise(x, y * .3, z, 1.6, 81))) ** .8 + .025 * noise(x, y, z, 3, 82)
        d = (L(x / rx, (z + .15) / rz) - 1) * np.minimum(rx, rz) * .85 - fo; top = L(x / 1.38, np.maximum(y + 2.75, -9) / .75, (z + .15) / .82) - 1
        d = np.where(y > -2.75, top * .7, d); return smax(d, hem - y, .06).astype(F)
    return s

# ---------- opt-in extras ----------
# Used only when a character file asks for them, so older characters keep their exact shape and cache key.
# Raise a number here when that one shape changes. VERSION stays as it is.
OPT = dict(monkey=4, topi=2, plaits=6, parted=3, crop=3, collar=2, thin=3, grey=2, wet=6, child=6, jowl=1, jaw=2, snub=1, soft_mouth=7, natural=3, shoe=2, sari=2, veil=3, tuck=1)
def head_scale(bo): return (1 + .6 * (1 - bo.get('size', 1))) * bo.get('head', 1)       # a child's head is large for the body; the engine uses the same formula
def monkey_sdf(f):                                              # knitted balaclava: covers ears and neck, open from brow to chin
    w, W, e = f['width'], max(f['width'], .95), f['ears']
    def s(x, y, z):
        ax = np.abs(x); a = np.arctan2(x, z + .25); yy = stretch(y, f); o = smin(ell(ax, yy, z, (0, .50, -.14), (.95 * W, 1.06, 1.04)), ell(ax, yy, z, (0, -.34, .10), (.80 * W, 1.10, .80)), .20)
        o = smin(o, ell(ax, yy, z, (.76 * w, 0, -.10), (.17, .30 * e + .06, .24 * e)), .14); o = smin(o, ell(ax, yy, z, (0, -1.14, .38), (.36, .30, .36)), .16); o = smin(o, cap(x, y, z, (0, -.55, -.14), (0, -1.60, -.24), .66 * W, .60), .22); o = smin(o, cap(x, y, z, (0, -1.7, -.24), (0, -2.35, -.22), .56, .86), .22)
        o = o - .013 * np.abs(np.sin(a * 24)) * (y < 1.25) - .030 * np.exp(-((y - .98 - .10 * z) / .13) ** 4)
        op = L(ax / .735, (yy + .21) / .91) - 1; hole = np.where(z > .0, op, 1.); d = smax(o, -hole * .6, .04); d = smin(d, np.where(z > .0, L(op * .66, o + .015) - .055, 1.), .03)
        d = smin(d, ell(x, y, z, (0, 1.62, -.16), (.17, .15, .17)) - .025 * np.sin(x * 40) * np.sin(y * 40) * np.sin(z * 40), .03); return smax(d, -2.22 + .12 * np.cos(a * 2) - y, .05).astype(F)
    return s
def topi_sdf(f, h):
    w, k = f['width'], h.get('size', 1.)
    def s(x, y, z):
        zz = z + .13; ax = np.sqrt(x * x + 1e-4); bot = .60 + .11 * zz; t = np.clip((y - bot) / (1.02 * k), 0, 1.2); rx = (.97 - .60 * t ** 1.7) * w; rz = 1.10 - .10 * t
        d = ((ax / rx) ** 1.75 + (np.abs(zz) / rz) ** 1.75 + 1e-9) ** (1 / 1.75) - 1; d = d * np.minimum(rx, .8) * .8; d = d - .030 * np.clip((.60 + .07 * np.abs(zz) - t) / .03, 0, 1)
        top = y - (bot + 1.0 * k + .05 * np.abs(zz)) + .10 * np.exp(-(ax / .07) ** 2); d = smax(d, top * .8, .05); return smax(d, bot - y, .03).astype(F) + (.006 * noise(x, y, z, 5, 73)).astype(F)
    return s
CROP = ([0, .45, .80, 1.02, 1.16, 1.30, 1.42, 1.62, 1.85, 2.15, 2.6, 3.15], [.99, .95, .82, .56, .16, .04, .30, .36, .16, -.30, -.52, -.55])
def crop_sdf(f, hs, under=False):                                            # short hair that follows the skull, with sideburns and a nape line
    def s(x, y, z):
        a = np.arctan2(np.abs(x) / f['width'], z + .14); line = np.interp(a, *CROP).astype(F) + .025 * noise(x, y, z, 14, 65); up = np.clip((y - line) / .16, 0, 1); top = np.clip((y - .55) / .7, 0, 1)
        comb = np.abs(np.sin((x * 1.0 + z * .55) * 21 + 2.0 * noise(x, y, z, 3.5, 66))) ** .8; th = (.030 + .11 * top * (z > -9)) * up ** .6 + .045 * comb * (.25 + .75 * top) * up - .03 * (1 - up)
        if under: th = np.minimum(th, .062 - .10 * np.clip((y - .55) / .25, 0, 1))      # flat under a cap or turban
        return smax(hs(x, y, z) - th, (line - y) * .7, .03).astype(F)
    return s
WET_L = -1.76 - .50 * np.random.default_rng(12).uniform(size=15)     # length of each wet clump, all different
LOCKS = (([1.0, .66, .50, .34], [.10, .07, .12, .05], .026), ([1.0, .72, .57], [-.07, -.12, -.05], .022), ([.96, .62, .48, .37], [-.26, -.31, -.20, -.25], .032),
         ([.90, .55, .42, .30, .10, -.15, -.42, -.64], [.40, .46, .56, .76, .88, .86, .70, .74], .040), ([.84, .48, .34, .12], [-.50, -.62, -.82, -.94], .036),
         ([.40, 0, -.25, -.45, -.70, -.94], [-1.22, -1.02, -.90, -.69, -.62, -.69], .046), ([.10, -.35, -.60, -.85, -1.10], [1.30, .95, .75, .79, .67], .034))      # thin strands stuck to the forehead and cheeks: heights, angles, width
def wet_sdf(f, hs):                                             # soaked hair: middle parting, shoulder length, separate clumps with uneven tips
    N = len(WET_L); locks = [(ys, *soft_curve(ys, an), wd) for ys, an, wd in LOCKS]
    def s(x, y, z):
        zz = z + .20; a = np.arctan2(x, zz); rad = L(x, zz); h = 1.1 * np.clip(y - .35, 0, 1) * np.clip((z + .9) / .6, 0, 1); H = hs(x, y, z); n1 = noise(np.cos(a), np.maximum(y, -.4) * .5, np.sin(a), 4, 62)
        ph = (np.arctan2(np.where(x < 0, -1, 1) * L(x, h), zz) / np.pi + 1) / 2 * N + .30 * n1; c = np.floor(ph); u = np.abs(2 * (ph - c) - 1); tip = WET_L[c.astype(int) % N].astype(F); fine = .010 * np.abs(np.sin(a * 42 + 3 * n1))
        part = .05 * np.exp(-(x / .022) ** 2) * np.clip((z + .75) / .25, 0, 1) * (y > .6); crown = H - (.030 + .034 * (1 - u ** 3) + fine) + part; crown = smax(crown, (.10 - y) * .7, .06)
        rx = np.interp(y, [-2.4, -1.6, -1.0, -.5, 0, .3, .6, .9], [.80, .69, .70, .75, .79, .745, .70, .62]).astype(F); rz = np.interp(y, [-2.4, -1.6, -1.0, -.5, 0, .3, .6, .9], [.80, .70, .70, .76, .82, .845, .83, .74]).astype(F)
        gap = np.clip((-.45 - y) / .9, 0, 1); hang = np.abs((L(x / rx, zz / rz) - 1) * np.minimum(rx, rz)) - (.052 * (1 - gap * u ** 3) + .012 * (1 - u ** 2) + fine); hang = smax(smax(hang, (tip + .55 * u ** 1.6 - y) * .5, .03), y - .85, .10); d = smin(crown, hang, .10)
        e = np.interp(y, [-2.2, -1.2, -.4, .1, .4, .6, .8, .97], [.98, 1.12, 1.20, 1.14, .97, .72, .36, .0]).astype(F) + .05 * np.sin(y * 5.2 + 1.7 * x) + .025 * np.sin(y * 13 + 4 * x); d = smax(d, (e - np.abs(a)) * .6 * np.maximum(rad, .3), .035)
        near = np.abs(H) < .12
        for ys, ty, ta, wd in locks:
            ca = np.interp(y, ty, ta).astype(F); hw = wd * np.clip((y - ys[-1]) / .22, 0, 1) ** .6 * np.clip((ys[0] + .04 - y) / .12, 0, 1) ** .5; k = smax(H - .026, (np.abs(a - ca) * rad - hw) * .8, .016); d = smin(d, np.where((z > -.1) & near & (y < ys[0] + .04) & (y > ys[-1] - .03), k, 1.).astype(F), .014)
        return d.astype(F)
    return s
def ribbon_sdf(ax, y, z):
    bx, by = .99, -1.24; z = z - .20; d = ell(ax, y, z, (bx, by, .0), (.150, .085, .150)); d = np.minimum(d, ell(ax, y, z, (bx, by + .01, .15), (.065, .070, .055)))
    for sd in (-1, 1): u, v = ax - bx - sd * .19, y - by - .05 - sd * .0; d = np.minimum(d, L(L(u / .155, (v - .25 * sd * u) / .115) * .12 - .085, (z - .15) * .55) - .030); d = np.minimum(d, cap(ax, y, z, (bx, by, .15), (bx + sd * .13, by - .30, .13), .035, .050))
    return d
def parted_sdf(f, hs):                                          # flat parted hair that fits under a pallu
    w = f['width']; top = .86
    def s(x, y, z):
        ax = np.abs(x); d = ell(x, y, z, (0, .56, -.16), (.86 * w, .95, .95)) - .016 * np.abs(np.sin((ax * 1.2 + z * .35) * 34 + noise(x, y, z, 5, 61))) + .05 * np.exp(-(ax / .018) ** 2) * (y > .3)
        d = smin(d, hs(x, y, z) - .030 + .05 * np.exp(-(ax / .018) ** 2) * (y > .3) + .25 * np.clip((.42 - y) / .10, 0, 1), .03); return smax(d, -(y - (top - 1.05 * ax ** 1.2 - 1.3 * np.clip(.35 - z, 0, 2))), .05).astype(F)
    return s
def plaits_sdf(f, hs):                                          # parted hair combed back into two plaits: every comb line runs to the root of the plait
    w = f['width']; C = np.array([0, .54, -.16]); R = np.array([.68 * w, -.02, -.52]); A = (R - C) / np.linalg.norm(R - C); U = np.cross(A, [0, 0, 1.]); U /= np.linalg.norm(U); V = np.cross(A, U)
    def s(x, y, z):
        ax = np.abs(x); p = (ax - C[0], y - C[1], z - C[2]); u, v = (sum(a * b for a, b in zip(p, q)) for q in (U, V)); far = np.clip(1.5 * L(u, v) / (L(*p) + 1e-6) - .25, 0, 1); comb = .017 * far * np.abs(np.sin(np.arctan2(v, u) * 25 + .5 * noise(x, y, z, 4, 61))); part = .05 * np.exp(-(ax / .018) ** 2) * (y > .3); hl = y - (.98 - 1.05 * ax ** 1.2 - 1.3 * np.clip(.35 - z, 0, 2)); comb = comb * np.clip(hl / .22, 0, 1) * np.maximum(np.clip((y - .28) / .25, 0, 1), np.clip((-.30 - z) / .2, 0, 1))      # smooth along the hairline
        d = ell(x, y, z, tuple(C), (.87 * w, .96, .96)) - comb + part; d = smin(d, hs(x, y, z) - .030 + part + .25 * np.clip((.55 - y) / .45, 0, 1), .06); d = smax(d, -hl, .05); n = 11
        for i in range(n):
            t = i / (n - 1); k = 1 - t; c = [k * k * a + 2 * k * t * b + t * t * e for a, b, e in ((.68 * w, 1.06, .99), (-.02, -.26, -1.12), (-.52, -.46, .20))]; o = .055 * (-1) ** i; r = .165 - .035 * t; d = smin(d, ell(ax, y, z, (c[0] + o, c[1], c[2] + .4 * o), (r, .125, r)) - .008 * np.sin(y * 60 + ax * 50 * (-1) ** i), .025)
        d = smin(d, cap(ax, y, z, (.99, -1.26, .20), (1.0, -1.58, .24), .120, .035) - .012 * np.abs(np.sin(np.arctan2(ax - .99, z - .2) * 7)), .03); return np.minimum(d, ribbon_sdf(ax, y, z)).astype(F)
    return s
def hair_col(h):
    base = cloth_col(h.get('color', '#1a1412'), h.get('color', '#1a1412'), 'plain'); rib = hexlin(h.get('ribbon', '#b3161c')); gr = hexlin(h.get('grey_color', '#a39d93'))
    def s(p, n, ao):
        x, y, z = p.T; q = base(p, n, ao)
        if h.get('grey'): m = np.clip(h['grey'] + .75 * noise(x, y * .22, z * .8, 34, 67) + .35 * noise(x, y * .5, z, 4, 68), 0, .9); q = q * (1 - m)[:, None] + gr * (m * (.12 + .88 * ao))[:, None]
        if h.get('type') == 'plaits': r = ribbon_sdf(np.abs(x), y, z) < .012; q = np.where(r[:, None], rib * (.2 + .8 * ao)[:, None], q)
        return q
    return s
def collar_sdf(k=1., fit=None):                                           # small stand-up collar, closes the gap between a bare neck and the shirt
    cz, R0, top, flare, low = (*(fit or (.27 * k, .47 * k, -1.66 * (1 + .6 * (k - 1)), .55)), -2.75)[:5]
    def s(x, y, z):
        c = z + cz; R = R0 + flare * np.clip(-2.02 - y, 0, 1) ** 1.25; d = (np.abs(L(x, c) - R) - .042) * .85; d = smax(d, y - (top - .16 * c), .03); d = smax(d, low - y, .03)
        return smax(d, -smax(np.abs(x) - .025 - .30 * np.clip(y + 2.02, 0, 1), -c, .01), .02).astype(F)
    return s
def thin_sdf(ends=True):                                        # light shawl: one flat fold round the shoulders, two loose ends in front
    def s(x, y, z):
        th = np.arctan2(z + .22, x); n1 = noise(x, y, z, 2.3, 21); yy = y + 2.34 + .20 * np.sin(th) + .05 * n1; rr = L(x * .86, z + .20) - 1.02 - .30 * yy * -1; a = np.arctan2(yy, rr)
        d = (L(rr, yy * .62) - .20) * .8 - .035 * np.abs(np.sin(a * 5 + th + n1)) ** .7; ax = np.abs(x); e = np.where(x > 0, -4.7, -4.1); zz = .82 + .03 * np.sin(y * 2.2) + .045 * np.sin(ax * 22 + 2 * n1); u = ax - .66 - .05 * np.sin(y * 1.3); dr = np.clip((-2.3 - y) / 1.6, 0, 1)
        if not ends: return d.astype(F)      # for the panic run: the ends fly behind instead
        p = smax(smax(np.abs(u) - .20 - .14 * dr, np.abs(z - zz) - .055, .05), smax(e - y + .05 * np.sin(ax * 9), y + 2.30, .12), .05); return smin(d, p, .22).astype(F)
    return s

# ---------- clothes and hair for ordinary people today ----------
# All opt-in, like the extras above. NEW holds their own version numbers.
NEW = dict(shirt=1, frock=2, vest=2, sheet=4, kid=1, lapel=1, slipper=1, mop=1, fringe=2, temples=1)
SHIRT_B = (-2.62, -3.16, -3.70, -4.24, -4.78)
def shirt_buttons(bo): return tuple(b for i, b in enumerate(SHIRT_B) if i + 1 not in bo.get('lost', []))
def button_col(under, buttons, col):
    c = hexlin(col)
    def s(p, n, ao):
        q = under(p, n, ao); x, y, z = p.T; m = np.zeros(len(p))
        for b in buttons: m = np.maximum(m, (L(x, y - b) < .050) * (z > 0))
        return lerp(q, c, m) if m.any() else q
    return s
def frock_sdf():                                                # fitted top, a waist seam, then a gathered skirt to below the knee
    ty = np.array([-8.2, -7.2, -6.2, -5.3, -4.7, -4.45]); wx = np.array([1.52, 1.42, 1.28, 1.16, 1.06, .98]); wz = np.array([1.34, 1.25, 1.12, .96, .82, .74]); top = natural_sdf(())
    def s(x, y, z):
        c = z + .12; th = np.arctan2(c, x); t = np.clip((-4.45 - y) / 3.4, 0, 1); rx, rz = np.interp(y, ty, wx).astype(F), np.interp(y, ty, wz).astype(F); n1 = noise(x, y * .25, z, 1.4, 85)
        fo = (.035 + .13 * t ** .9) * np.abs(np.sin(th * 7 + 1.3 * n1)) ** .8 + .020 * np.exp(-((y + 4.75) / .25) ** 2) * np.abs(np.sin(th * 26)); sk = smax(smax((L(x / rx, c / rz) - 1) * np.minimum(rx, rz) * .85 - fo, y + 4.42, .10), -8.05 - y, .05)
        up = smax(top(x, y, z), -4.75 - y, .05); belt = smax((L(x / 1.05, c / .75) - 1) * .72, np.abs(y + 4.50) - .085, .04); return smin(smin(up, sk, .06), belt, .03).astype(F)
    return s
def vest_sdf():                                                 # sleeveless knitted sweater over the kurta: V neck, open armholes, ribbed edges
    base = natural_sdf(())
    def s(x, y, z):
        ax = np.sqrt(x * x + 1e-4); c = z + .12; th = np.arctan2(c, x); d = base(x, y, z) - .075
        v = np.where(c > 0, (ax - np.clip((y + 3.75) * .36, 0, 9)) * .9, L(ax / 1., (y + 2.05) / .75) * .7 - .45); arm = (L((ax - 1.55) / .58, (y + 2.98) / .86) - 1) * .6; hem = y + 5.75; cut = np.minimum(np.minimum(v, arm), hem)
        rib = .016 * np.abs(np.sin(th * 34)) * (hem < .42) + .012 * np.abs(np.sin(ax * 22 + 1.2 * np.sin(y * 9))) * (hem >= .42); d = d - rib - .028 * (cut < .17) * np.clip(cut / .03, 0, 1)
        return smax(d, -cut, .035).astype(F)
    return s
def vest_col(base):
    under = cloth_col(base, base, 'plain', 9)
    def s(p, n, ao):
        x, y, z = p.T; ax = np.abs(x); c = z + .12; hem = y + 5.75; v = np.where(c > 0, (ax - np.clip((y + 3.75) * .36, 0, 9)) * .9, 9); arm = (L((ax - 1.55) / .58, (y + 2.98) / .86) - 1) * .6; e = np.minimum(np.minimum(v, arm), hem - .22)
        return under(p, n, ao) * (1 - .30 * np.clip(1 - e / .17, 0, 1))[:, None]
    return s
def sheet_sdf():                                                # a plastic sheet against the rain, round the shoulders and down the back, open in front
    ys = np.array([-1.95, -2.25, -2.6, -3.0, -3.6, -4.6, -5.8]); ty, qx = soft_curve(ys, np.array([.66, 1.02, 1.46, 1.84, 2.16, 2.36, 2.40])); qz = soft_curve(ys, np.array([.60, .78, .98, 1.20, 1.42, 1.62, 1.72]))[1]
    def s(x, y, z):
        c = z + .14; th = np.arctan2(x, c); a = np.abs(th); t = np.clip((-2.2 - y) / 3.4, 0, 1.2); n1 = noise(x, y * .5, z, 1.7, 86)
        rx = np.interp(y, ty, qx).astype(F); rz = np.interp(y, ty, qz).astype(F)
        fold = (.02 + .12 * t) * (.5 + .5 * np.cos(2 * np.pi * (th * 1.75 + .45 * n1))) ** 1.6 + .035 * noise(x, y * .8, z, 3.0, 88)      # round folds that fall from the shoulders, narrow on top
        d = np.abs((L(x / rx, c / rz) - 1) * np.minimum(rx, rz) * .85 - fold) - .026; low = -4.55 - .95 * np.clip((a - .5) / 1.6, 0, 1) + .12 * np.sin(th * 5 + 1); gap = (a - (.26 + .20 * t + .05 * np.sin(y * 3))) * np.maximum(L(x, c), .3)
        return smax(smax(smax(d, low - y, .03), -gap * .8, .03), y + 1.98 + .10 * np.cos(th), .03).astype(F)
    return s
def sheet_col(base):
    b = hexlin(base)
    def s(p, n, ao): x, y, z = p.T; w = np.clip(noise(x, y, z, 3.4, 87) * .5 + .5, 0, 1); return np.tile(b.astype(F), (len(p), 1)) * ((.86 + .16 * w) * (.35 + .65 * ao))[:, None]
    return s
def lapel_sdf(fit):                                             # a turned-down shirt collar with two points
    cz, R0, top = fit
    def s(x, y, z):
        c = z + cz; u = top - y; stand = smax((np.abs(L(x, c) - R0) - .036) * .85, np.maximum(y - top, top - .55 - y), .03); a = np.abs(np.arctan2(x, c)); tip = .36 + .20 * np.exp(-((a - .55) / .28) ** 2)
        flap = (np.abs(L(x, c) - (R0 + .055 + .62 * np.clip(u, 0, 1))) - .030) * .80; flap = smax(smax(flap, u - tip, .03), -u - .01, .03); gap = np.where(c > 0, np.abs(x) - .05 - .42 * np.clip(u, 0, 1), 1.); return smin(smax(stand, -np.where(c > 0, np.abs(x) - .03, 1.), .02), smax(flap, -gap, .02), .03).astype(F)
    return s
def slip_parts(x, y, z, kind):                                  # an open shoe on the real foot. flip: rubber slipper, chappal: leather with a wide band, sandal: band and heel strap
    skin = foot_sdf()(x, y, z); u = np.clip((z + .40) / 1.25, 0, 1); hw = .225 + .045 * np.sin(u * 3.1); sole = smax((L(x / hw, (z - .20) / .73) - 1) * .25, np.abs(y + .165) - .045, .025); ax = np.abs(x)
    if kind == 'flip': k = np.clip((.60 - z) / .56, 0, 1); band = np.maximum(np.abs(ax - (.015 + .215 * k ** .8)) - .042, np.abs(z - .32) - .30)
    elif kind == 'chappal': band = np.minimum(np.abs(z - .36 - .25 * ax) - .135, np.maximum(np.abs(z - .64) - .045, np.abs(x + .13) - .10))
    else: band = np.minimum(np.minimum(np.abs(z - .46) - .085, np.abs(z - .20) - .075), np.maximum(np.abs(y - .10 + .25 * (z + .25)) - .055, z - .14))
    strap = smax(skin - .038, np.maximum(band, -.16 - y) * .8, .018); return skin, strap, sole
def slip_sdf(kind):
    def s(x, y, z): a, b, c = slip_parts(x, y, z, kind); return np.minimum(np.minimum(a, b), c).astype(F)
    return s
def slip_col(kind, skin, col, mud=0):
    k, c, m = hexlin(skin) * .92, hexlin(col), hexlin('#17120d')
    def s(p, n, ao):
        x, y, z = p.T; a, b, d = slip_parts(x, y, z, kind); q = np.where((a < np.minimum(b, d) - .002)[:, None], k, np.where((d < b)[:, None], c * .62, c)).astype(F)
        if mud: q = lerp(q, m, mud * np.clip((.03 - y) / .13 + 1.1 * noise(x, y, z, 7, 88), 0, 1))
        return q * ((.34 + .66 * ao) * (1 + .10 * noise(x, y, z, 9, 91)))[:, None]
    return s
MOP = [(-.86, .62, .30), (-.62, .50, .25), (-.36, .60, .26), (-.12, .44, .24), (.10, .56, .22), (.34, .66, .25), (.58, .56, .22), (.80, .66, .24)]       # clumps that fall on the forehead: angle, how low, width
WETF = [(-.70, .56, .115), (-.50, .41, .10), (-.33, .60, .09), (-.17, .37, .11), (.02, .52, .10), (.19, .43, .085), (.36, .62, .10), (.55, .46, .10), (.74, .60, .09)]
def fringe_sdf(hs, locks, thick, sweep, root=0):
    def s(x, y, z):
        rad = L(x, z + .14); a = np.arctan2(x, z + .14); H = hs(x, y, z); d = np.ones_like(H); thk = thick + root * np.clip((y - .72) / .30, 0, 1)
        for ca, lo, wd in locks:
            u = np.clip((1.32 - y) / (1.32 - lo), 0, 1.2); mid = ca + sweep * (u - .4) + .03 * np.sin(y * 9 + ca * 20); hw = wd * np.clip((y - lo) / .34, 0, 1) ** .7 * (.75 + .25 * u); e = np.abs(a - mid) * rad; k = smax(H - thk * (1 - .55 * np.clip(e / (hw + 1e-3), 0, 1) ** 2), e - hw, .02); d = smin(d, np.where((y < 1.36) & (y > lo - .03) & (z > -.1), k, 1.), .012)
        return d - .006 * np.abs(np.sin(a * 60 + y * 4))
    return s
def mop_sdf(f, hs):                                             # thick, slightly messy boy's hair
    under = crop_sdf(f, hs); fr = fringe_sdf(hs, MOP, .125, .16)
    def s(x, y, z):
        a = np.arctan2(x, z + .14); n1 = noise(x, y, z, 3.6, 69); c = np.abs(np.sin(a * 5.5 + y * 3.2 + 2.4 * n1)) ** .8; line = np.interp(np.abs(a), *CROP).astype(F) - .05; up = np.clip((y - line) / .30, 0, 1); top = np.clip((y - .35) / .8, 0, 1)
        d = hs(x, y, z) - (.05 + (.085 + .10 * top) * (.45 + .55 * c)) * up ** .7 - .012 * np.abs(np.sin(a * 34 + 3 * n1 + y * 6)); d = smax(d, (line - y) * .7, .04); return smin(smin(d, under(x, y, z), .03), fr(x, y, z), .035).astype(F)
    return s
def wetcrop_sdf(f, hs):                                         # close-cut wet hair with an uneven fringe stuck to the forehead
    under = crop_sdf(f, hs); fr = fringe_sdf(hs, WETF, .036, -.05, .085); return lambda x, y, z: smin(under(x, y, z), fr(x, y, z), .05).astype(F)
def temples_col(h):                                             # grey only at the temples and sideburns
    under = hair_col({k: v for k, v in h.items() if k != 'grey'}); gr = hexlin(h.get('grey_color', '#8f8a82'))
    def s(p, n, ao): x, y, z = p.T; m = h['temples'] * np.clip((np.abs(x) - .50) / .20, 0, 1) * np.clip((.95 - y) / .45, 0, 1) * np.clip((z + .75) / .4, 0, 1) * np.clip(.62 + .8 * noise(x, y * .25, z, 34, 67), 0, 1); return under(p, n, ao) * (1 - m)[:, None] + gr * (m * (.12 + .88 * ao))[:, None]
    return s

# ---------- hands, feet, horse ----------
HAND = dict(flat=(.10, .08, .16), grip=(.95, 1.05, -.02), claw=(.42, .55, .24), cup=(.45, .30, .02), point=(1.15, 1.2, .0), fist=(1.45, 1.5, -.02))
def hand_sdf(pose, kid=False):                                  # kid: short round fingers and a soft palm
    c1, c2, spread = HAND[pose]; kl, kr = (.66, 1.16) if kid else (1, 1)
    def s(x, y, z):
        d = ell(x, y, z, (0, .32, 0), (.27, .38, .115)); d = smin(d, cap(x, y, z, (0, -.25, 0), (0, .10, 0), .145, .15), .12)
        for i in range(4):
            u = (i - 1.5) / 1.5; ln = (.27, .31, .29, .22)[i]; a = c1; b = c2
            ln = ln * kl
            if pose == 'point' and i == 0: a = b = .04
            p = np.array([-(u * .19), .62 - .05 * u * u, .0]); lat = -u * spread; r = .062 * kr
            for k, (m, an) in enumerate(((1., a), (.80, a + b), (.66, a + b * 1.75))):
                q = p + ln * m * np.array([np.sin(lat), np.cos(lat) * np.cos(an), np.sin(an)]); d = smin(d, cap(x, y, z, p, q, r, r * .86), .035); d = smin(d, ell(x, y, z, q, (r, r, r)), .02); p = q; r *= .88
            if pose == 'claw': d = smin(d, cap(x, y, z, p, p + .17 * np.array([np.sin(lat) * .3, .55, .83]), .034, .006), .02)
        p = np.array([-.24, .16, .04]); an = .55 if pose in ('grip', 'cup', 'point') else .15
        if pose == 'fist': d = smin(d, cap(x, y, z, p, (-.27, .42, .25), .080, .072), .05); d = smin(d, cap(x, y, z, (-.27, .42, .25), (-.03, .50, .40), .070, .060), .03)      # the thumb lies across the closed fingers
        else:
         for k, m in enumerate((.26, .22)):
            q = p + m * np.array([-.72 + .45 * k * (an > .3), .62, an + .2 * k]); d = smin(d, cap(x, y, z, p, q, .078 - .01 * k, .066 - .01 * k), .05); p = q
        return (d + .0025 * np.sin(y * 60) * (z < 0)).astype(F)
    return s
def foot_sdf():
    def s(x, y, z):
        d = cap(x, y, z, (0, .30, -.25), (0, .02, .02), .17, .17); d = smin(d, ell(x, y, z, (0, .0, .30), (.22, .13, .46)), .12); d = smin(d, ell(x, y, z, (0, -.02, -.28), (.17, .16, .19)), .08)
        for i in range(5): d = smin(d, ell(x, y, z, (-.17 + i * .085, -.03, .74 - .035 * i), (.055 - .004 * i, .055, .12 - .008 * i)), .025)
        return d.astype(F)
    return s
def kid_foot_sdf():                                             # a child's bare foot: the heel and the ankle run smoothly into the leg
    def s(x, y, z):
        d = cap(x, y, z, (0, .62, -.10), (0, .10, -.10), .168, .172); d = smin(d, ell(x, y, z, (0, -.01, -.19), (.172, .165, .20)), .16); d = smin(d, ell(x, y, z, (0, .0, .28), (.205, .135, .44)), .20)
        for i in range(5): d = smin(d, ell(x, y, z, (-.155 + i * .078, -.045, .67 - .035 * i), (.056 - .005 * i, .056, .10 - .008 * i)), .025)
        return d.astype(F)
    return s
def bare_sdf():                                                 # a thin, long bare foot for close pictures of feet: heel, ankle bones, arch, five separate toes with long nails
    T = []
    for i in range(5):
        x = -.185 + .094 * i; z = .66 - (.0, .0, .035, .085, .15)[i]; r = (.078, .058, .055, .051, .049)[i]; n = (.17, .19, .175, .155, .13)[i]; o = .035 * (i - 1.6); T.append((r, (x, -.055, z), (x + o * .6, .000, z + n), (x + o, -.085, z + n * 1.95), (x + o * 1.15, -.105, z + n * 1.95 + .115)))
    def s(x, y, z):
        d = cap(x, y, z, (0, .46, -.17), (0, .10, -.14), .145, .150); d = smin(d, ell(x, y, z, (0, -.02, -.33), (.165, .165, .205)), .09); d = smin(d, ell(x, y, z, (-.155, .17, -.13), (.055, .075, .075)), .05); d = smin(d, ell(x, y, z, (.150, .12, -.15), (.055, .075, .075)), .05); d = smin(d, cap(x, y, z, (0, .40, -.25), (0, .03, -.40), .045, .075), .08)
        m = cap(x * .82, y, z, (0, .06, .0), (-.01, -.045, .52), .155, .095); d = smin(d, m, .10); d = smin(d, ell(x, y, z, (-.13, -.075, .58), (.115, .095, .15)), .05); d = smin(d, ell(x, y, z, (.10, -.085, .50), (.130, .085, .15)), .05); d = smax(d, -ell(x, y, z, (-.20, -.20, .10), (.17, .105, .27)), .07)
        for r, a, b, c, e in T: d = smin(d, cap(x, y, z, (a[0] * .30, .165, .10), (a[0], .015, a[2] - .03), .012, .022), .040)      # the sinews
        for r, a, b, c, e in T: t = smin(cap(x, y, z, a, b, r, r * .92), cap(x, y, z, b, c, r * .92, r * .80), .018); t = smin(t, ell(x, y, z, b, (r * 1.10, r * 1.05, r * 1.10)), .015); t = smin(t, cap(x, y, z, (c[0], c[1] + r * .30, c[2] + r * .2), e, .034, .010), .006); d = smin(d, t, .020)
        return smax(d, -.185 - y, .02).astype(F)
    return s
def bare_col(p, n, ao):
    q = limb_col(p, n, ao); nail = (p[:, 2] > .66 + .095) & (n[:, 1] > .25); T = [(-.185 + .094 * i, .66 - (.0, .0, .035, .085, .15)[i], (.17, .19, .175, .155, .13)[i], .035 * (i - 1.6)) for i in range(5)]; k = np.zeros(len(p))
    for x, z, m, o in T: k = np.maximum(k, np.clip((p[:, 2] - (z + m * 1.95 + .030)) / .03, 0, 1) * (np.abs(p[:, 0] - x - o * 1.05) < .07))
    dirt = np.clip((-.09 - p[:, 1]) / .10, 0, 1); q = q * (1 - .62 * k)[:, None] * np.stack([1 - .10 * k, 1 - .22 * k, 1 - .34 * k], 1); return q * (1 - .38 * dirt)[:, None]
def limb_col(p, n, ao): return np.repeat((.30 + .70 * ao)[:, None] * (1 + .10 * noise(p[:, 0], p[:, 1], p[:, 2], 9, 91))[:, None], 3, 1)
def horse_sdf():
    def s(x, y, z):
        ax = np.sqrt(x * x + .002); d = ell(x, y, z, (0, 5.6, -.2), (1.25, 1.45, 2.7)); d = smin(d, ell(x, y, z, (0, 5.8, 1.7), (1.12, 1.45, 1.2)), .5); d = smin(d, ell(x, y, z, (0, 5.9, -2.0), (1.2, 1.4, 1.1)), .5)
        d = smin(d, cap(x, y, z, (0, 6.5, 2.1), (0, 9.0, 3.5), .95, .56), .5); d = smin(d, cap(x, y, z, (0, 9.05, 3.55), (0, 7.75, 5.05), .56, .33), .22); d = smin(d, ell(x, y, z, (0, 7.65, 5.15), (.34, .34, .30)), .12); d = smax(d, -ell(ax, y, z, (.17, 7.72, 5.42), (.07, .09, .10)), .04)
        d = smax(d, -ell(ax, y, z, (.52, 8.75, 4.05), (.16, .20, .20)), .08); d = smin(d, cap(ax, y, z, (.26, 9.45, 3.35), (.34, 10.05, 3.3), .16, .03), .08)
        for sx, zz in ((.62, 1.75), (.62, -2.15)): d = smin(d, cap(ax, y, z, (sx, 5.0, zz), (sx, 2.6, zz + .12), .50, .26), .3); d = smin(d, cap(ax, y, z, (sx, 2.6, zz + .12), (sx, .45, zz), .26, .19), .1); d = smin(d, cap(ax, y, z, (sx, .45, zz), (sx, .05, zz + .10), .24, .34), .1)
        t = np.clip((y - 6.4) / 3.2, 0, 1); mz = 1.35 + 1.75 * t; d = smin(d, L(x * 1.6, z - mz) * .7 - .26 + .10 * np.sin(y * 14 + 3 * noise(x, y, z, 3, 95)) + np.clip(np.abs(y - 8.0) - 1.7, 0, 9), .12)
        return smin(d, cap(x, y, z, (0, 6.2, -3.0), (0, 2.6, -3.7), .30, .16) + .05 * np.sin(x * 30 + y * 3), .15).astype(F)
    return s
def horse_col(c):
    skin, cl, go = hexlin(c.get('skin', '#8f8c86')), hexlin(c.get('cloth', '#6b0f14')), hexlin(c.get('accent', '#c08a26'))
    def s(p, n, ao):
        x, y, z = p.T; q = np.tile(skin.astype(F), (len(p), 1)) * (1 + .22 * noise(x, y, z, 2.6, 96) + .10 * noise(x, y, z, 8, 97))[:, None]; hang = 4.3 + .22 * np.abs(np.sin(z * 4)); m = (np.abs(z + .15) < 1.75) & (y > hang) & (y < 9); q = lerp(q, cl, m * .96)
        q = lerp(q, go, (m & ((y < hang + .20) | (np.abs(np.abs(z + .15) - 1.62) < .10) | (L(np.mod(z * 1.4, 1) - .5, np.mod(y * 1.4, 1) - .5) < .14))) * .9); q = lerp(q, go, (np.abs((y - 8.35) + .85 * (z - 4.3)) < .06) * (y > 7.4) * .9); q = lerp(q, [.03, .025, .03], ((y < .5) | (L(np.abs(x) - .52, y - 8.75, z - 4.05) < .24)) * .85)
        return q * (.15 + .85 * ao)[:, None]
    return s

# ---------- mesh building and cache ----------
def build(path, f, col, lo, hi, h, scene=None, steps=(.03, .08, .16, .30, .5)):
    ax = [np.arange(lo[i], hi[i], h, F) for i in range(3)]; V = np.empty([len(a) for a in ax], F)
    for i in range(0, len(ax[0]), 24): X, Y, Z = np.meshgrid(ax[0][i:i + 24], ax[1], ax[2], indexing='ij'); V[i:i + 24] = f(X, Y, Z)
    V[[0, -1]] = np.maximum(V[[0, -1]], .01); V[:, [0, -1]] = np.maximum(V[:, [0, -1]], .01); V[:, :, [0, -1]] = np.maximum(V[:, :, [0, -1]], .01)
    v, t, _, _ = measure.marching_cubes(V, 0, spacing=(h, h, h)); v = (v + np.array(lo)).astype(F); e = h * .8; g = lambda q: f(q[:, 0], q[:, 1], q[:, 2]); I = np.eye(3, dtype=F) * e
    n = np.stack([g(v + I[k]) - g(v - I[k]) for k in range(3)], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; sc = scene or g; occ = np.zeros(len(v), F); w = 1.
    for s in steps: occ += w * np.clip(s - sc(v + n * s), 0, s) / s; w *= .72
    c = np.clip(col(v, n, np.clip(1 - occ * .62, 0, 1)), 0, 1).astype(F); a, b, d = (v[t[:3000, k]] for k in range(3))
    if np.einsum('ij,ij->i', np.cross(b - a, d - a), n[t[:3000, 0]]).mean() < 0: t = t[:, ::-1]
    tmp = path + '.tmp'
    with open(tmp, 'wb') as o: o.write(struct.pack('<4sII', b'VH3D', len(v), t.size)); o.write(v.tobytes()); o.write(n.astype(F).tobytes()); o.write(c.tobytes()); o.write(t.astype(np.uint32).tobytes())
    os.replace(tmp, path); return len(v)

def parts_of(ch):
    """Every mesh a character needs: name -> (numbers that define it, builder(path, quality))."""
    f = {**FACE, **ch.get('face', {})}; look = ch.get('look', {}); hair = ch.get('hair', {}); hw = ch.get('headwear', {}); sh = ch.get('shawl', {}); bo = ch.get('body', {}); P = {}
    if ch.get('kind') == 'horse':
        return {'horse': (look, lambda p, q: build(p, horse_sdf(), horse_col(look), (-1.8, -.2, -4.4), (1.8, 10.4, 5.8), .055 / q, steps=(.1, .3, .7)))}
    hs = head_sdf(f); extra = [hs]
    hwt = hw.get('type', 'none'); turb = turban_sdf(f, hw) if hwt == 'turban' else None; dr = bo.get('build') == 'natural' and bo.get('type') == 'sari'; pal = (veil_sdf if dr else pallu_sdf)(f, hw) if hwt == 'pallu' else None; ht = hair.get('type', 'none'); ha = mop_sdf(f, hs) if ht == 'mop' else wetcrop_sdf(f, hs) if ht == 'fringe' else crop_sdf(f, hs, hwt in ('topi', 'turban')) if ht == 'crop' else plaits_sdf(f, hs) if ht == 'plaits' else parted_sdf(f, hs) if ht == 'parted' else wet_sdf(f, hs) if ht == 'wet' else hair_sdf(f, hair) if ht != 'none' else None; shw = sheet_sdf() if sh.get('type') == 'sheet' else thin_sdf() if sh.get('type') == 'thin' else shawl_sdf() if sh.get('type', 'wrap') != 'none' else None
    nat = bo.get('build') == 'natural' and bo.get('type', 'kurta') in ('kurta', 'sherwani')
    cp = monkey_sdf(f) if hwt == 'monkey' else topi_sdf(f, hw) if hwt == 'topi' else None; co = collar_sdf(1. if f.get('child') else head_scale(bo), ((.33, .47, -1.84, .06, -2.62) if nat else (.27, .47, -1.84, .55)) if f.get('child') else (.27, .47, -1.66, .06, -2.44) if nat else None) if bo.get('collar') else None
    cut = bo.get('cut') if nat else None; vst = vest_sdf() if nat and bo.get('vest') else None
    if co and bo.get('collar') == 'shirt': co = lapel_sdf((.33, .47, -1.80) if f.get('child') else (.27, .47, -1.66))
    new = lambda *n: [[[k, OPT[k]] for k in n if k in (hwt, ht, sh.get('type')) or (k == 'collar' and co) or (k == 'grey' and hair.get(k)) or (k == 'natural' and nat) or (k == 'sari' and dr) or (k == 'veil' and dr and pal) or (k in ('child', 'jowl', 'jaw', 'snub', 'soft_mouth', 'tuck') and f.get(k))]]; tag = lambda *n: [t for t in new(*n) if t]      # empty for older characters
    extra += [e for e in (turb, pal, ha, shw) if e] + [e for e in (cp, co) if e]
    def scene(q):
        d = extra[0](*q.T)
        for e in extra[1:]: d = np.minimum(d, e(*q.T))
        return d
    lo = -.25 + (-2.05 + .25) * max(1, f['length']); P['head'] = ([f, look, hwt, hair, bool(shw)] + tag('monkey', 'topi', 'plaits', 'parted', 'crop', 'collar', 'thin', 'wet', 'child', 'jowl', 'jaw', 'snub', 'soft_mouth', 'veil', 'natural', 'tuck'), lambda p, q: build(p, hs, head_col(f, look), (-1.12, lo, -1.15), (1.12, 1.52, 1.32), .0125 / q, scene))
    P['teeth'] = ([f, look.get('teeth')] + tag('child', 'soft_mouth'), lambda p, q: build(p, teeth_sdf(f), teeth_col(f, look), (-.42, -.25 + (-1.05 + .25) * f['length'], .40), (.42, -.45, .80), .0065 / q))
    if turb: P['headwear'] = ([hw, f['width']], lambda p, q: build(p, turb, cloth_col(hw.get('color', '#b3561a'), hw.get('accent', '#e8b04a'), 'turban'), (-1.45, .20, -1.6), (1.45, 2.2, 1.35), .0145 / q, scene))
    if pal: P['headwear'] = ([hw, f['width']] + tag('veil'), lambda p, q: build(p, pal, cloth_col(hw.get('color', '#1f5a4d'), hw.get('accent', '#c9862b'), 'veil' if dr else 'border'), (-1.9, -4.9, -1.9) if dr else (-1.7, -3.0, -1.9), (1.9 if dr else 1.7, 1.85, 1.2), .020 / q, scene))
    if cp: P['headwear'] = ([hw, f, hair] + tag('monkey', 'topi'), lambda p, q: build(p, cp, cloth_col(hw.get('color', '#5a3a26'), hw.get('accent', '#5a3a26'), 'plain'), (-1.35, -2.45, -1.5), (1.35, 1.95, 1.35), .0155 / q, scene))
    if ha and (ht in NEW or hair.get('temples')): P['hair'] = ([hair, f, hwt, [NEW['mop'], NEW['fringe'], NEW['temples']]], lambda p, q: build(p, ha, (temples_col if hair.get('temples') else hair_col)(hair), (-1.25, -1.0, -1.40), (1.25, 1.95, 1.25), .0155 / q, scene))
    elif ha and (ht in OPT or hair.get('grey')): lo_h, hi_h = {'parted': ((-1.1, -.95, -1.35), (1.1, 1.75, 1.1)), 'plaits': ((-1.65, -2.15, -1.3), (1.65, 1.75, 1.1)), 'crop': ((-1.15, -1.0, -1.35), (1.15, 1.85, 1.1)), 'wet': ((-1.15, -2.45, -1.35), (1.15, 1.75, 1.15))}.get(ht, ((-1.35, -3.6, -1.7), (1.35, 1.75, 1.15))); P['hair'] = ([hair, f, hwt] + tag('plaits', 'parted', 'crop', 'grey', 'wet', 'veil', 'natural'), lambda p, q: build(p, ha, hair_col(hair), lo_h, hi_h, .0155 / q, scene))
    elif ha: P['hair'] = ([hair, f['width']], lambda p, q: build(p, ha, cloth_col(hair.get('color', '#1a1412'), hair.get('color', '#1a1412'), 'plain'), (-1.35, -3.6, -1.7), (1.35, 1.75, 1.15), .0165 / q, scene))
    if co: P['collar'] = ([bo.get('color'), bo.get('size'), f, sh, hair] + tag('collar', 'natural') + ([['lapel', NEW['lapel']]] if bo.get('collar') == 'shirt' else []), lambda p, q: build(p, co, cloth_col(bo.get('color', '#5b4632'), bo.get('color', '#5b4632'), 'plain', 5), (-1.4, -2.85, -1.6), (1.4, -1.3, 1.2), .0175 / q, scene))
    if shw and sh.get('type') == 'thin': P['shawl'] = ([sh, f, hair] + tag('thin', 'natural'), lambda p, q: build(p, shw, cloth_col(sh.get('color', '#8b8b8b'), sh.get('accent', '#6f6f6f'), sh.get('pattern', 'plain')), (-1.9, -5.0, -1.9), (1.9, -1.4, 1.6), .0195 / q, scene))
    if shw and sh.get('type') == 'thin': lp = thin_sdf(False); P['loop'] = ([sh, 'loop'] + tag('thin'), lambda p, q: build(p, lp, cloth_col(sh.get('color', '#8b8b8b'), sh.get('accent', '#6f6f6f'), sh.get('pattern', 'plain')), (-1.9, -3.4, -1.9), (1.9, -1.4, 1.6), .0195 / q))
    elif shw and sh.get('type') == 'sheet': P['shawl'] = ([sh, NEW['sheet']], lambda p, q: build(p, shw, sheet_col(sh.get('color', '#2f6b45')), (-2.8, -5.9, -2.3), (2.8, -1.6, 2.1), .0225 / q, steps=(.08, .2, .45)))
    elif shw: P['shawl'] = (sh, lambda p, q: build(p, shw, cloth_col(sh.get('color', '#31706f'), sh.get('accent', '#c9a25a'), sh.get('pattern', 'butti')), (-2.0, -3.5, -2.1), (2.0, -1.0, 1.9), .0195 / q, scene))
    k = bo.get('type', 'kurta')
    if dr: P['body'] = ([bo] + tag('sari'), lambda p, q: build(p, sari_sdf(), sari_col(bo.get('color', '#5b4632'), bo.get('accent', '#8a6a3a')), (-1.95, -9.9, -1.8), (1.95, -1.6, 1.6), .034 / q, steps=(.08, .2, .45)))
    if vst: P['vest'] = ([bo['vest'], NEW['vest']], lambda p, q: build(p, vst, vest_col(bo['vest']), (-1.6, -5.95, -1.4), (1.6, -1.7, 1.2), .024 / q, steps=(.08, .2, .45)))
    if cut:
        bt = shirt_buttons(bo) if cut == 'shirt' else (); bs = natural_sdf(bt, -7.) if cut == 'shirt' else frock_sdf(); bc = button_col(cloth_col(bo.get('color', '#5b4632'), bo.get('color', '#5b4632'), 'plain', 5), bt, bo.get('buttons', '#e8e2d2')); P['body'] = ([bo, NEW[cut]], lambda p, q: build(p, bs, bc, (-2.0, -8.3, -1.8), (2.0, -1.6, 1.7), .030 / q, steps=(.08, .2, .45)))
    elif nat:
        P['body'] = ([bo] + tag('natural'), lambda p, q: build(p, natural_sdf(), cloth_col(bo.get('color', '#5b4632'), bo.get('accent', '#8a6a3a'), 'hem' if k == 'sherwani' else 'plain', 5), (-1.9, -7.4, -1.5), (1.9, -1.6, 1.3), .034 / q, steps=(.08, .2, .45)))
    if bo.get('kid_hands'):
        P['kid-foot'] = (['kid-foot', 1], lambda p, q: build(p, kid_foot_sdf(), limb_col, (-.4, -.35, -.55), (.4, .72, 1.0), .018))
        for hk in HAND: P[f'kid-{hk}'] = (['kid', hk, NEW['kid']], (lambda k: lambda p, q: build(p, hand_sdf(k, True), limb_col, (-.75, -.45, -.45), (.60, 1.75, 1.15), .018))(hk))
    if nat or dr:
        if bo.get('shoes') and bo.get('shoe_type'): P['shoe'] = ([bo['shoes'], bo['shoe_type'], bo.get('mud', 0), look.get('skin'), NEW['slipper']], lambda p, q: build(p, slip_sdf(bo['shoe_type']), slip_col(bo['shoe_type'], look.get('skin', '#b58863'), bo['shoes'], bo.get('mud', 0)), (-.4, -.35, -.65), (.4, .72, 1.1), .016 / q))
        elif bo.get('shoes'): P['shoe'] = ([bo['shoes'], look.get('skin'), OPT['shoe']], lambda p, q: build(p, shoe_sdf(), shoe_col(look.get('skin', '#b58863'), bo['shoes']), (-.4, -.35, -.65), (.4, .72, 1.1), .020 / q))
    elif k != 'none': P['body'] = (bo, lambda p, q: build(p, body_sdf(k), cloth_col(bo.get('color', '#5b4632'), bo.get('accent', '#8a6a3a'), {'sherwani': 'hem', 'sari': 'sari'}.get(k, 'plain'), 5), (-1.9, -9.9 if k == 'sari' else -7.4, -1.5), (1.9, -1.9, 1.3), .045 / q, steps=(.08, .2, .45)))
    return P
def shared_parts(extra=()):
    P = {f'hand-{k}': (k, (lambda k: lambda p, q: build(p, hand_sdf(k), limb_col, (-.75, -.45, -.45), (.60, 1.75, 1.15), .018))(k)) for k in HAND}
    P['foot'] = ('foot', lambda p, q: build(p, foot_sdf(), limb_col, (-.4, -.35, -.65), (.4, .6, 1.0), .022))
    if 'foot-bare' in extra: P['foot-bare'] = (['bare', 2], lambda p, q: build(p, bare_sdf(), bare_col, (-.42, -.32, -.70), (.46, .86, 1.36), .0135))
    return P
def ensure(ch, cache, crowd=False, log=print, extra=()):
    """Build whatever is missing in the cache and return {part: file name}."""
    os.makedirs(cache, exist_ok=True); q = .42 if crowd else 1.; out = {}
    for name, (nums, fn) in (parts_of(ch) if ch else shared_parts(extra)).items():
        key = hashlib.sha1(json.dumps([VERSION, name, nums, q], sort_keys=True, default=float).encode()).hexdigest()[:14]; fnm = f'{name}-{key}.bin'
        if not os.path.exists(os.path.join(cache, fnm)): n = fn(os.path.join(cache, fnm), q); log(f"  built {ch['id'] if ch else 'shared'}/{name}{' (crowd)' if crowd else ''}: {n} points")
        out[name] = fnm
    return out
