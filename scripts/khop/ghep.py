"""Cắt mảnh rời Codex vẽ rồi ráp thành bộ khớp: ghep.py [con ...]. Đọc nhan-vat/khop/goc, ghi nhan-vat/khop/tranh/<con>.webp và .json.
Số đo từng con ở khop.json cạnh tệp này, tính theo đơn vị 1000 = cả người đứng cao."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from noi import Goc, luoi
O = os.path.dirname(os.path.abspath(__file__)); K = O + '/../../nhan-vat/khop/'; VIEN = np.array([70, 32, 15.])
MAT = ['thuong', 'nham', 'cuoi', 'ngac', 'gang', 'chong']; THAN = ['than', 'tay', 'chan', 'duoi']; DO = ['may-anh', 'ca-rot', 'phao', 'phim', 'kinh-to', 'tim']; DO2 = ['co', 'lua', 'dau', 'but', 'chuot', 'den']; DO3 = ['xe', 'banh', '-so', '-may-chu', 'long', 'len']; DO4 = ['phao-boi', 'ghe', 'trung', '-ban-dieu-khien', 'tra', 'giay']; DO5 = ['o', 'trong', 'goi', 'du', 'to', 'hop']; DO6 = ['may-chu', 'may-tinh', 'ban-dieu-khien', 'ban-lam', 'so', 'laptop']

def luu(T, ten, q):
    """Tờ tranh đủ cỡ cho sân, và bản một nửa ở tranh/nho/ cho các hình nhỏ trong Cài đặt."""
    a = Image.fromarray(T); a.save(f'{K}tranh/{ten}.webp', quality=q, method=5); os.makedirs(f'{K}tranh/nho', exist_ok=True)
    a.resize((a.width // 2, a.height // 2), Image.LANCZOS).save(f'{K}tranh/nho/{ten}.webp', quality=90, method=5)
def tach(f, va=None):
    """va: màu tô vào miệng há mà người vẽ lỡ để hở nền. Bỏ nền hồng. Mép ngoài luôn là viền nâu, nên độ trong tính theo tỉ lệ nâu và hồng, rồi trả màu mép về nâu."""
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; nen = m > 185
    if va:
        nh, _ = nd.label(m > 60); H, W = nen.shape
        for i, c in enumerate(nd.find_objects(nh), 1):
            k = nh[c] == i; y, x = c[0].start, c[1].start
            # Chỉ vá lỗ kín; hai hình nhìn từ sau có khe kính thật nên chừa ra.
            if 150 < k.sum() < H * W * .01 and not (f.endswith('quanh.webp') and y > H / 2 and x > W / 3): a[c][k] = va; m[c][k] = -90; nen[c][k] = False
    gan = nd.binary_dilation(nen, iterations=3); al = np.where(gan, 1 - np.clip((m + 8) / 235, 0, 1), 1.); al[nen] = 0
    r = a.copy(); mep = gan & (al < .97); r[mep] = VIEN; return np.dstack([r, al * 255]).clip(0, 255).astype(np.uint8)

def o_luoi(a, cot, hang, n):
    """Gom khối liền theo ô chứa tâm của nó, để mảnh lấn ra ngoài đường lưới vẫn trọn."""
    h, w = a.shape[:2]; nh, sl = nd.label(nd.binary_dilation(a[..., 3] > 60, iterations=2)); ra = [np.zeros((h, w), bool) for _ in range(n)]
    for i, c in enumerate(nd.find_objects(nh), 1):
        k = nh[c] == i
        if k.sum() < 260: continue
        cy, cx = nd.center_of_mass(k); q = int((cy + c[0].start) / h * hang) * cot + int((cx + c[1].start) / w * cot)
        if q < n: ra[q][c] |= k
    out = []
    for m in ra:
        ys, xs = np.where(m & (a[..., 3] > 8))
        if not len(ys): out.append(None); continue
        b = a.copy(); b[~m] = 0; y0, x0 = max(0, ys.min() - 3), max(0, xs.min() - 3); out.append(b[y0:ys.max() + 4, x0:xs.max() + 4])
    return out

def xep(ds, rong=1600):
    """Xếp mọi mảnh vào một tấm. Trả ảnh và chỗ của từng mảnh."""
    x = y = 12; cao = 0; cho = {}
    for t, a in sorted(ds.items(), key=lambda q: -q[1].shape[0]):
        h, w = a.shape[:2]
        if x + w + 12 > rong: x = 12; y += cao + 20; cao = 0
        cho[t] = [x, y, w, h]; x += w + 20; cao = max(cao, h)
    T = np.zeros((y + cao + 12, rong, 4), np.uint8)
    for t, (a, b, w, h) in cho.items(): T[b:b + h, a:a + w] = ds[t]
    return T, cho

def nhuom(a, ds, rong=14):
    """Kéo màu lông của tờ thân về đúng màu của tờ đầu: ds = [[màu cũ, màu mới], ...], chỉ động vào điểm ảnh gần màu cũ."""
    for cu, moi in ds or []:
        r = a[..., :3].astype(float); w = np.clip(1.6 - np.abs(r - cu).max(-1) / rong, 0, 1)[..., None]; a[..., :3] = (r + w * (np.array(moi) - cu)).clip(0, 255).astype(np.uint8)
    return a

def thu(a, s): h, w = a.shape[:2]; i = Image.fromarray(a); return np.asarray(i.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)) if s < .999 else a

GOC_DAU = ['0', '1', '2', '3', '4']  # 0 trước mặt, 1 chếch, 2 ngang, 3 chếch sau, 4 lưng
def doc(c, v): return o_luoi(nhuom(tach(f'{K}goc/{c}/{v}.webp', S_NAY.get('vaMieng') if v not in ('than', 'nguoi') else None), S_NAY.get('nhuom') if v in ('than', 'nguoi') else None), *((2, 2, 4) if v == 'than' else (3, 2, 6)))
def giua(a, tren, duoi):
    """Tâm ngang của phần nằm giữa hai tỉ lệ bề cao."""
    h = a.shape[0]; m = a[int(h * tren):max(int(h * tren) + 1, int(h * duoi)), :, 3] > 128; x = np.where(m)[1]; return (x.min() + x.max()) / 2 / a.shape[1]

def con(c, S):
    """Khoá mảnh: <vẻ mặt>, than, tay, chan, duoi là góc chếch; thêm @<góc> cho các góc còn lại."""
    global S_NAY; S_NAY = S; ds = {}; k = {}; tr = {}; rong = S['rong']; truc = S['truc']; chinh = S.get('gocTruc', {})
    def them(t, a, k0, q): s = min(1, k0 / .92); ds[t] = thu(a, s); k[t] = k0 / s; tr[t] = q
    dau = doc(c, 'dau'); than = doc(c, 'than')
    for t, a in list(zip(MAT, dau)) + list(zip(THAN, than)):
        if a is None or (t == 'duoi' and not S.get('duoi', True)): continue
        g = 'dau' if t in MAT else t; them(t, a, rong[g] / (dau[0] if t in MAT else a).shape[1], truc[g])
    cao = {g: ds[t].shape[0] * k[t] for g, t in (('dau', 'thuong'), ('than', 'than'), ('chan', 'chan'))}; noi = None
    if all(os.path.exists(f'{K}goc/{c}/{v}.webp') for v in ('truoc', 'quanh', 'nguoi')):
        truoc, quanh, nguoi = doc(c, 'truoc'), doc(c, 'quanh'), doc(c, 'nguoi')
        for a in quanh[4:6]: nhuom(a, S.get('nhuomSau'), 60)
        for t, a in zip(MAT, truoc): them(f'{t}@0', a, cao['dau'] / truoc[0].shape[0], [giua(truoc[0], .6, .97), truc['dau'][1]])
        for t, a in zip(['thuong', 'nham', 'cuoi', 'gang'], quanh): them(f'{t}@2', a, cao['dau'] / quanh[0].shape[0], [giua(quanh[0], .86, .97) + chinh.get('dau2', 0), truc['dau'][1]])
        for g, a in ((3, quanh[4]), (4, quanh[5])): them(f'thuong@{g}', a, cao['dau'] / a.shape[0], [giua(a, .86 if g == 3 else .6, .97) + chinh.get(f'dau{g}', 0), truc['dau'][1]])
        for g, a in zip((0, 2, 3, 4), nguoi): them(f'than@{g}', a, cao['than'] / a.shape[0] * S.get('caoThan', {}).get(str(g), 1), [giua(a, .8, .97) + chinh.get(f'than{g}', 0), truc['than'][1]])
        for g, a in ((0, nguoi[4]), (4, nguoi[5])): them(f'chan@{g}', a, cao['chan'] / a.shape[0], [giua(a, 0, .3), truc['chan'][1]])
        G = lambda t: Goc(ds[t], k[t], [tr[t][0] * ds[t].shape[1], tr[t][1] * ds[t].shape[0]]); D = [G(t) for t in ('thuong@0', 'thuong', 'thuong@2', 'thuong@3', 'thuong@4')]; M = json.load(open(O + '/moc-mat.json'))[c]
        def o(g, i): q = M[g][i] if g < len(M) and i < len(M[g]) else None; x, y, w, h = D[g].hop; return q and (np.array([x + q[0] * w, y + q[1] * h]), q[2] * w, q[3] * h)
        # Từ ngang sang chếch sau: mắt trượt khuất qua mép trước, miệng và tai để đường viền lo.
        def cap(g): r = [(o(g, i), o(g + 1, i)) for i in range(5)]; return [q for i, q in enumerate(r) if (q[0] and q[1]) or (i < 2 and (q[0] or q[1]) and (g, i) == (2, 0))]
        noi = dict(dau=[luoi(D[g], D[g + 1], cap(g)) for g in range(4)],
            than=[luoi(*(G(t) for t in q), n=12, m=14) for q in (('than@0', 'than'), ('than', 'than@2'), ('than@2', 'than@3'), ('than@3', 'than@4'))], chan=[luoi(G(p), G(q), n=8, m=20) for p, q in (('chan@0', 'chan'), ('chan', 'chan@4'))])
    T, cho = xep(ds, 2000 if noi else 1600); luu(T, c, 93)
    def manh(t): o = cho[t]; return dict(o=o, truc=[round(tr[t][0] * o[2], 1), round(tr[t][1] * o[3], 1)], k=round(k[t], 4))
    d = dict(tam=[T.shape[1], T.shape[0]], than=manh('than'), tay=manh('tay'), chan=manh('chan'), dau={t: manh(t) for t in MAT if t in cho})
    if 'duoi' in cho: d['duoi'] = manh('duoi')
    if noi: d['goc'] = {t: manh(t) for t in cho if '@' in t}; d['noi'] = noi; d['rongTruoc'] = round(ds['than@0'].shape[1] * k['than@0'])
    cT, cC, cD = (cho[t][3] * k[t] if t in cho else 0 for t in ('tay', 'chan', 'duoi'))
    d.update(caoThan=round(cho['than'][3] * k['than'] * .86), daiTay=round(cT * (1 - truc['tay'][1]) - S.get('ban', 34)), daiChan=round(cC * (1 - truc['chan'][1])), coChan=S.get('coChan', 60), daiDuoi=round(cD * (1 - truc['duoi'][1])) if 'duoi' in cho else 0)
    d.update(S['moc']); json.dump(d, open(f'{K}tranh/{c}.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(c, T.shape[1::-1])

def do(S):
    a = o_luoi(tach(f'{K}goc/chung/do.webp'), 3, 2, 6) + [m for i in range(2, 7) if os.path.exists(f"{K}goc/chung/do{i}.webp") for m in o_luoi(tach(f'{K}goc/chung/do{i}.webp'), 3, 2, 6)]; ds = {}; k = {}
    for t, b in zip(DO + DO2 + DO3 + DO4 + DO5 + DO6, a):
        if t[0] == '-': continue # tranh cũ, không dùng nữa
        r = S[t]['rong']; k0 = r / b.shape[1]; s = min(1, k0 / .92); ds[t] = thu(b, s); k[t] = k0 / s
    T, cho = xep(ds, 1600); luu(T, 'do', 95)
    json.dump(dict(tam=[T.shape[1], T.shape[0]], mon={t: dict(o=o, truc=[round(S[t]['truc'][0] * o[2], 1), round(S[t]['truc'][1] * o[3], 1)], k=round(k[t], 4), goc=S[t].get('goc', 0), lech=S[t].get('lech', [0, 0])) for t, o in cho.items()}), open(f'{K}tranh/do.json', 'w'), separators=(',', ':'))

if __name__ == '__main__':
    os.makedirs(K + 'tranh', exist_ok=True); S = json.load(open(O + '/khop.json')); ds = sys.argv[1:] or [c for c in S if c != 'do'] + ['do']
    for c in ds: do(S['do']) if c == 'do' else con(c, S[c])
