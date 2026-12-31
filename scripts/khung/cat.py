#!/usr/bin/env python3
"""Cắt bảng khung vẽ tay thành dải khung cho app: tách nền, nắn thẳng hàng, cân màu, gói lại.

cat.py [con ...]
Vào: nhan-vat/thu/goc/<con>/<việc>.webp (8 khung chính) và <việc>-giua.webp (8 khung nằm giữa), lưới 4x2, nền hồng cánh sen;
     goc/<con>/roi/<việc>.webp là một tấm dáng rời, dùng tạm khi chưa có bảng.
Ra:  nhan-vat/thu/khung/<con>/<việc>.webp (lưới 4 cột) và khung.json.
"""
import json, os, sys, warnings
import numpy as np
from PIL import Image
from scipy import ndimage as N
from scipy.cluster.vq import kmeans2

warnings.filterwarnings('ignore', 'divide|overflow|invalid')
CHAN = {'dung', 'vay', 'chi', 'chup', 'vuot', 'chong', 'go', 'ngu', 'rieng'}  # chân đứng yên một chỗ
DAU = {'chay', 'chay-xuong', 'chay-len', 'vui'}  # giữ đầu thẳng hàng, độ cao theo lưới
BAY = {('hamster', 'rieng')}

def tach(p):
    """Bảng -> (màu đã khử viền hồng, độ đục)."""
    a = np.asarray(Image.open(p).convert('RGB').resize((1536, 1024), Image.LANCZOS)).astype(np.float32)
    m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    nen = np.median(a[m > 170], 0); mn = min(nen[0], nen[2]) - nen[1]
    # Chỉ pixel sát nền mới được trong; khăn tím nằm trong nét viền thì giữ nguyên.
    # Nhận nền theo khoảng cách màu tới đúng màu nền, nên cả khe hở bé cũng sạch mà khăn tím không bị đụng.
    xa = np.sqrt(((a - nen) ** 2).sum(2)); chac = xa < 62; al = np.where(N.binary_dilation(chac, iterations=3), 1 - np.clip((m - 25) / (mn * .86 - 25), 0, 1), 1); al = np.where(chac, 0, al)
    # Khe quá hẹp thì không còn điểm nào đúng màu nền: chấm hồng gắt còn sót được tô theo nét bên cạnh.
    am = (m > 42) & (al > .35) & (a[..., 1] < 46) & (abs(a[..., 0] - a[..., 2]) < 60); L, n = N.label(am); co = N.sum(am, L, range(1, n + 1)) if n else []; am = np.isin(L, [k + 1 for k in range(n) if co[k] < 260]); i0 = N.distance_transform_edt(N.binary_dilation(am, iterations=2), return_distances=False, return_indices=True)
    c = np.where(al[..., None] > .02, (a - (1 - al[..., None]) * nen) / np.maximum(al[..., None], .02), 0)
    c = np.where(N.binary_dilation(am, iterations=2)[..., None], c[i0[0], i0[1]], c)
    # Viền còn ám hồng thì kéo về màu nét gần nhất ở phía trong.
    dac = al > .97; i = N.distance_transform_edt(~N.binary_erosion(dac, iterations=1), return_distances=False, return_indices=True)
    mep = (al > 0) & ~N.binary_erosion(dac, iterations=1); ve = c[i[0], i[1]]; am = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]; av = np.minimum(ve[..., 0], ve[..., 2]) - ve[..., 1]
    c = np.where((mep & (am > np.maximum(av, 0) + 8))[..., None], ve, c)
    return np.clip(c, 0, 255), al

