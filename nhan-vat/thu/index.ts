import { taoLoai, type BoVe } from '../nhan-dan/index';
import type { Dang } from '../nhan-dan/dang';
import { DONG_TAC } from './dong-tac';
import { DONG_TAC as DT_KHOP } from '../khop/dong-tac';
import { chonTranh } from '../khop/luoi';
import { diem, diemCham, moSong, napXong, tinh, ve, VUNG, type BoKhop, type DoDung } from '../khop/hinh';

/** Nhân vật vẽ tay từng khung: mỗi động tác là một dải 16 khung (webp) kèm khung.json ghi chỗ đặt chân. */
interface Bang { n: number; w: number; h: number; x: number; y: number }
interface Khung { cao: number; viec: Record<string, Bang> }
interface Dai { b: Bang; anh: ImageBitmap | null; s: number; luc: number }

const DUONG = 'nhan-vat/thu/', S = Math.sin, PI = Math.PI;
const kep = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
/** Gói sẵn vào lúc dựng (scripts/dung-web.mjs). */
declare const KHUNG_THU: Record<string, Khung>;
/** Bộ khớp của từng con; con nào có thì vẽ bằng khớp, chưa có thì phát dải khung. */
declare const KHOP_THU: Record<string, BoKhop>;
declare const DO_KHOP: DoDung;
/** Ảnh được thu sẵn về đúng cỡ hiển thị (theo điểm ảnh thật của màn hình), nên nét ở mọi kích thước và tốn ít bộ nhớ. */
const nap = async (id: string, viec: string, b: Bang, s: number): Promise<ImageBitmap> => {
  const i = new Image(); i.src = `${DUONG}${id}/${viec}.webp`; await i.decode();
  const w = Math.max(1, Math.round(b.w * s)), h = Math.max(1, Math.round(b.h * s)), hang = Math.ceil(b.n / 4), c = document.createElement('canvas'); c.width = w * 4; c.height = h * hang; const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high';
  // Thu nhỏ hơn một nửa thì qua một bước giữa, để nét viền không bị răng cưa.
  const nua = s < 0.5, m = document.createElement('canvas'); m.width = Math.ceil(b.w / 2); m.height = Math.ceil(b.h / 2); const q = m.getContext('2d')!; q.imageSmoothingQuality = 'high';
  for (let k = 0; k < b.n; k++) { const x = (k % 4) * b.w, y = Math.floor(k / 4) * b.h; if (nua) { q.clearRect(0, 0, m.width, m.height); q.drawImage(i, x, y, b.w, b.h, 0, 0, b.w / 2, b.h / 2); g.drawImage(m, 0, 0, b.w / 2, b.h / 2, (k % 4) * w, Math.floor(k / 4) * h, w, h); } else g.drawImage(i, x, y, b.w, b.h, (k % 4) * w, Math.floor(k / 4) * h, w, h); }
  return createImageBitmap(c);
};
/** Động tác chưa vẽ xong thì mượn dải gần nhất. */
const THAY: Record<string, string> = { 'chay-xuong': 'chay', 'chay-len': 'chay', rieng: 'vui', chi: 'vay', nhac: 'vui', cuon: 'vui', chong: 'vuot', vuot: 'vay', an: 'dung', day: 'chi' };
/** Nhịp thở: đi tới rồi về trong các khung thở; lâu lâu chạy trọn dải để chớp mắt. */
const khungDung = (n: number, giay: number): number => { const vong = giay / 1.9, k = vong % 1; if (Math.floor(vong) % 3 === 2) return Math.floor(k * n); const q = Math.floor(n / 4), i = Math.floor(k * 2 * q); return i <= q ? i : 2 * q - i; };

/** Dải mới có một tấm: cho nó nhún, nghiêng để vẫn sống trong lúc chờ đủ khung. */
const dongTam = (ten: string, t: number, giay: number): string => { const h = Math.abs(S(t * PI)), w = S(giay * (ten === 'go' ? 9 : 5)); return ten === 'chay' || ten === 'mang' ? `translateY(${-h * 12}%) rotate(${S(t * PI) * (Math.floor(t) % 2 ? 5 : -5)}deg) scale(${1.05 - h * 0.07},${0.95 + h * 0.07})` : ten === 'dung' || ten === 'dap' || ten === 'cuon' ? '' : ten === 'go' ? `scale(1,${1 + w * 0.02})` : `rotate(${w * 4}deg)`; };

