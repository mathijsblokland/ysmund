"""Maakt een ruw geluid klaar: stilte eraf, op lengte, even hard, en klein opgeslagen.
   python bewerk.py ruw.wav klaar.mp3 <seconden> [--rond]      --rond: naadloos herhalend (achtergrond)"""
import sys
import numpy as np, soundfile as sf

def schoon(x, sr, laag=45, hoog=11000):              # gerommel onderin, en de fluittoon die het model soms rond 14 kHz maakt
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / sr)
    return np.fft.irfft(f * np.clip((fr - laag * .6) / (laag * .4), 0, 1) * np.clip((hoog * 1.15 - fr) / (hoog * .15), 0, 1), len(x))

def klaar(x, sr, sec, rond):
    x = np.asarray(x, float); x = x.mean(axis=1) if x.ndim > 1 else x
    if not len(x) or np.abs(x).max() < 1e-4: raise SystemExit('stil: het model gaf geen geluid')
    x = schoon(x, sr)
    if rond:
        f = min(int(2 * sr), len(x) // 4); a = np.sqrt(np.linspace(0, 1, f)); y = x[:len(x) - f].copy()
        y[:f] = y[:f] * a + x[-f:] * a[::-1]                                       # het eind loopt over in het begin
        return np.tanh(y / (np.sqrt((y ** 2).mean()) + 1e-9) * .08)
    stap = int(.01 * sr); n = max(1, len(x) // stap); rms = np.array([np.sqrt((x[i * stap:(i + 1) * stap] ** 2).mean()) for i in range(n)]); top = rms.max()
    begin = int(np.argmax(rms > top * .03)); eind = n; stil = 0
    for i in range(begin + int(sec * 40), n):          # na 40% van de lengte: stop bij een stilte van 0,15 seconde
        stil = stil + 1 if rms[i] < top * .015 else 0
        if stil >= 15: eind = i - 14; break
    eind = min(eind, begin + int(sec * 160))           # en nooit langer dan 1,6 keer zo lang
    y = x[max(0, begin * stap - int(.004 * sr)):eind * stap].copy(); i, u = min(len(y), int(.003 * sr)), min(len(y), int(max(.04, sec * .2) * sr))
    y[:i] *= np.linspace(0, 1, i); y[-u:] *= np.linspace(1, 0, u) ** 1.5
    return y / np.abs(y).max() * .89

if __name__ == '__main__':
    x, sr = sf.read(sys.argv[1]); rond = '--rond' in sys.argv; y = klaar(x, sr, float(sys.argv[3]), rond)
    sf.write(sys.argv[2], y, sr, format='MP3', subtype='MPEG_LAYER_III', bitrate_mode='CONSTANT', compression_level=.7 if rond else .55)
    print(f'{len(y) / sr:.2f}')
