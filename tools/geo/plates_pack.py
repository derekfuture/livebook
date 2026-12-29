"""高程网格无损压成一行字（plates_height.txt）：先用左、上、左上三格猜这一格，只记差多少；差值小的一个字，大的四个字。
解法在 src/lessons/kit/plates.js 的 decodeHeight，两边一起改。"""
import numpy as np

ABC = [c for c in map(chr, range(32, 127)) if c not in '"\\~`']


def pack(z):
    a = z.astype(int); up = np.vstack([np.zeros((1, a.shape[1]), int), a[:-1]])
    lf = np.hstack([np.zeros((a.shape[0], 1), int), a[:, :-1]]); ul = np.hstack([np.zeros((a.shape[0], 1), int), up[:, :-1]])
    hi, lo = np.maximum(lf, up), np.minimum(lf, up)
    d = a - np.where(ul >= hi, lo, np.where(ul <= lo, hi, lf + up - ul))
    n = len(ABC); out = []
    for v in np.where(d >= 0, 2 * d, -2 * d - 1).ravel().tolist():
        out.append(ABC[v] if v < n else '~' + ABC[v // n // n] + ABC[v // n % n] + ABC[v % n])
    return ''.join(out)
