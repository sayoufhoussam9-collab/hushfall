# Prints the level of a recording every 100 ms, so gaps in the sound are easy to see.
import sys, wave, struct, math
w = wave.open(sys.argv[1]); sr = w.getframerate(); ch = w.getnchannels(); n = w.getnframes()
data = w.readframes(n); a = struct.unpack('<%dh' % (len(data) // 2), data)
step = sr // 10; out = []
for i in range(0, n - step, step):
    s = sum(a[(i + k) * ch] ** 2 for k in range(0, step, 4)) / (step / 4)
    out.append('%.1f:%d' % (i / sr, round(10 * math.log10(s / 32768 ** 2 + 1e-12))))
print('LEVELS', ' '.join(out))
