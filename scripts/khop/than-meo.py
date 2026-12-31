"""Dựng tờ thân các góc của mèo từ tờ thân góc chếch đã có: thân mèo là một khối đen với vạt bụng kem nên tính theo từng hàng là đủ. Chân lấy dáng chân thỏ, đổi sang lông đen."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from ghep import K, VIEN, o_luoi, tach
DEN = np.array([48, 40, 41.]); a = o_luoi(tach(f'{K}goc/meo-mun/than.webp'), 2, 2, 4); S = 3; t = a[0]; al = t[..., 3] > 128; kem = al & (t[..., 0] > 170); H, W = al.shape
kem = nd.binary_dilation(kem, iterations=1); rong = lambda m: nd.gaussian_filter1d(m.sum(1) / 2., 2); w, b = rong(al), rong(kem)
def ve(doc, lech, hep):
    y = np.arange(H * S) / S; X = np.arange(512 * S) / S - 256; ww = np.interp(y, np.arange(H), w) * doc; bb = np.interp(y, np.arange(H), b) * hep; bb[bb < 2] = -9
    m = np.abs(X)[None] < ww[:, None]; m = np.pad(m, 30 * S); d = nd.distance_transform_edt(m)[30 * S:-30 * S, 30 * S:-30 * S]; m = m[30 * S:-30 * S, 30 * S:-30 * S]; o = np.zeros((H * S, 512 * S, 3)) + [255, 0, 255.]; o[m] = DEN
    o[m & (np.abs(X[None] - lech * ww[:, None]) < bb[:, None])] = [250, 214, 170]; o[m & (d < 17 * S)] = VIEN; return np.asarray(Image.fromarray(o.astype(np.uint8)).resize((512, H), Image.BOX))
T = np.zeros((1024, 1536, 3), np.uint8) + np.array([255, 0, 255], np.uint8)
for i, q in enumerate([(1, 0, 1), (.84, .72, .62), (.95, 0, 0), (1, 0, 0)]): r = ve(*q); y = i // 3 * 512 + (512 - H) // 2; T[y:y + H, i % 3 * 512:i % 3 * 512 + 512] = r
tho = o_luoi(tach(f'{K}goc/tho/nguoi.webp'), 3, 2, 6)
for i in (4, 5):
    c = tho[i].astype(float); k = np.clip((c[..., :3].mean(-1) - VIEN.mean()) / (253 - VIEN.mean()), 0, 1)[..., None]; r = VIEN + (DEN - VIEN) * k; q = c[..., 3:] / 255; r = r * q + np.array([255, 0, 255]) * (1 - q); h, v = r.shape[:2]; y, x = 512 + (512 - h) // 2, i % 3 * 512 + (512 - v) // 2; T[y:y + h, x:x + v] = r.astype(np.uint8)
Image.fromarray(T).save(f'{K}goc/meo-mun/nguoi.webp', lossless=True)
