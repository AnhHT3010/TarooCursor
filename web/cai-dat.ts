/** Màn Cài đặt. App Swift đưa dữ liệu vào bằng CaiDat.nhan; đổi gì ở đây thì gửi trả cả bộ cài đặt. */
import { tim } from '../nhan-vat/danh-sach';
import { napThua } from '../nhan-vat/khop/luoi';
import { GLYPH, LOAI_TRO, manLamViec } from './man-lam-viec';
import type { CaiDatNhanVat, ONho, ViecGan } from '../nhan-vat/kieu';

interface Rieng extends CaiDatNhanVat { conTro: string; coConTro: number; xoayConTro: number; dayVien: number; moConTro: number; toConTro: string; vienConTro: string; caBanTay: boolean; nhan: string; coNhan: number }
interface NV { id: string; ten: string; moTa: string; hinh?: string; emoji?: string; dang?: boolean; co: { nhoNhat: number; lonNhat: number; macDinh: number }; mau: { khoa: string; ten: string }[]; bangMau: { id: string; ten: string; mau: Record<string, string> }[]; hanh: { khoa: string; ten: string; moTa?: string; nhom: string; macDinh: boolean }[]; dongTac: { khoa: string; ten: string; nhom: string }[]; trangThai: { khoa: string; ten: string; dongTac: string; cach: string; gan?: boolean; macDinh?: string }[] }
interface Nhac { id: string; bat: boolean; loi: string; phut: number; dongTac: string }
interface C { bat: boolean; nhanVat: string; rieng: Record<string, Rieng>; tuTao: { id: string; ten: string; hinh?: string; emoji?: string }[]; anToanManHinh: boolean; dauCuaSo: boolean; batChuot: boolean; phimTat: boolean; thayConTro: boolean; hieuUng: boolean; batNhac: boolean; ngheBam: boolean; ngheCuon: boolean; nghePhim: boolean; ngheChep: boolean; ngheKeo: boolean; nhePin: boolean; nhac: Nhac[]; luat: { id: string; ten: string; man: string }[] }
interface ThongTin { phienBan: string; banDung: string; macOSToiThieu: string; banQuyen: string; giayPhep: string }
interface Dat { c: C; nhanVat: NV[]; conTro: { id: string; ten: string; xoay: number; duong: string }[]; hien: boolean; moCungMay: boolean; thongTin: ThongTin; hinhApp: Record<string, string> }

const bao = (m: unknown): void => window.webkit?.messageHandlers.app.postMessage(m);
const goc = document.getElementById('app')!;
napThua();
let S: Dat, muc = 'san', aoDang = false, ban = false, loi = '', nhom: 'viec' | 'tro' = 'viec', moChinh = true, trong = false;
const nv = (): NV => S.nhanVat.find((n) => n.id === S.c.nhanVat) ?? S.nhanVat[0]!;
const r = (): Rieng => S.c.rieng[nv().id]!;

