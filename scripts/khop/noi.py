"""Nối các góc nhìn liền nhau thành phép biến hình: tìm điểm tương ứng trên đường viền và trên mặt, rồi ghi một lưới có hai bộ vị trí (góc A, góc B).
Ảnh vào đã cắt nền; toạ độ tính theo đơn vị 1000 = cả người, gốc ở trục của mảnh."""
import numpy as np; np.seterr(all="ignore")
from scipy import ndimage as nd
from scipy.interpolate import RBFInterpolator

class Goc:
    """Một góc nhìn: ảnh a, k đơn vị một điểm ảnh, trục (điểm ảnh); mat: khoảng mắt và miệng tìm được."""
    def __init__(s, a, k, tr): s.a, s.k, s.tr = a, k, np.array(tr, float); s.hop = [-tr[0] * k, -tr[1] * k, a.shape[1] * k, a.shape[0] * k]; s.net = {}

def vien(g, n=260):
    """Đường viền ngoài, theo chiều kim đồng hồ, bắt đầu ở đáy, chia đều n điểm."""
    m = nd.binary_fill_holes(np.pad(g.a[..., 3] > 128, 2)); nh, _ = nd.label(m); m = nh == np.bincount(nh.ravel())[1:].argmax() + 1
    y = np.where(m.any(1))[0].max(); xs = np.where(m[y - 1])[0]; tx = g.tr[0] + 2; x = xs[np.abs(xs - tx).argmin()]; y = np.where(m[:, x])[0].max(); H = [(0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1), (1, 0), (1, -1)]
    p = d0 = (y, x); ra = [p]; huong = 0
    for _ in range(40000):
        for i in range(8):
            q = (huong + 6 + i) % 8; r = (p[0] + H[q][0], p[1] + H[q][1])
            if m[r]: p = r; huong = q; break
        if p == d0 and len(ra) > 50: break
        ra.append(p)
    P = (np.array(ra, float)[:, ::-1] - 2 - g.tr) * g.k; P = nd.gaussian_filter1d(P, 3, axis=0, mode='wrap'); A = .5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1])
    if A < 0: P = P[::-1]
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[P, P[:1]], axis=0).T))]; t = np.linspace(0, d[-1], n, endpoint=False); Q = np.r_[P, P[:1]]; return np.c_[np.interp(t, d, Q[:, 0]), np.interp(t, d, Q[:, 1])]

def khop_vien(A, B, moi=5):
    """Ghép hai đường viền bằng quy hoạch động: gần nhau về chỗ và cùng hướng nét."""
    def chuan(P): c = (P.min(0) + P.max(0)) / 2; return (P - c) / (np.ptp(P, 0) / 2)
    def huong(P): d = np.roll(P, -3, 0) - np.roll(P, 3, 0); return d / (np.hypot(*d.T)[:, None] + 1e-6)
    a, b, u, v = chuan(A), chuan(B), huong(A), huong(B); C = np.hypot(a[:, None, 0] - b[None, :, 0], a[:, None, 1] - b[None, :, 1]) * 1.6 + (1 - u @ v.T) * .55; n = len(A); D = np.full((n + 1, n + 1), 1e9); D[0, 0] = 0; L = np.zeros((n + 1, n + 1), int)
    for i in range(1, n + 1):
        for j in range(max(1, i - n // 3), min(n, i + n // 3) + 1):
            q = (D[i - 1, j - 1], D[i - 1, j] + .06, D[i, j - 1] + .06); k = min(range(3), key=q.__getitem__); D[i, j] = q[k] + C[i - 1, j - 1]; L[i, j] = k
    i = j = n; d = []
    while i and j: d.append((i - 1, j - 1)); k = L[i, j]; i -= k != 2; j -= k != 1
    s = np.array(d[::-1]); t = s.sum(1) / 2; s = s[[int(np.abs(t - q).argmin()) for q in np.arange(0, n, moi)]]
    # Thêm một vòng nằm ngay trong nét viền, để lúc biến hình nét viền giữ nguyên bề dày.
    def trong(P, h, i): d = nd.gaussian_filter1d(np.roll(P, -4, 0) - np.roll(P, 4, 0), 2, axis=0, mode='wrap'); d /= np.hypot(*d.T)[:, None] + 1e-6; return (P + h * np.c_[-d[:, 1], d[:, 0]])[i]
    return tuple(np.r_[P[i], trong(P, 26, i)] for P, i in ((A, s[:, 0]), (B, s[:, 1])))

def o5(o): p, rx, ry = o; return np.array([p, p + [rx * .8, 0], p - [rx * .8, 0], p + [0, ry * .8], p - [0, ry * .8]])
def mep(V, y): i = np.abs(V[:, 1] - y); q = V[(i < 14)]; return q[:, 0].max() if len(q) else V[:, 0].max()

def luoi(A, B, cap=(), n=22, m=24, moi=5):
    """cap: các cặp ô nét mặt (oA, oB); oB None là khuất sau mép phải."""
    VA, VB = vien(A), vien(B); a, b = khop_vien(VA, VB, moi); a, b = [a], [b]
    for p, q in cap:
        if p is None: P = o5(q); r = np.array([[mep(VA, y) - 50 + (x - q[0][0]) * .25, y] for x, y in P]); a.append(r); b.append(P)
        elif q is None: P = o5(p); r = np.array([[mep(VB, y) - 50 + (x - p[0][0]) * .25, y] for x, y in P]); a.append(P); b.append(r)
        else: a.append(o5(p)); b.append(o5(q))
    a, b = np.concatenate(a), np.concatenate(b); M = (a + b) / 2; _, i = np.unique(np.round(M / 6), axis=0, return_index=True); a, b, M = a[i], b[i], M[i]
    lo, hi = M.min(0), M.max(0); le = (hi - lo) * .1 + 16; X, Y = np.meshgrid(np.linspace(lo[0] - le[0], hi[0] + le[0], n + 1), np.linspace(lo[1] - le[1], hi[1] + le[1], m + 1)); G = np.c_[X.ravel(), Y.ravel()]
    fa, fb = (RBFInterpolator(M, q - M, kernel='thin_plate_spline', smoothing=6)(G) + G for q in (a, b)); return dict(n=n, m=m, a=np.round(fa).astype(int).ravel().tolist(), b=np.round(fb).astype(int).ravel().tolist())
