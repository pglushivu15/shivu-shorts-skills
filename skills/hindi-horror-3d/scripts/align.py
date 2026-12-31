"""Finds when each script word is spoken. The script is always the truth; the recogniser only gives times."""
import difflib, re, subprocess, unicodedata
import numpy as np
def norm(w):
    w = unicodedata.normalize('NFD', w); w = re.sub(r'[^\u0900-\u097Fa-zA-Z0-9]', '', w)
    for a, b in (('ँ', 'ं'), ('़', ''), ('ी', 'ि'), ('ू', 'ु'), ('ै', 'े'), ('ौ', 'ो'), ('श', 'स'), ('ष', 'स'), ('ण', 'न'), ('ः', ''), ('्', '')): w = w.replace(a, b)
    return w.lower()
def align(voice, lines, model='small', language='hi'):
    from faster_whisper import WhisperModel
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout; x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; dur = len(x) / 16000
    seg, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(x, language=language, beam_size=5, word_timestamps=True, condition_on_previous_text=False, initial_prompt=' '.join(' '.join(l) for l in lines)[:400]); heard = [(w.word, w.start, w.end) for s in seg for w in s.words]
    # line up letters, not words, so small spelling differences do not matter
    A = []; own = []; B = []; tm = []
    flat = [(i, j, w) for i, l in enumerate(lines) for j, w in enumerate(l)]
    for k, (_, _, w) in enumerate(flat):
        for c in norm(w): A.append(c); own.append(k)
    for w, s, e in heard:
        c = norm(w)
        for n, ch in enumerate(c): B.append(ch); tm.append((s + (e - s) * n / len(c), s + (e - s) * (n + 1) / len(c)))
    T = {}
    for a, b, n in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for q in range(n): T.setdefault(own[a + q], []).append(tm[b + q])
    size = {k: max(1, len(norm(w))) for k, (_, _, w) in enumerate(flat)}; W = [None] * len(flat)
    for k, v in T.items():
        if len(v) >= max(1, size[k] * .4): W[k] = [min(a for a, _ in v), max(b for _, b in v)]
    last = -1.
    for k in range(len(W)):                                      # times must move forward
        if W[k] and W[k][0] < last - .05: W[k] = None
        elif W[k]: last = W[k][1]
    k = 0
    while k < len(W):                                            # share the gap between words that were not heard
        if W[k]: k += 1; continue
        e = k
        while e < len(W) and not W[e]: e += 1
        a = W[k - 1][1] if k else 0.; b = W[e][0] if e < len(W) else dur; tot = sum(size[q] for q in range(k, e)); b = max(b, a + .05 * (e - k)); p = a
        for q in range(k, e): d = (b - a) * size[q] / tot; W[q] = [p, p + d]; p += d
        k = e
    env = np.sqrt(np.convolve(x ** 2, np.ones(800) / 800, 'same')); th = max(.006, np.percentile(env, 95) * .07)
    def onset(t):                                                # snap a line start to where sound really begins
        c = int(t * 16000)
        if env[min(len(env) - 1, c + 400)] <= th:                # still silent here: jump ahead to the next sound
            q = np.where(env[c:c + int(1.6 * 16000)] > th)[0]; return (c + q[0]) / 16000 if len(q) else t
        while c > 0 and c > (t - .25) * 16000 and env[c - 1] > th: c -= 1
        return c / 16000
    out = []; k = 0
    for i, l in enumerate(lines):
        ws = [[w, round(W[k + n][0], 3), round(max(W[k + n][1], W[k + n][0] + .06), 3)] for n, w in enumerate(l)]; got = sum(1 for n in range(len(l)) if (k + n) in T) / max(1, len(l)); s = onset(ws[0][1])
        ws[0][1] = round(s, 3)
        for n in range(len(ws)):                                 # keep the words after it in order
            lo = ws[n - 1][2] if n else s; ws[n][1] = round(max(ws[n][1], lo), 3); ws[n][2] = round(max(ws[n][2], ws[n][1] + .08), 3)
        out.append(dict(start=ws[0][1], end=ws[-1][2], match=round(got, 2), words=ws)); k += len(l)
    for a, b in zip(out, out[1:]):
        if b['start'] < a['end']: b['start'] = b['words'][0][1] = a['end']
    return dict(duration=round(dur, 3), lines=out)