def khung(c, al):
    """Mỗi mảng vẽ thuộc về ô chứa tâm của nó, nên tay chân lấn sang ô bên vẫn đi theo đúng người."""
    L, n = N.label(al > .15); co = N.sum(np.ones_like(L), L, range(1, n + 1)); tam = N.center_of_mass(al > .15, L, range(1, n + 1)); thuoc = np.full(n + 1, -1)
    for k in range(n):
        if co[k] > 60: thuoc[k + 1] = int(tam[k][0] // 512) * 4 + int(tam[k][1] // 384)
    G = thuoc[N.maximum_filter(L, 3)]; ra = []
    for i in range(8):
        a = al * (G == i); x0, y0 = i % 4 * 384 - 128, i // 4 * 512 - 64
        o = np.zeros((640, 640, 4), np.float32); X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0 + 640, 1536), min(y0 + 640, 1024)
        o[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] = np.dstack([c, a * 255])[Y0:Y1, X0:X1]; ra.append(o)
    return ra

def xam(f): return (f[..., :3].mean(2) - 128) * (f[..., 3] / 255)
def hop(f): ys, xs = np.where(f[..., 3] > 60); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def lech(mau, f):
    """Dịch f bao nhiêu thì trùng mau (dx, dy) và độ giống."""
    A, B = np.fft.rfft2(mau), np.fft.rfft2(xam(f)); r = np.fft.irfft2(A * np.conj(B), mau.shape); r = np.fft.fftshift(r); r[:200] = r[440:] = -1e9; r[:, :200] = r[:, 440:] = -1e9
    y, x = np.unravel_index(r.argmax(), r.shape); return x - 320, y - 320, r.max() / (np.sqrt((mau ** 2).sum() * (xam(f) ** 2 * (np.roll(mau != 0, (320 - y, 320 - x), (0, 1)))).sum()) + 1)
def dich(f, x, y): return N.shift(f, (y, x, 0), order=1) if x % 1 or y % 1 else np.roll(f, (int(y), int(x)), (0, 1))
def phong(f, s):
    if abs(s - 1) < .004: return f
    # Phóng quanh tâm ô, nhân sẵn độ đục để mép không bị viền tối.
    p = f.copy(); p[..., :3] *= p[..., 3:] / 255; n = round(640 * s); q = np.dstack([np.asarray(Image.fromarray(p[..., k]).resize((n, n), Image.LANCZOS)) for k in range(4)]); o = np.zeros_like(f); d = (640 - n) // 2
    if d >= 0: o[d:d + n, d:d + n] = q
    else: o = q[-d:-d + 640, -d:-d + 640].copy()
    al = np.clip(o[..., 3:], 0, 255); o[..., :3] = np.where(al > 1, np.clip(o[..., :3] / np.maximum(al, 1) * 255, 0, 255), 0); o[..., 3:] = al; return o
def vung(f, tren, duoi):
    x0, y0, x1, y1 = hop(f); m = xam(f).copy(); a, b = int(y0 + (y1 - y0) * tren), int(y0 + (y1 - y0) * duoi); m[:a] = 0; m[b:] = 0; return m
def tyLe(mau, f, ds): return max(((lech(mau, phong(f, s))[2], s) for s in ds))

def canMau(fs, tam):
    """Các bảng lệch màu nhau chút ít, xen kẽ sẽ bị nháy: kéo từng nhóm màu về đúng màu của bảng gốc."""
    P = np.concatenate([f[f[..., 3] > 250][::37, :3] for f in fs]); k = ((P[:, None] - tam) ** 2).sum(2).argmin(1); D = np.zeros_like(tam)
    for i in range(len(tam)):
        q = P[k == i]; D[i] = np.clip(tam[i] - np.median(q, 0), -26, 26) if len(q) > 25 else 0
    for f in fs:
        for t in range(0, 640, 160):
            v = f[t:t + 160, :, :3]; w = np.exp(-((v[:, :, None] - tam) ** 2).sum(3) / 900.) + 1e-6; w /= w.sum(2, keepdims=True); v += (w @ D) * (f[t:t + 160, :, 3:] > 0); np.clip(v, 0, 255, out=v)