type Con = Node | string | null | undefined | false;
const h = <K extends keyof HTMLElementTagNameMap>(the: K, t: Record<string, unknown> = {}, ...con: Con[]): HTMLElementTagNameMap[K] => {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(t)) { if (v === undefined || v === false) continue; if (typeof v === 'function') (e as unknown as Record<string, unknown>)[k] = v; else if (k === 'html') e.innerHTML = String(v); else e.setAttribute(k === 'lop' ? 'class' : k, String(v)); }
  e.append(...con.filter((c): c is Node | string => !!c)); return e;
};
const HINH: Record<string, string> = {
  san: '<path d="M4 5l5.5 14 2-6 6-2z"/><path d="M16 17l4 3M19 14l2 .5"/>', nhanVat: '<path d="M5 9V4l4 3h6l4-3v5c1 6-2 11-7 11S4 15 5 9z"/><path d="M9.5 12v.5M14.5 12v.5M11 16h2"/>', conTro: '<path d="M5 3l14 8-6 2-3 6z"/>',
  hanh: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', nhac: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 21h4"/>', app: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.500 14v5M14 16.500h5"/>', chung: '<circle cx="12" cy="12" r="3"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.300 6.300l1.500 1.500M16.200 16.200l1.500 1.500M17.700 6.300l-1.500 1.500M7.800 16.200l-1.500 1.500"/>',
  tinhNang: '<rect x="3" y="5" width="18" height="6" rx="3"/><circle cx="18" cy="8" r="1"/><rect x="3" y="13" width="18" height="6" rx="3"/><circle cx="6" cy="16" r="1"/>',
  gioiThieu: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  but: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', ve: '<path d="M5 12a7 7 0 107-7H7M10 2L7 5l3 3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', cam: '<circle cx="12" cy="12" r="8"/><path d="M6.500 6.500l11 11"/>', tu: '<path d="M12 4l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>', mui: '<path d="M7 10l5 5 5-5"/>', anh: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M5 17l5-5 4 4 2-2 3 3"/><circle cx="15" cy="9" r="1"/>',
};
const i = (t: string): string => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${HINH[t]}</svg>`;

/* ---------- Gửi thay đổi ---------- */
let choGui = 0;
const luu = (): void => { if (!choGui) choGui = requestAnimationFrame(() => { choGui = 0; bao({ t: 'luu', c: JSON.stringify(S.c) }); }); };
const doi = (f: () => void, ve = false): void => { f(); luu(); if (ve) dung(); else veTro(); };

/* ---------- Hình động nhỏ ---------- */
interface O { el: HTMLElement; o: ONho; ten: string; tu: number }
let cacO: O[] = [], dangSang = ''; const sangToi = new Map<string, number>();
const oHinh = (cha: HTMLElement, n: NV, ten: string): HTMLElement => {
  const k = h('div', { lop: 'hinh' }), q: O = { el: cha, o: tim(n.id).oNho(k, S.c.rieng[n.id]?.mau ?? {}, n), ten, tu: 0 }; cacO.push(q);
  cha.addEventListener('pointerenter', () => { q.tu = performance.now(); });
  cha.addEventListener('pointerleave', () => { q.tu = 0; q.o.ve(ten, 0.55); });
  return k;
};
const veHet = (): void => cacO.forEach((q) => q.o.ve(q.ten, 0.55));
let truoc = 0;
const nhip = (n: number): void => {
  requestAnimationFrame(nhip); if (n - truoc < 30) return; truoc = n;
  for (const [k, t] of sangToi) if (t < n) { sangToi.delete(k); const e = goc.querySelector(`.o[data-k="${k}"]`); e?.classList.remove('sang'); const q = cacO.find((x) => x.el === e); if (q && !q.el.matches(':hover')) { q.tu = 0; q.o.ve(q.ten, 0.55); } }
  for (const q of cacO) if (q.tu) q.o.ve(q.ten, (n - q.tu) / 1000);
};
requestAnimationFrame(nhip);

/* ---------- Mảnh dùng lại ---------- */
interface Truot { ten: string; tu: number; den: number; goc: number; don: string; doc: () => number; ghi: (v: number) => void; le?: number; hienTu?: (v: number) => number; veTu?: (v: number) => number }
/** Thanh trượt mịn, kèm ô gõ số. hienTu, veTu: đổi giữa số lưu và số hiện (ví dụ 0,8 thành 80%). */
const truot = (t: Truot): HTMLElement => {
  const ra = t.hienTu ?? ((v) => v), vao = t.veTu ?? ((v) => v), le = t.le ?? 0, chu = (v: number): string => v.toFixed(le).replace('.', ',');
  const a = ra(t.tu), b = ra(t.den), nho = Math.min(a, b), lon = Math.max(a, b);
  const s = h('input', { type: 'range', min: nho, max: lon, step: le ? 0.01 : 0.5, 'aria-label': t.ten }), so = h('input', { inputmode: 'decimal', 'aria-label': `${t.ten}, nhập số` });
  const khoi = h('div', { lop: 'truot' });
  const hien = (): void => { const v = ra(t.doc()); s.value = String(v); s.style.setProperty('--p', String((v - nho) / (lon - nho))); if (document.activeElement !== so) so.value = chu(v); khoi.classList.toggle('doi', Math.abs(t.doc() - t.goc) > 0.004); };
  const dat = (v: number): void => { doi(() => t.ghi(vao(Math.min(lon, Math.max(nho, v))))); hien(); };
  s.oninput = () => dat(Number(s.value));
  so.onfocus = () => so.select(); so.onkeydown = (e) => { if (e.key === 'Enter') so.blur(); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); dat(ra(t.doc()) + (e.key === 'ArrowUp' ? 1 : -1) * (le ? 0.1 : 1)); so.value = chu(ra(t.doc())); } };
  so.onblur = () => { const v = Number(so.value.replace(',', '.')); if (so.value.trim() && Number.isFinite(v)) dat(v); hien(); };
  khoi.append(h('div', { lop: 'dau' }, h('span', {}, t.ten), h('button', { lop: 've', html: i('ve'), title: 'Về mặc định', 'aria-label': `Đặt ${t.ten} về mặc định`, onclick: () => { doi(() => t.ghi(t.goc)); hien(); } }), h('label', { lop: 'so' }, so, `\u00a0${t.don}`)), s);
  hien(); return khoi;
};
const phanTram = { hienTu: (v: number): number => (1 - v) * 100, veTu: (v: number): number => 1 - v / 100 };
const congTac = (bat: boolean, ten: string, f: (b: boolean) => void): HTMLElement => { const b = h('button', { lop: 'cong-tac', role: 'switch', 'aria-checked': String(bat), 'aria-label': ten }); b.onclick = () => { const m = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(m)); f(m); }; return b; };
const dongTat = (ten: string, moTa: string | undefined, bat: boolean, f: (b: boolean) => void): HTMLElement => h('div', { lop: 'dong' }, h('div', { lop: 'ten' }, ten, moTa && h('p', { lop: 'phu' }, moTa)), congTac(bat, ten, f));
/** Công tắc chung đang tắt thì các mục của từng con dựa vào nó không chạy: nói rõ, và cho bật lại ngay tại chỗ. */
type TinhNang = 'thayConTro' | 'hieuUng' | 'batNhac' | 'ngheBam' | 'ngheCuon' | 'nghePhim' | 'ngheChep' | 'ngheKeo';
const CAN: Record<string, TinhNang> = { bam: 'ngheBam', bamTrai: 'ngheBam', bamPhai: 'ngheBam', cuon: 'ngheCuon', go: 'nghePhim', space: 'nghePhim', chep: 'ngheChep', keo: 'ngheKeo' };
const dangTat = (k: string): boolean => !!CAN[k] && !S.c[CAN[k]!];
const batLai = (k: TinhNang): HTMLElement => h('button', { lop: 'nut nho', onclick: () => doi(() => { S.c[k] = true; }, true) }, 'Bật lại');
const baoTat = (k: TinhNang, chu: string): Con => !S.c[k] && h('section', { lop: 'the' }, h('div', { lop: 'dong' }, h('div', { lop: 'ten' }, chu, h('p', { lop: 'phu' }, 'Đang tắt cho mọi nhân vật ở mục Tính năng.')), batLai(k)));
const doan = (ten: string, ds: [string, string][], nay: string, f: (k: string) => void): HTMLElement => { const d = h('div', { lop: 'doan', role: 'radiogroup', 'aria-label': ten }); for (const [k, t] of ds) d.append(h('button', { role: 'radio', 'aria-checked': String(k === nay), onclick: () => { for (const b of d.children) b.setAttribute('aria-checked', String(b.textContent === t)); f(k); } }, t)); return d; };
const the = (ten: string, ...con: Con[]): HTMLElement => h('section', { lop: 'the' }, ten && h('header', {}, h('h2', {}, ten)), ...con);

/* ---------- Con trỏ ---------- */
const MAY = 'M0 0L0 17L4 13.2L6.6 19.4L9.6 18.1L7 12.2L12.4 12.2Z';
const tro = (id: string, x: Rieng, co = x.coConTro): string => {
  const k = S.conTro.find((q) => q.id === id);
  // Nhãn dán đặt ở góc dưới bên phải của hình, giống cách app vẽ con trỏ thật (ConTro.ve).
  return k ? `<g class="ca" data-nhan="${x.nhan}" data-co="${x.coNhan * co}" opacity="${x.moConTro}"><path d="${k.duong}" transform="rotate(${k.xoay + x.xoayConTro}) scale(${co})" fill="${x.toConTro}" stroke="${x.vienConTro}" stroke-width="${x.dayVien}" stroke-linejoin="round" paint-order="stroke"/></g>` : `<path d="${MAY}" transform="scale(1.2)" fill="#000" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/>`;
};
const NS = 'http://www.w3.org/2000/svg';
const veSvg = (s: SVGSVGElement, ma: string): SVGGraphicsElement | null => { s.innerHTML = ma; const g = s.querySelector<SVGGraphicsElement>('g.ca'); if (g?.dataset.nhan) { const b = g.getBBox(), c = Number(g.dataset.co), t = document.createElementNS(NS, 'text'); t.textContent = g.dataset.nhan; t.setAttribute('font-size', String(c)); t.setAttribute('x', String(b.x + b.width - c * 0.35)); t.setAttribute('y', String(b.y + b.height + c * 0.35)); g.append(t); } return s.querySelector('g, path'); };
const veTro = (): void => { const e = goc.querySelector<SVGSVGElement>('.san .tro'); if (e) veSvg(e, tro(r().conTro, r())); goc.querySelectorAll<SVGSVGElement>('svg.ct[data-id]').forEach((s) => { const b = veSvg(s, tro(s.dataset.id!, r(), 1.4))?.getBBox(); if (!b) return; const c = Math.max(56, b.height + 8), w = c * 1.5; s.setAttribute('viewBox', `${b.x + b.width / 2 - w / 2} ${b.y + b.height / 2 - c / 2} ${w} ${c}`); }); };

/* ---------- Khu chơi ---------- */
const san = (): HTMLElement => {
  const e = h('div', { lop: `san${aoDang ? ' ao' : ''}` });
  if (!S.hien) { e.append(h('div', { lop: 'tat' }, `${nv().ten} đang ẩn`, h('button', { lop: 'nut chinh', onclick: () => bao({ t: 'hien' }) }, `Hiện ${nv().ten}`))); return e; }
  manLamViec(e, (ct) => { if (nhom === 'tro') sang(`ct-${ct}`); }, (k) => bao({ t: 'keo', k })); e.insertAdjacentHTML('beforeend', '<svg class="tro"></svg>');
  return e;
};
const baoKhu = (): void => {
  const e = goc.querySelector('.san'), q = e?.getBoundingClientRect(); if (!q || !S.hien || goc.querySelector('.phu-man')) { bao({ t: 'khu', k: null }); return; }
  // Các bảng nổi trên sân không thuộc khu chơi: rê lên đó thì nhân vật về chỗ trống, không che thanh trượt.
  const tru = [...goc.querySelectorAll('.noi')].map((n) => n.getBoundingClientRect()).filter((n) => n.width).map((n) => [n.left - 6, n.top - 6, n.width + 12, n.height + 12]), p = goc.querySelector('.noi.chinh')?.getBoundingClientRect(), d = goc.querySelector('.noi.day')?.getBoundingClientRect();
  const g = [(q.left + (p?.width ? p.left : q.right)) / 2 + 40, (q.top + (d?.width ? d.top : q.bottom)) / 2 + (d ? 60 : 0)]; bao({ t: 'khu', k: [q.left, q.top, q.width, q.height], tru, g });
  const t = goc.querySelector<SVGElement>('.san .tro'); if (t) { t.style.left = `${g[0]! - q.left}px`; t.style.top = `${g[1]! - q.top}px`; }
};
new ResizeObserver(() => { if (S) { baoKhu(); veHet(); } }).observe(goc);

/* ---------- Các trang ---------- */
/** Màu nền riêng của từng con trong khung chọn. */
const NEN: Record<string, string> = { taroo: '#ffe6d1', 'meo-mun': '#fff0bd', tho: '#ffe1e8', hamster: '#dce8fd', vit: '#dcf3d8', 'mo-vit': '#cff0ec', capybara: '#f0e3d3' };
const nen = (id: string): string => `--o:${NEN[id] ?? '#e9ecf2'}`;
/** Khuôn mặt trong ô chọn: tâm mặt (x, y) và bề rộng mặt, tính theo chiều cao hình. */
const MAT: Record<string, [number, number, number]> = { taroo: [0.343, 0.406, 0.614], 'meo-mun': [0.4, 0.491, 0.586], tho: [0.4, 0.471, 0.543], hamster: [0.4, 0.466, 0.586], vit: [0.4, 0.48, 0.543], 'mo-vit': [0.4, 0.463, 0.557], capybara: [0.4, 0.457, 0.614] };
const catMat = (e: HTMLElement, id: string): HTMLElement => { const [x, y, d] = MAT[id] ?? [0.4, 0.58, 0.95], o = 54, h1 = o / d; e.style.cssText = `width:${h1 * 0.8}px;height:${h1}px;left:${o / 2 - x * h1}px;top:${46 - y * h1}px`; return e; };
const chonNV = (id: string): void => { if (id !== S.c.nhanVat) doi(() => { S.c.nhanVat = id; }, true); };
const trangSan = (): Con[] => {
  const n = nv(), dan = h('div', { lop: 'dan', role: 'radiogroup', 'aria-label': 'Chọn nhân vật' });
  for (const k of S.nhanVat) { const b = h('button', { role: 'radio', 'aria-checked': String(k.id === n.id), title: k.ten, 'aria-label': k.ten, style: nen(k.id), onclick: () => chonNV(k.id) }), m = h('i', { lop: 'mat' }); m.append(catMat(oHinh(b, k, 'mat'), k.id)); b.append(m); if (k.id === n.id) b.append(h('span', {}, k.ten)); dan.append(b); }
  const luoi = h('div', { lop: 'tt' });
  if (nhom === 'tro') for (const [k, ten] of LOAI_TRO) luoi.append(h('div', { lop: 'o', 'data-k': `ct-${k}`, onclick: () => { sang(`ct-${k}`); const z = goc.querySelector(`.san [data-ct="${k}"]`); z?.classList.remove('chi'); requestAnimationFrame(() => z?.classList.add('chi')); } }, h('div', { lop: 'hinh gl', html: k === 'default' ? `<svg viewBox="-6 -4 28 30">${tro(r().conTro, { ...r(), nhan: '', coConTro: 1, moConTro: 1 })}</svg>` : GLYPH[k] }), h('span', {}, ten)));
  else for (const t of n.trangThai) {
    const gan = r().gan[t.khoa as ViecGan], ten = gan && gan !== 'khong' ? gan : t.dongTac, o = h('div', { lop: 'o', 'data-k': t.khoa, title: t.cach });
    o.append(oHinh(o, n, ten), h('span', {}, t.ten)); o.onclick = () => { bao(['nut', 'tep', 'cuaSo'].includes(t.khoa) ? { t: 'thu', k: t.khoa } : { t: 'dien', ten }); sang(t.khoa); };
    if (t.gan) o.append(h('button', { lop: `but${gan ? ' co' : ''}`, html: i('but'), 'aria-label': `Đổi động tác khi ${t.ten.toLowerCase()}`, title: 'Đổi động tác', onclick: (e: Event) => { e.stopPropagation(); chonDongTac(t.khoa as ViecGan); } }));
    luoi.append(o);
  }
  const nut = h('button', { lop: 'nut nho noi an-het', onclick: () => { trong = !trong; dung(); } }, trong ? 'Hiện bảng chỉnh' : 'Chỉ xem sân'); if (trong) return [san(), nut];
  return [san(), h('div', { lop: 'noi tren' }, dan), nut, h('div', { lop: `noi chinh${moChinh ? '' : ' gon'}` }, h('button', { lop: 'mo-chinh', 'aria-expanded': String(moChinh), html: `<span>Tinh chỉnh ${n.ten}</span>${i('mui')}`, onclick: () => { moChinh = !moChinh; dung(); } }), moChinh && thanhNhanVat()), h('div', { lop: 'noi day' }, doan('Nhóm trạng thái', [['viec', 'Hành động'], ['tro', 'Loại con trỏ']], nhom, (k) => { nhom = k as 'viec'; dung(); }), luoi)];
};
const thanhNhanVat = (): HTMLElement => {
  const n = nv(), x = r();
  return the(muc === 'san' ? '' : 'Tinh chỉnh', doan('Cách di chuyển', [['theo', 'Theo chuột'], ['choi', 'Tự đi chơi']], x.cheDo, (k) => doi(() => { r().cheDo = k as 'theo'; }, true)), h('div', { style: 'height:12px' }),
    truot({ ten: 'Kích thước', tu: n.co.nhoNhat, den: n.co.lonNhat, goc: n.co.macDinh, don: 'px', doc: () => r().co, ghi: (v) => { r().co = v; } }),
    truot({ ten: 'Độ trong suốt', tu: 1, den: 0.1, goc: 1, don: '%', ...phanTram, doc: () => r().doMo, ghi: (v) => { r().doMo = v; } }),
    truot({ ten: 'Cách con trỏ', tu: 0, den: 400, goc: 50, don: 'px', doc: () => r().cach, ghi: (v) => { r().cach = v; } }),
    truot({ ten: 'Lệch lên, xuống', tu: -200, den: 200, goc: 0, don: 'px', doc: () => r().lech, ghi: (v) => { r().lech = v; } }),
    truot({ ten: 'Tốc độ chạy', tu: 0.2, den: 3, goc: 0.53, don: 'lần', le: 2, doc: () => r().tocDo, ghi: (v) => { r().tocDo = v; } }),
    truot({ ten: 'Độ hiếu động', tu: 0.3, den: 3, goc: 0.7, don: 'lần', le: 2, doc: () => r().hieuDong, ghi: (v) => { r().hieuDong = v; } }),
    truot({ ten: 'Ngủ sau', tu: 5, den: 600, goc: 46, don: 'giây', doc: () => r().ngu, ghi: (v) => { r().ngu = v; } }));
};
const trangNhanVat = (): Con[] => {
  const luoi = h('div', { lop: 'luoi con', role: 'radiogroup', 'aria-label': 'Nhân vật' }), n = nv(), to = h('div', { lop: 'dang-chon', style: nen(n.id) });
  to.append(oHinh(to, n, 'dung'), h('div', {}, h('h2', {}, n.ten), h('p', {}, n.moTa || 'Nhân vật bạn tự thêm.'), h('button', { lop: 'nut', onclick: () => bao({ t: 'mac-dinh' }) }, 'Đặt về ban đầu')));
  for (const k of S.nhanVat) {
    const b = h('div', { lop: 'chon', role: 'radio', 'aria-checked': String(k.id === n.id), title: k.moTa, style: nen(k.id), onclick: () => chonNV(k.id) }); b.append(oHinh(b, k, 'dung'), h('span', {}, k.ten));
    if (S.c.tuTao.some((t) => t.id === k.id)) { const x = h('button', { lop: 'bo', html: i('x'), 'aria-label': `Xoá ${k.ten}`, title: 'Xoá' }); x.onclick = (e) => { e.stopPropagation(); if (x.classList.contains('hoi')) bao({ t: 'xoa-rieng', id: k.id }); else { x.classList.add('hoi'); x.textContent = 'Xoá hẳn?'; setTimeout(() => { x.classList.remove('hoi'); x.innerHTML = i('x'); }, 3000); } }; b.append(x); }
    luoi.append(b);
  }
  const e = h('input', { lop: 'chu', placeholder: 'Dán một emoji', 'aria-label': 'Emoji' });
  const themE = (): void => { const c = motEmoji(e.value); if (!c) { loi = 'Nhập một emoji, ví dụ 🐸. Nhấn ⌃⌘Space để mở bảng emoji.'; dung(); return; } loi = ''; const id = `rieng-${crypto.randomUUID()}`; doi(() => { S.c.tuTao.push({ id, ten: c, emoji: c }); S.c.nhanVat = id; }); bao({ t: 'tai-lai' }); };
  e.onkeydown = (k) => { if (k.key === 'Enter') themE(); };
  const ra: Con[] = [the('', to, luoi, h('div', { lop: 'them' }, h('button', { lop: 'nut', html: `${i('anh')}${ban ? 'Đang tách nền…' : 'Thêm từ ảnh'}`, ...(ban ? { disabled: '' } : {}), onclick: () => bao({ t: 'them-anh' }) }), e, h('button', { lop: 'nut', onclick: themE }, 'Thêm emoji')), loi && h('p', { lop: 'loi' }, loi))];
  const rieng = S.c.tuTao.find((t) => t.id === n.id);
  if (rieng) { const ten = h('input', { lop: 'chu', value: rieng.ten, maxlength: 24, 'aria-label': 'Tên nhân vật' }); ten.onchange = () => { if (ten.value.trim()) { doi(() => { rieng.ten = ten.value.trim(); }); bao({ t: 'tai-lai' }); } }; ra.push(the('', h('div', { lop: 'dong' }, h('div', { lop: 'ten' }, 'Tên nhân vật'), ten))); }
  if (n.bangMau.length) {
    const bang = h('div', { lop: 'luoi nho', role: 'radiogroup', 'aria-label': 'Bộ màu' });
    for (const b of n.bangMau) bang.append(h('button', { lop: 'chon', role: 'radio', 'aria-checked': String(Object.entries(b.mau).every(([k, v]) => r().mau[k]?.toLowerCase() === v)), onclick: () => doi(() => Object.assign(r().mau, b.mau), true) }, h('div', { lop: 'mau', html: n.mau.slice(0, 3).map((m) => `<i style="background:${b.mau[m.khoa]}"></i>`).join('') }), h('span', {}, b.ten)));
    const pha = h('div', { lop: 'pha' }); for (const m of n.mau) { const c = h('input', { type: 'color', value: r().mau[m.khoa] }); c.oninput = () => { doi(() => { r().mau[m.khoa] = c.value; }); veHet(); }; c.onchange = () => dung(); pha.append(h('label', {}, c, m.ten)); }
    ra.push(the(`Màu của ${n.ten}`, bang, pha));
  }
  return ra;
};
const NHAN = '⭐💜🌸🍓🎀🐟🍀🌈🍩🔥👑🫧';
const motEmoji = (s: string): string | undefined => { const c = [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(s.trim())][0]?.segment; return c && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(c) ? c : undefined; };
const trangConTro = (): Con[] => {
  const x = r(), luoi = h('div', { lop: 'luoi nho', role: 'radiogroup', 'aria-label': 'Kiểu con trỏ' });
  for (const k of [...S.conTro, { id: 'that', ten: 'Của máy' }]) luoi.append(h('button', { lop: 'chon', role: 'radio', 'aria-checked': String(x.conTro === k.id), html: `<svg class="ct" data-id="${k.id}" viewBox="-20 -14 56 60"></svg><span>${k.ten}</span>`, onclick: () => doi(() => { r().conTro = k.id; }, true) }));
  const ra: Con[] = [baoTat('thayConTro', 'Máy đang dùng con trỏ gốc'), the('Kiểu con trỏ', luoi)];
  if (x.conTro !== 'that') {
    const mau = h('div', { lop: 'pha', style: 'margin-top:0' }); for (const [k, t] of [['toConTro', 'Màu trong'], ['vienConTro', 'Màu viền']] as const) { const c = h('input', { type: 'color', value: x[k] }); c.oninput = () => doi(() => { r()[k] = c.value; }); mau.append(h('label', {}, c, t)); }
    const nhan = h('div', { lop: 'nhan', role: 'radiogroup', 'aria-label': 'Nhãn dán' }), go = h('input', { lop: 'chu', placeholder: 'Emoji khác', 'aria-label': 'Emoji khác' });
    for (const k of ['', '⭐', '💜', '🌸', '🍓', '🎀', '🐟', '🍀', '🌈', '🍩', '🔥', '👑', '🫧', ...(x.nhan && !NHAN.includes(x.nhan) ? [x.nhan] : [])]) nhan.append(h('button', { role: 'radio', 'aria-checked': String(x.nhan === k), 'aria-label': k || 'Không gắn', html: k || i('cam'), onclick: () => doi(() => { r().nhan = k; }, true) }));
    go.onchange = () => { const e = motEmoji(go.value); if (e) doi(() => { r().nhan = e; }, true); else go.value = ''; }; nhan.append(go);
    ra.push(the('Nhãn dán kèm con trỏ', nhan, x.nhan && h('div', { style: 'height:12px' }), x.nhan && truot({ ten: 'Cỡ nhãn dán', tu: 8, den: 48, goc: 20, don: 'px', doc: () => r().coNhan, ghi: (v) => { r().coNhan = v; } })));
    ra.push(the('Màu và hình dáng', mau, h('div', { style: 'height:12px' }),
      truot({ ten: 'Kích thước', tu: 0.5, den: 4, goc: 1, don: '%', hienTu: (v) => v * 100, veTu: (v) => v / 100, doc: () => r().coConTro, ghi: (v) => { r().coConTro = v; } }),
      truot({ ten: 'Độ trong suốt', tu: 1, den: 0.2, goc: 1, don: '%', ...phanTram, doc: () => r().moConTro, ghi: (v) => { r().moConTro = v; } }),
      truot({ ten: 'Độ dày viền', tu: 0, den: 8, goc: 3.4, don: 'px', le: 1, doc: () => r().dayVien, ghi: (v) => { r().dayVien = v; } }),
      truot({ ten: 'Góc xoay', tu: -180, den: 180, goc: 0, don: '°', doc: () => r().xoayConTro, ghi: (v) => { r().xoayConTro = v; } })),
      the('', dongTat('Thay cả bàn tay chỉ', 'Bàn tay hiện khi rê lên liên kết.', x.caBanTay, (b) => doi(() => { r().caBanTay = b; }))));
  }
  return ra;
};
const trangHanh = (): Con[] => {
  const n = nv(), nhom = [...new Set(n.hanh.map((k) => k.nhom))], tenDT = (k?: string): string => k === 'khong' ? 'Không làm gì' : n.dongTac.find((d) => d.khoa === k)?.ten ?? 'Mặc định';
  return [the('Khi bạn làm gì, nhân vật làm gì', ...n.trangThai.filter((t) => t.gan).map((t) => h('div', { lop: 'dong' }, h('div', { lop: 'ten' }, t.ten), h('span', { lop: 'phu' }, dangTat(t.khoa) ? 'Đang tắt' : tenDT(r().gan[t.khoa as ViecGan] ?? t.macDinh)), dangTat(t.khoa) ? batLai(CAN[t.khoa]!) : h('button', { lop: 'nut nho', 'aria-label': `Đổi động tác khi ${t.ten.toLowerCase()}`, onclick: () => chonDongTac(t.khoa as ViecGan) }, 'Đổi')))),
    ...nhom.map((g) => the(g, ...n.hanh.filter((k) => k.nhom === g).map((k) => dangTat(k.khoa) ? h('div', { lop: 'dong' }, h('div', { lop: 'ten' }, k.ten, h('p', { lop: 'phu' }, 'Đang tắt cho mọi nhân vật ở mục Tính năng.')), batLai(CAN[k.khoa]!)) : dongTat(k.ten, k.moTa, r().hanh[k.khoa] ?? k.macDinh, (b) => doi(() => { r().hanh[k.khoa] = b; })))))];
};
type Bat = TinhNang | 'nhePin' | 'dauCuaSo' | 'batChuot' | 'anToanManHinh';
/** Công tắc chung cho cả app. Nhóm "App được biết gì": tắt là phần Swift thôi đọc tín hiệu đó (San.batDauNghe). */
const trangTinhNang = (): Con[] => {
  const d = (k: Bat, ten: string, moTa?: string): HTMLElement => dongTat(ten, moTa, S.c[k], (b) => doi(() => { S.c[k] = b; }));
  const NGHE: [Bat, string, string][] = [['ngheBam', 'Cú bấm chuột', 'Nhân vật ra đòn vào chỗ bạn bấm. Tắt thì vẫn vuốt và nhấc nhân vật được.'], ['ngheCuon', 'Cuộn trang', 'Chỉ biết cuộn nhanh hay chậm.'], ['nghePhim', 'Gõ phím', 'Chỉ biết là có gõ, và phím Space. Không biết các phím khác.'], ['ngheChep', 'Sao chép', 'Chỉ biết là vừa chép, không đọc nội dung.'], ['ngheKeo', 'Kéo tệp, kéo cửa sổ', 'Chỉ biết loại món đồ, không đọc tên hay nội dung.'], ['dauCuaSo', 'Vị trí các cửa sổ', 'Để nhân vật nhảy lên đậu khi tự đi chơi. Không đọc tên hay nội dung cửa sổ.']];
  const het = NGHE.every(([k]) => S.c[k]);
  return [
    the('Trên màn hình', d('thayConTro', 'Thay con trỏ chuột', 'Tắt thì máy dùng lại con trỏ gốc, nhân vật vẫn chạy theo.'), d('hieuUng', 'Hiệu ứng ở chỗ bấm', 'Sao nổ, vết cào, con dấu, giọt nước…'), d('batChuot', 'Vuốt và nhấc nhân vật', 'Tắt thì cú bấm đi xuyên qua, tới ứng dụng bên dưới.'), d('batNhac', 'Lời nhắc', 'Tắt một lần cho mọi lời nhắc, không mất lời nào.')),
    the('App được biết gì', h('p', { lop: 'phu', style: 'padding-bottom:4px' }, 'Tắt mục nào thì app ngừng đọc tín hiệu đó. Không có gì được lưu hay gửi đi.'), ...NGHE.map(([k, t, m]) => d(k, t, m)), h('div', { lop: 'dong' }, h('div', { lop: 'ten' }), h('button', { lop: 'nut nho', onclick: () => doi(() => { for (const [k] of NGHE) S.c[k] = !het; }, true) }, het ? 'Tắt tất cả' : 'Bật tất cả'))),
    the('Pin', d('nhePin', 'Vẽ nhẹ hơn khi dùng pin', 'Còn khoảng 30 đến 40 hình mỗi giây, cả khi máy ở chế độ Nguồn điện thấp.')),
  ];
};
const trangNhac = (): Con[] => [baoTat('batNhac', 'Các lời nhắc đang im'), ...S.c.nhac.map((l) => {
  const chu = h('input', { lop: 'chu', value: l.loi, 'aria-label': 'Lời nhắc', placeholder: 'Lời nhắc' }); chu.onchange = () => doi(() => { l.loi = chu.value; });
  return h('section', { lop: 'the nhac' }, h('div', { lop: 'hang' }, chu, congTac(l.bat, l.loi, (b) => doi(() => { l.bat = b; }))), truot({ ten: 'Nhắc mỗi', tu: 1, den: 240, goc: 45, don: 'phút', doc: () => l.phut, ghi: (v) => { l.phut = Math.round(v); } }),
    h('div', { lop: 'hang' }, h('button', { lop: 'nut nho', onclick: () => bao({ t: 'nhac', id: l.id }) }, 'Xem thử'), h('button', { lop: 'nut nho do xoa', onclick: () => doi(() => { S.c.nhac = S.c.nhac.filter((q) => q.id !== l.id); }, true) }, 'Xoá')));
}), h('div', {}, h('button', { lop: 'nut', onclick: () => doi(() => { S.c.nhac.push({ id: crypto.randomUUID().toUpperCase(), bat: true, loi: 'Nghỉ một chút nhé!', phut: 45, dongTac: nv().trangThai.find((t) => t.khoa === 'space')!.dongTac }); }, true) }, 'Thêm lời nhắc')), h('p', { lop: 'phu', style: 'padding:0 8px' }, 'Chỉ nhắc khi bạn đang dùng máy. Rời máy trên 5 phút thì đếm lại từ đầu.')];
const trangApp = (): Con[] => [the('', dongTat('Ẩn khi có ứng dụng toàn màn hình', 'Khi xem phim, trình chiếu, chơi game.', S.c.anToanManHinh, (b) => doi(() => { S.c.anToanManHinh = b; }))),
  the('Luật theo ứng dụng', !S.c.luat.length && h('p', { lop: 'rong' }, `Chưa có ứng dụng nào. ${nv().ten} xuất hiện ở mọi nơi.`), ...S.c.luat.map((l) => h('div', { lop: 'dong' }, S.hinhApp[l.id] && h('img', { lop: 'app', src: S.hinhApp[l.id], alt: '' }), h('div', { lop: 'ten' }, l.ten), doan(`Khi dùng ${l.ten}`, [['an', 'Ẩn'], ['yen', 'Ngồi yên']], l.man, (k) => doi(() => { l.man = k; })), h('button', { lop: 'dong-lai', html: i('x'), 'aria-label': `Bỏ ${l.ten}`, onclick: () => doi(() => { S.c.luat = S.c.luat.filter((q) => q.id !== l.id); }, true) }))), h('button', { lop: 'nut', style: 'margin-top:8px', onclick: () => bao({ t: 'them-app' }) }, 'Thêm ứng dụng…'))];
const trangChung = (): Con[] => [the('', dongTat('Mở cùng máy', undefined, S.moCungMay, (b) => bao({ t: 'mo-cung-may', bat: b })), dongTat('Phím tắt ⌃⌥T', 'Ẩn hoặc hiện nhân vật ở bất kỳ đâu.', S.c.phimTat, (b) => doi(() => { S.c.phimTat = b; }))),
  the('Riêng tư', h('p', { lop: 'phu' }, 'TarooCursor không xin quyền nào và không gửi gì ra mạng. App biết vị trí chuột, vị trí các cửa sổ, và rằng bạn vừa gõ hay vừa chép. Trong các phím, app chỉ nhận ra phím Space; các phím khác, nội dung chép và nội dung cửa sổ thì không biết. Từng thứ tắt được ở mục Tính năng.')), S.thongTin.phienBan && h('p', { lop: 'phu', style: 'padding:0 8px' }, `Phiên bản ${S.thongTin.phienBan}`), h('div', {}, h('button', { lop: 'nut', onclick: () => bao({ t: 'thoat' }) }, 'Thoát TarooCursor'))];

const PHAT_HANH_MACOS = [
  {
    phienBan: '0.2.1',
    ngay: '2026-12-31',
    noiDung: 'Thêm mục Giới thiệu với thông tin bản quyền, giấy phép MIT, phiên bản đang chạy và lịch sử phát hành.',
  },
  {
    phienBan: '0.2.0',
    ngay: '2026-12-31',
    noiDung: 'Bảy nhân vật, tùy chỉnh con trỏ, nhắc nghỉ và thêm nhân vật từ ảnh hoặc emoji.',
  },
];

const trangGioiThieu = (): Con[] => {
  const { phienBan, banDung, macOSToiThieu, banQuyen, giayPhep } = S.thongTin;
  return [
    the('', h('div', { lop: 'thong-tin-app' },
      h('img', { src: 'bieu-tuong.png', alt: '' }),
      h('div', {},
        h('h2', {}, 'TarooCursor cho macOS'),
        h('p', { lop: 'phu' }, phienBan ? `Phiên bản đang chạy ${phienBan}${banDung ? ` (bản dựng ${banDung})` : ''}` : 'Chưa có thông tin phiên bản'),
        macOSToiThieu && h('p', { lop: 'phu' }, `Yêu cầu macOS ${macOSToiThieu} trở lên`)))),
    the('Bản quyền và giấy phép',
      banQuyen && h('p', {}, banQuyen),
      giayPhep && h('details', { lop: 'giay-phep' }, h('summary', {}, 'Đọc giấy phép MIT'), h('pre', {}, giayPhep.trim()))),
    the('Lịch sử phiên bản',
      ...PHAT_HANH_MACOS.map((ban) => h('div', { lop: 'dong ban-phat-hanh' },
        h('div', { lop: 'ten' }, h('h3', {}, `Phiên bản ${ban.phienBan}`), h('p', { lop: 'phu' }, ban.noiDung)),
        h('time', { lop: 'phu', datetime: ban.ngay }, new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(ban.ngay))))),
      h('button', { lop: 'nut nho', onclick: () => bao({ t: 'ban-phat-hanh' }) }, 'Xem các bản phát hành trên GitHub')),
  ];
};

/** Bảng chọn động tác cho một việc. */
const chonDongTac = (v: ViecGan): void => {
  const n = nv(), t = n.trangThai.find((q) => q.khoa === v)!, luoi = h('div', { lop: 'luoi nho' }), nen = h('div', { lop: 'phu-man' }), nay = r().gan[v] ?? '';
  const dong = (): void => { removeEventListener('keydown', thoat, true); nen.remove(); dung(); }, thoat = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); dong(); } };
  const chon = (k: string): void => { doi(() => { if (k) r().gan[v] = k; else delete r().gan[v]; }); dong(); if (k && k !== 'khong') bao({ t: 'dien', ten: k }); };
  luoi.append(h('button', { lop: 'chon', 'aria-checked': String(!nay), html: `<div class="khong">${i('tu')}</div><span>Mặc định</span>`, onclick: () => chon('') }), h('button', { lop: 'chon', 'aria-checked': String(nay === 'khong'), html: `<div class="khong">${i('cam')}</div><span>Không làm gì</span>`, onclick: () => chon('khong') }));
  for (const d of n.dongTac) { const b = h('button', { lop: 'chon', 'aria-checked': String(nay === d.khoa), title: d.ten, onclick: () => chon(d.khoa) }); b.append(oHinh(b, n, d.khoa), h('span', {}, d.ten)); luoi.append(b); }
  nen.append(h('div', { lop: 'bang', role: 'dialog', 'aria-label': 'Chọn động tác' }, h('header', {}, h('h1', {}, `${t.ten}: ${n.ten} sẽ làm gì?`), h('button', { lop: 'dong-lai', html: i('x'), 'aria-label': 'Đóng', onclick: dong })), luoi));
  nen.onclick = (e) => { if (e.target === nen) dong(); }; addEventListener('keydown', thoat, true); goc.append(nen); veHet(); baoKhu();
};

const MUC: [string, string, () => Con[]][] = [['san', 'Sân chơi', trangSan], ['nhanVat', 'Nhân vật', trangNhanVat], ['conTro', 'Con trỏ', trangConTro], ['hanh', 'Hành vi', trangHanh], ['tinhNang', 'Tính năng', trangTinhNang], ['nhac', 'Nhắc nhở', trangNhac], ['app', 'Ứng dụng', trangApp], ['chung', 'Cài đặt chung', trangChung], ['gioiThieu', 'Giới thiệu', trangGioiThieu]];
let mucCu = '';
const dung = (): void => {
  const cuon = mucCu === muc ? goc.querySelector('.cuon')?.scrollTop ?? 0 : 0, cuonP = goc.querySelector('.phai, .noi.chinh')?.scrollTop ?? 0; mucCu = muc; cacO = []; sangToi.clear();
  const [, ten, f] = MUC.find((m) => m[0] === muc)!, trongSan = muc === 'san', gioiThieu = muc === 'gioiThieu';
  goc.replaceChildren(
    h('aside', {}, h('div', { lop: 'hieu' }, h('img', { src: 'bieu-tuong.png', alt: '' }), 'TarooCursor'), h('nav', {}, ...MUC.map(([k, t]) => h('button', { 'aria-current': k === muc ? 'page' : undefined, html: `${i(k)}<span>${t}</span>`, onclick: () => { muc = k; loi = ''; dung(); } }))),
      h('div', { lop: 'cong' }, 'Hiện nhân vật', congTac(S.hien, 'Hiện nhân vật trên màn hình', (b) => b ? bao({ t: 'hien' }) : doi(() => { S.c.bat = false; })))),
    h('main', { lop: trongSan ? 'choi' : '' }, !trongSan && h('header', {}, h('h1', {}, ten)), ...(trongSan ? f() : [h('div', { lop: 'cuon' }, ...f())])),
    trongSan || gioiThieu ? '' : h('div', { lop: 'phai' }, san(), muc === 'nhanVat' && thanhNhanVat()));
  goc.classList.toggle('rong', trongSan);
  goc.classList.toggle('gioi-thieu', gioiThieu);
  const q = goc.querySelector('.cuon'); if (q) q.scrollTop = cuon; const ph = goc.querySelector('.phai, .noi.chinh'); if (ph) ph.scrollTop = cuonP;
  veTro(); veHet(); baoKhu();
};
const sang = (k: string): void => {
  const e = goc.querySelector<HTMLElement>(`.o[data-k="${k}"]`); if (!e) return; const n = performance.now();
  if (dangSang !== k) { goc.querySelector('.o.sang')?.classList.remove('sang'); sangToi.set(dangSang, 0); dangSang = k; }
  e.classList.add('sang'); sangToi.set(k, n + 1400); const q = cacO.find((x) => x.el === e); if (q && !q.tu) q.tu = n;
};

const CaiDat = {
  nhan(d: Dat): void { S = d; if (goc.querySelector('.phu-man')) return; dung(); },
  trangThai: sang,
  ao(b: boolean): void { aoDang = b; goc.querySelector('.san')?.classList.toggle('ao', b); },
  ban(b: boolean): void { ban = b; loi = ''; if (S) dung(); },
  loi(t: string): void { loi = t; dung(); },
  muc(k: string): void { muc = k; if (S) dung(); },
};
declare global { interface Window { CaiDat: typeof CaiDat } }
window.CaiDat = CaiDat;
document.addEventListener('contextmenu', (e) => { if (!(e.target as Element).closest('input')) e.preventDefault(); });
bao({ t: 'san-sang' });