const hinhKhop = (id: string): ReturnType<BoVe['hinh']> => {
  const B = KHOP_THU[id]!, el = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d')!, s = moSong(); el.className = 'nd-than'; cv.className = 'nd-ve'; el.append(cv);
  type Hinh = ReturnType<BoVe['hinh']>; let he = 0, xong = false, a = '', b = '', cuoi: Parameters<Hinh['doi']> | null = null;
  const doi: Hinh['doi'] = (ten, t, giay, h) => { if (!xong || !he) { cuoi = [ten, t, giay, h]; return; } ve(c, he, a, B, b, DO_KHOP, tinh(s, B, id, ten, t, giay, h.vx, h.vy, h.lat ?? 1, h.huong, h.lan), s); };
  // Tranh tới sau thì vẽ bù dáng đã xin, vì hình nhỏ trong Cài đặt chỉ được vẽ một lần.
  const nap = (): void => { const a1 = chonTranh(id, he), b1 = chonTranh('do', he); if (a1 === a || !napXong([a1, b1], nap)) return; a = a1; b = b1; xong = true; if (cuoi) { doi(...cuoi); cuoi = null; } };
  return { el, moc: (ten) => diem(B, id, s.cu, ten, s.duoi), cham: (dt, t, ten) => diemCham(B, id, dt, t, ten), co: (cao) => { const r = Math.min(3, Math.max(2, devicePixelRatio)), h = cao / 1000; if (Math.abs(h * r - he) < 1e-6) return; he = h * r; cv.width = Math.round(VUNG[2] * he); cv.height = Math.round(VUNG[3] * he); cv.style.cssText = `width:${VUNG[2] * h}px;height:${VUNG[3] * h}px;left:calc(50% + ${VUNG[0] * h}px);top:calc(100% + ${VUNG[1] * h}px)`; nap(); }, doi };
};
const hinh: BoVe['hinh'] = (n, truoc) => {
  if (KHOP_THU[n.id]) return hinhKhop(n.id);
  const el = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d')!; el.className = 'nd-than'; cv.className = 'nd-ve'; el.append(cv);
  const kho = new Map<string, Dai>(); const K = KHUNG_THU[n.id]!; let cao = 0, veCu = '', huong = 'chay', chuY = '', henCo = 0, cuoi: Parameters<ReturnType<BoVe['hinh']>['doi']> | null = null;
  const lay = (viec: string): Dai | null => {
    if (!cao) return null; const b = K.viec[viec]!, s = (cao / K.cao) * Math.max(2, devicePixelRatio); let d = kho.get(viec);
    if (!d || Math.abs(d.s - s) > 0.001) { const cu = d; d = { b, anh: cu?.anh ?? null, s, luc: 0 }; kho.set(viec, d); const nay = d; void nap(n.id, viec, b, s).then((a) => { if (kho.get(viec) === nay) { nay.anh = a; veCu = ''; if (cuoi) doi(...cuoi); } }); }
    d.luc = performance.now(); return d;
  };
  /** Nạp trước mọi động tác lúc rảnh, để lần đầu diễn không bị khựng. */
  const sanSang = (): void => { if (!cao) return; const ds = Object.keys(K.viec); let i = 0; const buoc = (): void => { if (i < ds.length) { lay(ds[i++]!); setTimeout(buoc, 60); } }; buoc(); };
  const doi: ReturnType<BoVe['hinh']>['doi'] = (ten, t, giay, h) => {
      cuoi = [ten, t, giay, h]; const { vx, vy } = h;
      const dt = DONG_TAC[ten] ?? DONG_TAC.dung!; let viec = dt.bang;
      // Chưa có tranh đẩy đồ: lúc đi mượn bước chạy, lúc dừng mượn khung vươn tay của tranh chỉ.
      const vuon = viec === 'om' && !K.viec.om; if (vuon) viec = K.viec.chi ? 'chi' : 'dung'; if (viec === 'mang' && !K.viec.mang) viec = 'chay';
      if (viec === 'chay' && ten !== 'mang') { const doc = Math.abs(vy) / (Math.abs(vx) + 1); if (doc > (huong === 'chay' ? 2 : 1.4)) huong = vy > 0 ? 'chay-xuong' : 'chay-len'; else huong = 'chay'; viec = huong; }
      while (!K.viec[viec]) viec = THAY[viec] ?? 'dung';
      let d = lay(viec); if (!d?.anh) d = chuY ? kho.get(chuY) ?? null : null; else chuY = viec; if (!d?.anh) return;
      const { b } = d; cv.style.transform = b.n > 1 || vuon ? '' : dongTam(ten, t, giay); const i = b.n === 1 ? 0 : vuon && viec === 'chi' ? Math.round(b.n * 0.5) : viec !== chuY || d.b !== b ? 0 : viec === 'dung' ? khungDung(b.n, giay) : ten === 'bay' ? Math.round(b.n * 0.42) : ten === 'chay' || ten === 'mang' ? Math.floor((t / 2) * b.n) % b.n : dt.bang === 'cuon' ? Math.min(b.n - 1, Math.floor((t / dt.nhip) * b.n)) : dt.dai && dt.dai === dt.nhip ? Math.min(b.n - 1, Math.floor((t / dt.nhip) * b.n)) : Math.floor((t / dt.nhip) * b.n) % b.n;
      const khoa = `${chuY}/${i}/${d.anh.width}`; if (khoa === veCu) return; veCu = khoa;
      const rong = d.anh.width / 4, cc = d.anh.height / Math.ceil(b.n / 4), px = cao / K.cao;
      if (cv.width !== rong || cv.height !== cc) { cv.width = rong; cv.height = cc; } else g.clearRect(0, 0, rong, cc);
      cv.style.cssText = `width:${b.w * px}px;height:${b.h * px}px;left:calc(50% - ${b.x * px}px);top:calc(100% - ${b.y * px}px)`;
      g.drawImage(d.anh, (i % 4) * rong, Math.floor(i / 4) * cc, rong, cc, 0, 0, rong, cc);
  };
  return { el, doi, co: (c) => { cao = c; veCu = ''; if (truoc) { clearTimeout(henCo); henCo = window.setTimeout(sanSang, 250); } } };
};
/** Tranh đã có chuyển động, ở đây chỉ thêm phần liên tục giữa các khung: thở, đà, nảy, lăn. */
const dang = (ten: string, t: number, giay: number): Dang => {
  const tho = S(giay * 2) * 0.008, d: Dang = { x: 0, y: 0, g: 0, sx: 1 - tho, sy: 1 + tho }, dai = DONG_TAC[ten]?.dai ?? 0.4, k = kep(t / dai, 0, 1), nhun = (a: number): void => { d.sx *= 1 + a; d.sy *= 1 - a; };
  switch (ten) {
    case 'dap': nhun(0.12 * Math.exp(-k * 4) * Math.cos(k * 9)); break;
    case 'bay': nhun(-0.05); d.g = -7; break;
    case 'vui': case 'phao': case 'nhay': case 'phong': d.y = Math.max(0, S(kep((k - 0.2) / 0.6, 0, 1) * PI)) * 0.22; break;
    case 'giat': case 'lac': d.y = S(Math.min(1, k * 1.5) * PI) * 0.2; break;
    case 'cuon': { const q = kep((t - 0.45) / 0.95, 0, 1); d.g = 720 * q * q * (3 - 2 * q); d.tam = 0.3; break; }
    case 'thaTim': nhun(S(k * PI * 2) * 0.06 * (1 - k)); break;
    case 'nhac': d.g = S(giay * 5) * 5; break;
    case 'roi': d.g = S(giay * 7) * 5; break;
  }
  return d;
};
const CO_KHOP = (id: string): boolean => !!KHOP_THU[id], YEN: Dang = { x: 0, y: 0, g: 0, sx: 1, sy: 1 };
const daiCu = Object.fromEntries(Object.entries(DONG_TAC).flatMap(([k, d]) => (d.dai ? [[k, d.dai] as const] : [])).concat([['dap', 0.4]]));
const giay = (d: { ten?: string; dai?: number }, k: string): (readonly [string, number])[] => (d.dai ? [[k, d.dai]] : ['go', 'vuot', 'ngoi', 'ngu'].includes(k) ? [[k, 3]] : []);
const phim = (d: Record<string, { ten?: string; dai?: number }>): Record<string, number> => Object.fromEntries(Object.entries(d).flatMap(([k, v]) => giay(v, k)));
const CHUNG = { lan: 'cuon', hinh, bam: 'vay', phai: 'chi', choc: ['giat', 'thaTim', 'cuon', 'rieng'], choi: ['vui', 'vay', 'rieng', 'cuon'] };
const bangKhung = taoLoai({ ...CHUNG, DAI: daiCu, dang }), bangKhop = taoLoai({ ...CHUNG, DAI: phim(DT_KHOP), dang: () => ({ ...YEN }), khop: CO_KHOP, choi: ['vui', 'vay', 'rieng', 'cuon', 'gai', 'chi'] });
export const thu: typeof bangKhung = { tao: (c, d, n) => (CO_KHOP(n.id) ? bangKhop : bangKhung).tao(c, d, n), oNho: (k, m, n) => (CO_KHOP(n.id) ? bangKhop : bangKhung).oNho(k, m, n) };