def ghi1(f, ten):
    x0, y0, x1, y1 = hop(f); x0, y0, x1, y1 = max(x0 - 3, 0), max(y0 - 3, 0), min(x1 + 3, 640), min(y1 + 3, 640); w, h = x1 - x0, y1 - y0; T = np.zeros((h, w * 4, 4), np.uint8); T[:, :w] = np.clip(f[y0:y1, x0:x1] + .5, 0, 255)
    Image.fromarray(T).save(ten, quality=92, alpha_quality=95, method=5); a = f[..., 3]; return {'n': 1, 'w': int(w), 'h': int(h), 'x': round(float((a.sum(0) * np.arange(640)).sum() / a.sum() - x0), 1), 'y': int(h - 3)}
def motTam(d, ra, con):
    """Chưa có bảng nào: dùng tạm ảnh mẫu nền trắng."""
    i = Image.open(f'{d}/mau.webp').convert('RGB').resize((520, 520), Image.LANCZOS); a = np.asarray(i).astype(np.float32); L, _ = N.label(a.min(2) > 238); nen = L == L[2, 2]; al = np.where(N.binary_dilation(nen, iterations=2), 1 - np.clip((a.min(2) - 60) / 180, 0, 1), 1)
    c = np.where(al[..., None] > .05, (a - (1 - al[..., None]) * 255) / np.maximum(al[..., None], .05), 0); f = np.zeros((640, 640, 4), np.float32); f[60:580, 60:580] = np.dstack([np.clip(c, 0, 255), al * 255]); b = hop(f)
    json.dump({'cao': int(b[3] - b[1]), 'viec': {'dung': ghi1(f, f'{ra}/{con}/dung.webp')}}, open(f'{ra}/{con}/khung.json', 'w'), separators=(',', ':')); print(con, 'mot tam')
def lam(vao, ra, con):
    d = f'{vao}/{con}'; os.makedirs(f'{ra}/{con}', exist_ok=True)
    for f in os.listdir(f'{ra}/{con}'): os.remove(f'{ra}/{con}/{f}')
    if not os.path.exists(f'{d}/dung.webp'): return motTam(d, ra, con)
    g = khung(*tach(f'{d}/dung.webp')); P = np.concatenate([f[f[..., 3] > 250][::23, :3] for f in g]); np.random.seed(3)
    tam, k = kmeans2(P, 14, minit='++', seed=3); tam = np.array([np.median(P[k == i], 0) if (k == i).any() else tam[i] for i in range(14)])
    b = hop(g[0]); cao = int(b[3] - b[1]); dau = vung(g[0], 0, .5); kq = {'cao': cao, 'viec': {}}
    for p in sorted(os.listdir(d)):
        v = p[:-5]
        if not p.endswith('.webp') or v == 'mau' or v.endswith('-giua'): continue
        A = khung(*tach(f'{d}/{p}')); s1 = 1.
        if v not in ('dung', 'chay-xuong', 'chay-len', 'ngu'):
            q, s = tyLe(dau, A[0], np.arange(.84, 1.2, .03)); s1 = s if q > .8 else 1.
        A = [phong(f, s1) for f in A]; F = A; co2 = os.path.exists(f'{d}/{v}-giua.webp'); s2 = 1.
        if co2:
            B = khung(*tach(f'{d}/{v}-giua.webp')); s2 = tyLe(vung(A[0], 0, .5), B[0], s1 * np.arange(.91, 1.1, .03))[1]; B = [phong(f, s2) for f in B]; canMau(B, tam); F = [f for c in zip(A, B) for f in c]
        canMau(A, tam); n = len(F); D = [vung(f, 0, .45) for f in F[:1]][0]; H = [hop(f) for f in F]; O = []
        for i, f in enumerate(F):
            if v == 'cuon': x, y = 320 - (H[i][0] + H[i][2]) / 2, 0
            elif v == 'nhac' or (con, v) in BAY: x, y, _ = lech(D, f)
            elif v in DAU: x, y, _ = lech(D, f); O.append([x, 0, -y]); continue
            else: x, _, _ = lech(vung(F[0], .8, 1), f); y = 0
            O.append([x, y, 0])
        if v in DAU:
            buoc = 2 if co2 else 1; hang = 4 * buoc  # mặt đất của từng hàng trong bảng chính
            dat = [max(H[j][3] for j in range(h * hang, (h + 1) * hang, buoc)) for h in (0, 1)]
            for i in range(0, n, buoc): O[i][1] = 560 - dat[i // hang]
            if co2:
                y = lambda i: O[i][1] + O[i][2]; lk = np.median([(y(i - 1) + y((i + 1) % n)) / 2 - O[i][2] for i in range(1, n, 2)])
                for i in range(1, n, 2): O[i][1] = lk
        elif v != 'nhac' and (con, v) not in BAY:
            for i in range(n): O[i][1] = 560 - H[i][3]
        else:
            for i in range(n): O[i][1] += 560 - H[0][3]
        F = [dich(f, *o[:2]) for f, o in zip(F, O)]; H = [hop(f) for f in F]; x0, y0, x1, y1 = [int(k([h[j] for h in H])) for j, k in enumerate((min, min, max, max))]; x0, y0, x1, y1 = max(x0 - 3, 0), max(y0 - 3, 0), min(x1 + 3, 640), min(y1 + 3, 640)
        # Trục x của nhân vật: giữa bàn chân lúc đứng, giữa thân với các dáng khác.
        c0 = F[0][..., 3]; ax = float((c0.sum(0) * np.arange(640)).sum() / c0.sum()) if v != 'dung' else float((c0[int(560 - cao * .1):560].sum(0) * np.arange(640)).sum() / c0[int(560 - cao * .1):560].sum())
        W, C = x1 - x0, y1 - y0; T = np.zeros((-(-n // 4) * C, 4 * W, 4), np.uint8)
        for i, f in enumerate(F): T[i // 4 * C:(i // 4 + 1) * C, i % 4 * W:(i % 4 + 1) * W] = np.clip(f[y0:y1, x0:x1] + .5, 0, 255)
        Image.fromarray(T).save(f'{ra}/{con}/{v}.webp', quality=90, alpha_quality=95, method=5)
        kq['viec'][v] = {'n': n, 'w': W, 'h': C, 'x': round(ax - x0, 1), 'y': 560 - y0}; print(con, v, n, 'ty le', round(float(s1), 2), round(float(s2 / s1), 2) if co2 else '-', (W, C), 'lech', max(abs(o[0]) for o in O), flush=True)
    # Tấm dáng rời: chỉnh về cùng cỡ đầu với bảng rồi dùng như dải một khung.
    roi = {}
    for p in sorted(os.listdir(f'{d}/roi')) if os.path.isdir(f'{d}/roi') else []:
        if p[:-5] not in kq['viec']: roi[p[:-5]] = f = np.zeros((640, 640, 4), np.float32); a = np.asarray(Image.open(f'{d}/roi/{p}').convert('RGBA')); f[128:512, 128:512] = a
    do = {v: tyLe(dau, f, np.arange(.9, 1.7, .04)) for v, f in roi.items()}; tot = [s for q, s in do.values() if q > .82]; giua = float(np.median(tot)) if tot else 1.2
    for v, f in roi.items(): s = do[v][1] if do[v][0] > .82 and abs(do[v][1] / giua - 1) < .12 else giua; kq['viec'][v] = ghi1(phong(f, s), f'{ra}/{con}/{v}.webp'); print(con, v, 'roi', round(float(s), 2), round(float(do[v][0]), 2))
    json.dump(kq, open(f'{ra}/{con}/khung.json', 'w'), separators=(',', ':'))

if __name__ == '__main__':
    G = os.path.abspath(os.path.dirname(__file__) + '/../../nhan-vat/thu')
    for con in sys.argv[1:] or sorted(os.listdir(G + '/goc')): lam(G + '/goc', G + '/khung', con)
