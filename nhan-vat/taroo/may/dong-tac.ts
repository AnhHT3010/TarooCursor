import { lay, type TenDang } from './dang';
import { C, chot, DAI, DOAN_TAY, dungHuong, GAY, K, T, tron, TUI, type Khung } from './khung';
import { Lung } from './than';
import { clamp, mix, RAD, smooth, TAU, wrap180 } from './toan';
import type { MonVe, TenDo } from './tui';

/** Các động tác, viết bằng số trên khung. Mỗi hàm chỉnh tư thế đứng sẵn của hướng hiện tại tại thời điểm t giây. */
export interface Canh {
  /** false: chủ tắt túi thần kỳ, đồ hiện ngay trên tay. */
  tui?: boolean;
  /** Độ căng thước 0..1, chỉ nghiêng thân; không kéo dài tay. */
  thuoc?: number;
  /** Con trỏ đang ở đâu so với chân Taroo, px của tranh. */
  tro?: { x: number; y: number };
  /** Nhìn sang phải màn hình: chọn phía cho dáng đặc biệt. */
  phai: boolean;
  /** Hướng thân, độ: 0 sang phải, 90 quay lưng, 270 quay mặt. */
  goc: number;
  /** Đi, chạy: pha 0..1 của một vòng bước, quãng thân đi được trong một vòng (px của tranh), hướng đi trên màn hình. */
  pha: number; vong: number; dx: number; dy: number;
  /** Góc lộn theo tay cuộn chuột, độ; null: tự lộn. */
  lan: number | null;
  /** Lúc bị xách: góc của thân, tay, chân, đuôi so với phương thẳng đứng, độ. null: tự đung đưa. */
  treo: { than: number; tay: number; chan: number; duoi: number } | null;
}
export type TenDongTac =
  | 'dung' | 'di' | 'chay' | 'ngoi' | 'cho' | 'nam' | 'ngu' | 'tinh' | 'tayTrai' | 'tayPhai' | 'haiTay' | 'nga' | 'vuot' | 'dap' | 'goi' | 'lan'
  | 'dapTay' | 'giam' | 'rinh' | 'gai' | 'ngap' | 'nhac' | 'roi' | 'tha' | 'go' | 'doc' | 'chep' | 'vui' | 'buon' | 'ngac'
  | 'chup' | 'taiLen' | 'taiXuong' | 'dongDau' | 'quet' | 'timKiem' | 'mua' | 'phao' | 'bongDen' | 'banDo' | 'nuoc' | 'cuonGiay' | 'the' | 'khuya' | 'van' | 'bong' | 'lucTui' | 'roiDu' | 'tiepDu'
  | 'giatMinh' | 'dapTro' | 'tuotTay' | 'vap' | 'nhatDo' | 'omDo' | 'phuiTay'
  | 'cuonThuoc' | 'nam-keo' | 'doi-cho' | 'keo-gian' | 'soi' | 'cam' | 'hoi' | 'nham' | 'menu';
export type DoVat = 'cat' | 'kinh' | 'giay' | 'but' | 'thuoc' | 'to' | TenDo;
/** Một món trong động tác: lấy ra lúc ra, cất lúc vao (giây; không ghi thì giữ tới khi đổi động tác). bung: lúc bung và lúc cụp dù. */
export interface Mon { v: DoVat; ra: number; vao?: number; bung?: readonly [number, number]; /** Món vừa nhặt hay đang ôm: bộ máy thay bằng đúng món thật. */ kieu?: 'nhat' | 'om' }
export type HieuUng = 'z' | 'sao' | 'tim' | 'tia' | 'hoi' | 'cham' | 'gio' | 'mo-hoi' | 'mua' | 'tep' | 'phao' | 'chop' | 'bui' | 'bop';
interface DongTac {
  ten: string;
  /** Số giây của một lượt; lap: chạy mãi tới khi đổi. */
  dai: number; lap: boolean;
  /** Đủ tám hướng, hay chỉ trái phải. */
  huong: 8 | 2;
  /** Dáng nằm, ngồi...: đầu cũng theo phía trái phải. */
  dat?: boolean;
  mon?: readonly Mon[]; hieu?: HieuUng;
  /** Giây được giữ lại khi máy bật giảm chuyển động. */
  tinh?: number;
  /** Hiệu ứng chỉ hiện trong khoảng này (giây); không ghi thì hiện suốt. */
  khi?: readonly [number, number];
  /** Thời gian trộn từ động tác trước, giây. */
  vao?: number;
  lam: (v: Khung, t: number, m: Canh) => void;
}

const sin = (x: number): number => Math.sin(x * TAU);
const cong = (v: Khung, k: number, d: number): void => { v[k] = v[k]! + d; };
/** Lên rồi xuống trong [a, b], giữ ở giữa. */
const giu = (t: number, a: number, b: number, vao: number, ra = vao): number => smooth(a, a + vao, t) * (1 - smooth(b - ra, b, t));
/** Vọt quá đích rồi về. */
const qua = (k: number): number => { const q = clamp(k) - 1; return 1 + 2.4 * q * q * q + 1.4 * q * q; };
/** Nhún tắt dần sau khi chạm đất: chùng gối là chính, cả người chỉ bẹp rất ít. */
const nhun = (v: Khung, t: number, d: number): void => { if (t < 0) return; const n = Math.sin(t * 15) * Math.exp(-t * 6.5) * d; v[K.sy] = v[K.sy]! * (1 - n * 0.3); v[K.sx] = v[K.sx]! * (1 + n * 0.25); cong(v, K.hy, n * 130); cong(v, K.oy, n * 26); };
const co = (m: Canh): number => Math.cos(m.goc * RAD);
const dang = (v: Khung, t: TenDang, m: Canh, k = 1): void => { tron(v, lay(t, m.phai), k); };

/** Tay giơ cao theo tám hướng (0 = E, 1 = NE, ...): góc hai đoạn của tay phải Taroo. Tay trái soi gương. */
const GIO = [[6, -36], [-2, -38], [-12, -44], [-4, -42], [174, 210], [188, 212], [188, 212], [188, 210]] as const;
const huong8 = (goc: number): number => (((goc / 45) % 8) + 8) % 8;
/** Đưa một tay về góc đích theo đường ngắn nhất. */
const tay = (v: Khung, b: 'R' | 'L', a1: number, a2: number, k: number, l1 = DOAN_TAY, l2 = DOAN_TAY, r = 13.5): void => {
  const o = b === 'R' ? K.tayR : K.tayL;
  // Khuỷu gập theo cánh tay trên, nên không bao giờ quay vòng ngược.
  const c1 = v[o + T.a1]!, gap = wrap180(v[o + T.a2]! - c1), n1 = c1 + wrap180(a1 - c1) * k; v[o + T.a1] = n1; v[o + T.a2] = n1 + gap + (wrap180(a2 - a1) - gap) * k;
  v[o + T.l1] = mix(v[o + T.l1]!, l1, k); v[o + T.l2] = mix(v[o + T.l2]!, l2, k); v[o + T.rh] = mix(v[o + T.rh]!, r, k);
  v[o + T.r2] = mix(v[o + T.r2]!, 10.5, k); v[o + T.r1] = mix(v[o + T.r1]!, 9.5, k);
};
/** Dang tay thấp sang bên, bàn tay hơi vểnh; cao: độ nhấc thêm. */
const dang2 = (v: Khung, m: Canh, cao: number): void => {
  for (const b of ['R', 'L'] as const) {
    const q = huong8(b === 'R' ? m.goc : 180 - m.goc), i = Math.floor(q) % 8, A = GIO[i]!, B = GIO[(i + 1) % 8]!, a = A[0] + wrap180(B[0] - A[0]) * (q - Math.floor(q)), s = Math.cos(a * RAD) < 0 ? -1 : 1;
    const a1 = a + s * (30 - cao), a2 = a1 - s * 24, o = b === 'R' ? K.tayR : K.tayL;
    if (b === 'R') tay(v, b, a1, a2, 1); else tay(v, b, 180 - a1, 180 - a2, 1);
    if (Math.sin(m.goc * RAD) < 0.3) v[o + T.z] = 1;
  }
};
/** Giơ một tay lên quá đầu, k từ 0 tới 1. */
export const gio = (v: Khung, b: 'R' | 'L', m: Canh, k: number, vay = 0): void => {
  const q = huong8(b === 'R' ? m.goc : 180 - m.goc), i = Math.floor(q) % 8, u = q - Math.floor(q), A = GIO[i]!, B = GIO[(i + 1) % 8]!;
  const a1 = A[0] + wrap180(B[0] - A[0]) * u, a2 = A[1] + wrap180(B[1] - A[1]) * u;
  if (b === 'R') tay(v, b, a1, a2 + vay, k); else tay(v, b, 180 - a1, 180 - a2 - vay, k);
  // Đang vẫy thì tay luôn ở trước thân, trừ khi quay lưng.
  const o = b === 'R' ? K.tayR : K.tayL;
  if (Math.sin(m.goc * RAD) < 0.3) v[o + T.z] = Math.max(v[o + T.z]!, k > 0.02 ? 1 : 0);
};
const cuoi = (v: Khung, k: number, hip = 0): void => { v[K.mo] = Math.max(v[K.mo]!, k); if (hip) { v[K.mi] = Math.max(v[K.mi]!, hip); v[K.vui] = Math.max(v[K.vui]!, hip); } };
/** Vẫy: rụt tay lấy đà, vọt lên, lắc hai nhịp, hạ xuống. */
const vay = (v: Khung, t: number, m: Canh, ben: readonly ('R' | 'L')[]): void => {
  const da = giu(t, 0, 0.24, 0.12), len = qua(clamp((t - 0.14) / 0.3)) * (1 - smooth(1.12, 1.42, t)), lac = Math.sin((t - 0.4) * 17) * 20 * giu(t, 0.38, 1.12, 0.1);
  cong(v, K.hy, da * 9); cong(v, K.or, -da * 3);
  for (const b of ben) gio(v, b, m, clamp(len, 0, 1.08), lac * (b === 'R' ? 1 : -1));
  if (ben.length === 1) { const s = ben[0] === 'R' ? -1 : 1; cong(v, K.g1, -s * 5 * clamp(len)); cong(v, K.or, s * 4 * clamp(len)); }
  cuoi(v, 0.8 * clamp(len));
};
/** Thời điểm chạm nút trong ba kiểu đạp, đập, giậm (giây). Bộ máy trên trang dùng đúng số này. */
export const CHAM = 0.36;
/** Mắt nhìn vào nút ở phía trước, hơi thấp. */
const nhinNut = (v: Khung, m: Canh, k: number): void => { cong(v, K.nx, (m.phai ? 6 : -6) * k); cong(v, K.ny, 5 * k); };
/** Buông thõng khi bị xách: tay sát thân, mũi chân chúi xuống, đuôi rủ và móc nhẹ sang bên. Góc của tay, chân, đuôi trễ hơn thân. */
const thong = (v: Khung, m: Canh, h: NonNullable<Canh['treo']>, k: number): void => {
  const c = co(m), lung = Math.sin(m.goc * RAD) > 0.3, tre = (q: number): number => clamp(h.than - q, -34, 34);
  const ta = tre(h.tay), ch = tre(h.chan), du = tre(h.duoi), n = Math.abs(c);
  tay(v, 'R', 98 - 4 * c - ta * 0.6, 82 - ta, k, 30, 26, 13); tay(v, 'L', 82 - 4 * c - ta * 0.6, 98 - ta, k, 30, 26, 12.5);
  for (const [o, b] of BAN) {
    const s = b ? 1 : -1, x = s * 27 * (1 - 0.35 * n) + c * 3, r = -ch * RAD, dai = 44;
    v[o + C.fx] = mix(v[o + C.fx]!, x + Math.sin(r) * dai, k); v[o + C.fy] = mix(v[o + C.fy]!, -8 - (1 - Math.cos(r)) * dai - (b ? 3 : 0), k);
    v[o + C.fr] = mix(v[o + C.fr]!, 90 - ch * 0.9 - s * 5, k); v[o + C.fw] = mix(v[o + C.fw]!, 31, k); v[o + C.fh] = mix(v[o + C.fh]!, 43, k); v[o + C.ng] = k * (lung ? 0.6 : 1); v[o + C.ho] = 0; v[o + C.tn] = mix(v[o + C.tn]!, lung ? 0 : 1, k); v[o + C.ax] = mix(v[o + C.ax]!, 0, k); v[o + C.t1] = mix(v[o + C.t1]!, -0.4, k); v[o + C.t2] = mix(v[o + C.t2]!, 0.4, k);
  }
  const ben = v[K.wl + 6]! >= v[K.wr + 6]! || c > 0 ? 1 : -1;
  cong(v, K.dr, ben * -104 * k - du * 0.9); cong(v, K.dc, ben * -84 * k); cong(v, K.dx, ben * 24 * k); cong(v, K.dy, 12 * k); v[K.ds] = 1 - 0.3 * k;
  cong(v, K.taiT, -7 * k); cong(v, K.taiP, 7 * k); cong(v, K.or, -h.than * 0.25 * k);
};
/** Hai tay chụm trước ngực, cầm một vật ở giữa. */
const cam = (v: Khung, m: Canh, k: number, cao = 0): void => {
  const c = co(m), lech = c * 16;
  for (const b of ['R', 'L'] as const) {
    const o = b === 'R' ? K.tayR : K.tayL, s = b === 'R' ? -1 : 1;
    if (Math.abs(c) < 0.85) { v[o + T.a1] = mix(v[o + T.a1]!, 90 - s * 34 - lech * 0.6, k); v[o + T.a2] = mix(v[o + T.a2]!, (s < 0 ? 22 : 158) - lech * 0.3 - cao * (s < 0 ? 1 : -1), k); v[o + T.l1] = mix(v[o + T.l1]!, 32, k); v[o + T.l2] = mix(v[o + T.l2]!, 20 - s * lech * 0.25, k); }
    else { v[o + T.a1] = mix(v[o + T.a1]!, c > 0 ? 58 : 122, k); v[o + T.a2] = mix(v[o + T.a2]!, c > 0 ? 6 - cao : 174 + cao, k); v[o + T.l2] = mix(v[o + T.l2]!, 32, k); }
  }
};

/** Một tay đưa lên che miệng. */
const cheMieng = (v: Khung, m: Canh, k: number): void => {
  const c = co(m), p = c >= -0.1, b = p ? 'L' : 'R', o = p ? K.tayL : K.tayR, lung = Math.sin(m.goc * RAD) > 0.3; if (k <= 0.001) return;
  tay(v, b, p ? 38 + 14 * Math.abs(c) : 142 - 14 * Math.abs(c), p ? -116 + 12 * Math.abs(c) : -64 - 12 * Math.abs(c), k, 28, 36, 13); if (!lung) { v[o + T.z] = 1; v[o + T.zh] = k > 0.55 ? 1 : v[o + T.zh]!; }
};
/** Đưa bàn tay tới một điểm trong toạ độ thân. Hai đoạn tay giữ nguyên chiều dài, khuỷu gập ra ngoài và xuống dưới. */
const voi = (v: Khung, b: 'R' | 'L', x: number, y: number, k: number, L = 35): void => {
  if (k <= 0.001) return;
  const o = b === 'R' ? K.tayR : K.tayL, [sx, sy] = new Lung(v).at(v[o + T.x]!, v[o + T.s]!), d = clamp(Math.hypot(x - sx, y - sy), 14, L * 2 - 0.6), g = Math.atan2(y - sy, x - sx), u = Math.acos(d / (2 * L)), n = b === 'R' ? -1 : 1;
  // Khuỷu gập về phía nào thì xét theo vai ở dáng đứng, để người nhún nghiêng chút ít không làm khuỷu lật bên.
  const g0 = Math.atan2(y + 161, x - n * 17), diem = (q: number): number => n * Math.cos(g0 + q) + 0.8 * Math.sin(g0 + q), p = diem(u) > diem(-u) ? u : -u, a1 = g + p, a2 = Math.atan2(sy + Math.sin(g) * d - sy - Math.sin(a1) * L, Math.cos(g) * d - Math.cos(a1) * L);
  tay(v, b, a1 / RAD, a2 / RAD, k, L, L, 13); v[o + T.z] = 1;
};
/** Đích của một tay, ghi cho phía phải: tay trước hay tay sau, chỗ cầm, có thò vào túi không, có nằm trước mặt không. */
interface Tam { b: 'truoc' | 'sau'; x: number; y: number; tho?: boolean; mat?: boolean }
/**
 * Lấy đồ từ túi rồi cất lại: tay đưa lên trên miệng túi, thò xuống, mang đồ lên chỗ cầm; lúc cất thì làm ngược lại.
 * Tay không thò thì giữ mép túi. ra: lúc đồ bắt đầu chui ra; vao: lúc bắt đầu cất.
 */
const tuiTay = (v: Khung, t: number, m: Canh, ra: number, vao: number, ds: readonly Tam[]): void => {
  const s = m.phai ? 1 : -1; if (m.tui === false) ra = -9;
  const a = smooth(ra - 0.34, ra - 0.17, t), len = smooth(ra + 0.05, ra + 0.4, t), ve = smooth(vao, vao + 0.28, t), nghi = smooth(vao + 0.44, vao + 0.7, t);
  const trong = m.tui === false ? 0 : Math.max(smooth(ra - 0.17, ra - 0.02, t) * (1 - smooth(ra + 0.02, ra + 0.2, t)), smooth(vao + 0.22, vao + 0.34, t) * (1 - smooth(vao + 0.36, vao + 0.5, t)));
  const ngo = Math.max(a * (1 - len), ve * (1 - nghi));
  // Lấy đà: chùng gối khi thò tay, bật nhẹ lên khi món đồ bung ra rồi lắng dần; lúc cất thì nhún theo tay ấn xuống.
  const u = t - ra - 0.3, w = t - vao - 0.3, lang = (q: number, d: number): number => (q > 0 ? Math.sin(q * 13) * Math.exp(-q * 6) * smooth(0, 0.08, q) * d : 0);
  if (ra > -1) { cong(v, K.hy, 6 * a * (1 - smooth(ra + 0.05, ra + 0.3, t)) - lang(u, 5)); cong(v, K.or, -s * lang(u, 3.5)); }
  cong(v, K.hy, 5 * smooth(vao + 0.1, vao + 0.3, t) * (1 - smooth(vao + 0.34, vao + 0.55, t)) - lang(w, 2.5));
  cong(v, K.ny, 7 * ngo); cong(v, K.or, s * 4 * ngo); cong(v, K.g1, s * 2 * ngo); cong(v, K.dr, -s * 5 * trong);
  v[TUI.mo] = Math.max(v[TUI.mo]!, m.tui === false ? 0 : ngo);
  const L = new Lung(v);
  for (const q of ds) {
    const b = (q.b === 'truoc') === m.phai ? 'L' : 'R', tr = q.b === 'truoc', o = b === 'R' ? K.tayR : K.tayL, p = (x: number, y: number): [number, number] => L.at(x * s, y);
    const tren = q.tho ? p(tr ? 14 : -4, 62) : p(tr ? 42 : -36, 50), duoi = q.tho ? p(tr ? 10 : 0, 31) : tren;
    voi(v, b, ...tren, a * (1 - nghi)); if (q.tho) voi(v, b, ...duoi, trong); voi(v, b, q.x * s, q.y, len * (1 - ve));
    if (q.tho) v[b === 'R' ? TUI.vaoR : TUI.vaoL] = trong > 0.35 ? 1 : 0;
    if (q.mat && len * (1 - ve) > 0.45) v[o + T.zh] = 1;
  }
};
/** Hai việc nối nhau trong một động tác: quãng giao nhau thì trộn hai tư thế, nên tay trôi từ việc này sang việc kia chứ không nhảy. */
const noi = (v: Khung, k: number, truoc: (v: Khung) => void, sau: (v: Khung) => void): void => {
  if (k <= 0) { truoc(v); return; } if (k >= 1) { sau(v); return; }
  const w = v.slice(); truoc(v); sau(w); tron(v, w, k);
};
/** Một tay vỗ nhẹ lên túi hai cái. */
const voTui = (v: Khung, t: number, m: Canh, a: number, b: number): void => {
  const k = giu(t, a, b, 0.18, 0.22), n = Math.abs(Math.sin((t - a - 0.16) * 11)) * k, s = m.phai ? 1 : -1; if (k <= 0) return;
  const [x, y] = new Lung(v).at(s * 14, 38 + 16 * n); voi(v, m.phai ? 'L' : 'R', x, y, k); cong(v, K.or, s * 2 * k); cong(v, K.hy, 2 * (1 - n) * k);
};
/** Một tay nắm vật ở trên cao, cả người buông thõng và đung đưa quanh chỗ nắm. */
const treo = (v: Khung, t: number, m: Canh, goc: number, k: number): void => {
  const s = m.phai ? 1 : -1; thong(v, m, m.treo ?? { than: goc, tay: goc * 0.8, chan: goc * 0.5, duoi: goc * 0.3 }, 0.6 * k); v[K.quay] = goc; v[K.tam] = -210;
  voi(v, m.phai ? 'R' : 'L', -s * 76, -197, k); const o = m.phai ? K.tayR : K.tayL; v[o + T.zh] = k > 0.5 ? 1 : 0; cong(v, K.ny, 3 * k); cuoi(v, 0.5 * k); cong(v, K.or, sin(t / 3) * 2);
};
/** Lúc con dấu chạm giấy, lúc pháo nổ (giây). */
export const DONG_DAU = 1.22, NO_PHAO = 0.98;
/** Lúc đồ văng khỏi túi khi vấp ngã; lúc bàn tay chạm món dưới đất; món nằm cách chân bao xa khi cúi nhặt (px của tranh). */
export const VANG = 0.74, NHAT = 0.2, TAM_NHAT = 98;
const BAN: readonly (readonly [number, number])[] = [[K.chanR, 0], [K.chanL, 0.5]];
export const DONG_TAC: Record<TenDongTac, DongTac> = {
  dung: { ten: 'Đứng', dai: 3.3, lap: true, huong: 8, lam: () => {} },
  di: {
    ten: 'Đi', dai: 0.8, lap: true, huong: 8, lam: (v, _t, m) => {
      const c = co(m), n = Math.abs(c), s = Math.sign(c) || 1, dat = 0.58, L = m.vong * dat;
      // Bàn chân chạm đất lùi đúng bằng quãng thân tiến lên, nên không trượt.
      for (const [o, lech] of BAN) {
        const p = (m.pha + lech) % 1, treo = p > dat, q = (p - dat) / (1 - dat), e = q * q * (3 - 2 * q), di = treo ? L * (e - 0.5) : L * (0.5 - p / dat), nang = treo ? Math.sin(q * Math.PI) : 0;
        cong(v, o + C.fx, di * m.dx); cong(v, o + C.fy, di * m.dy - Math.abs(m.dy) * L * 0.2 - nang * (15 + 5 * n));
        cong(v, o + C.fr, s * n * (treo ? mix(26, -30, smooth(0.05, 0.75, q)) * smooth(0, 0.15, q) + (q > 0.75 ? 30 * smooth(0.75, 1, q) - 0 : 0) : smooth(dat - 0.14, dat, p) * 26));
        v[o + C.fw] = mix(v[o + C.fw]!, v[o + C.fw]! * 0.82, n); v[o + C.z] = o === K.chanL && c > 0.5 ? 0 : o === K.chanR && c < -0.5 ? 0 : v[o + C.z]!;
        // Nhìn ngang: chân xa đặt nhích ra trước và sẫm hơn để đọc được từng bước.
        const xa = o === (c > 0 ? K.chanL : K.chanR), ro = smooth(0.75, 0.98, n); cong(v, o + C.fx, s * ro * (xa ? 13 : -7)); if (xa) v[o === K.chanL ? K.xaL : K.xaR] = ro;
        if (n < 0.5) cong(v, o + C.fh, -nang * 5);
      }
      const w = sin(m.pha + 0.04), nhip = Math.abs(sin(m.pha + 0.03));
      cong(v, K.cao, 5 * nhip); cong(v, K.g0, 4 * c); cong(v, K.g1, 3 * c); cong(v, K.hx, 2.2 * w * (1 - n));
      // Tay đánh ngược chân.
      const R = K.tayR, l = K.tayL;
      cong(v, R + T.a1, w * (40 * c + 7 * (1 - n))); cong(v, R + T.a2, w * 55 * c + (1 - n) * -44 * Math.max(0, -w)); cong(v, l + T.a1, -w * (40 * c) + w * 7 * (1 - n)); cong(v, l + T.a2, -w * 55 * c + (1 - n) * 44 * Math.max(0, w));
      cong(v, K.or, -2.5 * c + 2 * sin(m.pha * 2 + 0.1) * n + (1 - n) * w * 2.2); cong(v, K.oy, 1.5 * sin(m.pha * 2 + 0.2)); cong(v, K.dr, 5 * sin(m.pha * 2 + 0.3) * s * Math.max(0.4, n));
    },
  },
  chay: {
    ten: 'Chạy nhảy', dai: 0.56, lap: true, huong: 8, lam: (v, _t, m) => {
      const c = co(m), n = Math.abs(c), s = Math.sign(c) || 1, voi = 26 + 18 * n, f = clamp((2 * voi) / m.vong, 0.1, 0.36), p = m.pha % 1, manh = clamp(m.vong / 240, 0.35, 1);
      const cham = p < f, q = cham ? p / f : (p - f) / (1 - f), H = 92 * manh;
      const len = cham ? 0 : 4 * q * (1 - q), nen = cham ? Math.sin(q * Math.PI) : 0;
      cong(v, K.cao, H * len); cong(v, K.hy, 17 * nen * manh);
      v[K.sy] = 1 - 0.03 * nen * manh + 0.02 * manh * (cham ? 0 : smooth(0, 0.15, q) * (1 - smooth(0.15, 0.45, q))); v[K.sx] = 1 + 0.025 * nen * manh;
      // Dưới đất: bàn chân đứng yên tại chỗ. Trên không: hai chân gập rồi vươn ra trước để đáp.
      const di = cham ? voi * (1 - 2 * q) : mix(-voi, voi, smooth(0.12, 0.8, q)), gap = cham ? 0 : giu(q, 0.08, 0.98, 0.36, 0.34), sau = cham ? smooth(0.6, 1, q) : 1 - smooth(0.05, 0.42, q), truoc = cham ? 1 - smooth(0, 0.25, q) : smooth(0.6, 1, q);
      for (const [o, b] of BAN) {
        const lech = b ? 7 : 0;
        cong(v, o + C.fx, di * m.dx + (n > 0.5 ? lech * gap * s : (b ? 1 : -1) * gap * 9)); cong(v, o + C.fy, di * m.dy - gap * (17 + 8 * n) + (cham ? 0 : 7 * manh * sau));
        cong(v, o + C.fr, s * n * (38 * sau - 24 * truoc - 34 * gap) - (1 - n) * gap * (b ? -28 : 28) * (Math.sin(m.goc * RAD) > 0 ? 0.3 : 1));
        v[o + C.fw] = v[o + C.fw]! * mix(1, 0.8, n); v[o + C.ng] = gap * 0.8 * (Math.sin(m.goc * RAD) > 0.3 ? 0 : 1); v[o + C.tn] = 1;
        cong(v, o + C.fh, gap * 12); if (n > 0.5) cong(v, o + C.kx, -8 * s * gap);
      }
      const nga = cham ? mix(3, 15, q) : mix(15, 3, smooth(0, 0.9, q));
      cong(v, K.g0, nga * c * manh); cong(v, K.g1, 6 * c); cong(v, K.or, -nga * 0.7 * c * manh - 3 * c);
      // Tay dang ra khi bay, khép lại khi chạm đất.
      const bay = cham ? 0.25 : 0.25 + 0.75 * giu(q, 0, 1, 0.3, 0.35);
      const nguoc = Math.sin(m.goc * RAD) > 0.8, R0 = nguoc ? 12 : 168, L0 = nguoc ? 168 : 12;
      if (n > 0.85) { const g = c > 0; tay(v, 'R', g ? 128 : 162, g ? 96 : 196, bay * 0.9, 34, 34, 12); tay(v, 'L', g ? 18 : 52, g ? -16 : 84, bay * 0.9, 34, 34, 12); }
      else { tay(v, 'R', R0, nguoc ? 24 : 156, bay * 0.9, 36, 32, 12); tay(v, 'L', L0, nguoc ? 156 : 24, bay * 0.9, 36, 32, 12); }
      cong(v, K.dr, s * (cham ? mix(-4, 14, q) : mix(14, -16, smooth(0.1, 0.95, q))) * Math.max(0.5, n)); if (!cham && m.vong > 330) cuoi(v, 0.4 * manh);
    },
  },
  ngoi: { ten: 'Ngồi', dai: 4, lap: true, huong: 2, dat: true, vao: 0.34, lam: (v, t, m) => { dang(v, 'ngoi', m); nhun(v, t - 0.24, 0.13); const g = Math.max(0, sin(t / 4)) ** 6; const o = m.phai ? K.chanL : K.chanR; cong(v, o + C.fr, sin(t * 1.6) * 7 * g); cong(v, K.or, sin(t / 5.2) * 1.5); } },
  cho: {
    ten: 'Chờ', dai: 3.2, lap: true, huong: 2, dat: true, mon: [{ v: 'cat', ra: 0.36 }], lam: (v, t, m) => {
      tuiTay(v, t, m, 0.36, 1e9, [{ b: 'truoc', x: 34, y: -122, tho: true }, { b: 'sau', x: -13, y: -122 }]); const g = smooth(0.4, 0.7, (t / 3.2) % 1) * (1 - smooth(0.85, 1, (t / 3.2) % 1)), goc = Math.sin(m.goc * RAD) < 0.3;
      if (goc) { cong(v, K.ny, 5); cong(v, K.or, 3 * co(m)); }
      // Nhịp chân sốt ruột.
      const o = co(m) >= 0 ? K.chanL : K.chanR, k = Math.max(0, sin(t * 2.4)) * g; cong(v, o + C.fr, (o === K.chanL ? -1 : 1) * 11 * k); cong(v, o + C.fy, -3 * k); cong(v, K.dr, sin(t * 0.6) * 4);
    },
  },
  nam: { ten: 'Nằm', dai: 4, lap: true, huong: 2, dat: true, vao: 0.42, lam: (v, t, m) => { dang(v, 'nam', m); nhun(v, t - 0.32, 0.1); const s = m.phai ? 1 : -1; cong(v, K.dr, Math.max(0, sin(t / 2.6)) ** 3 * 13 * s); cong(v, K.oy, sin(t / 3.4) * 1.6); v[K.mi] = Math.max(v[K.mi]!, 0.1); } },
  ngu: {
    ten: 'Ngủ', dai: 4, lap: true, huong: 2, dat: true, vao: 0.6, hieu: 'z', lam: (v, t, m) => {
      dang(v, 'ngu', m); const h = sin(t / 4 - 0.25); v[K.sy] = 1 + 0.014 * h; cong(v, K.oy, -1.8 * sin(t / 4 - 0.33)); cong(v, K.taiT, sin(t / 4 - 0.4) * 2 - 7); cong(v, K.taiP, sin(t / 4 - 0.45) * 2 + 7); v[K.mi] = 1;
    },
  },
  tinh: {
    ten: 'Tỉnh dậy', dai: 3.1, lap: false, huong: 2, dat: true, vao: 0.3, lam: (v, t, m) => {
      // Hé mắt, ngẩng đầu, đứng lên che miệng ngáp, lắc tai rồi tỉnh hẳn.
      const day = smooth(0.62, 1.05, t); v.set(tron(lay('ngu', m.phai).slice(), v, day));
      cong(v, K.oy, -12 * giu(t, 0.2, 0.85, 0.3)); v[K.mi] = t < 0.62 ? mix(1, 0.55, giu(t, 0.12, 0.62, 0.15)) : 0;
      cheMieng(v, m, giu(t, 0.95, 2.3, 0.28, 0.3));
      const ng = giu(t, 1.05, 2.15, 0.25, 0.2); v[K.mo] = ng; v[K.tron] = ng * 0.55; v[K.mw] = 1; v[K.mi] = Math.max(v[K.mi]!, giu(t, 0.9, 2.3, 0.2)); v[K.vui] = giu(t, 1, 2.3, 0.2);
      const s = m.phai ? 1 : -1; cong(v, K.or, -9 * s * ng); cong(v, K.or, Math.sin((t - 2.35) * 30) * 5 * giu(t, 2.35, 2.85, 0.08, 0.25));
    },
  },
  tayPhai: { ten: 'Tay phải', dai: 1.45, lap: false, huong: 8, vao: 0.12, hieu: 'tia', lam: (v, t, m) => vay(v, t, m, ['R']) },
  tayTrai: { ten: 'Tay trái', dai: 1.45, lap: false, huong: 8, vao: 0.12, hieu: 'tia', lam: (v, t, m) => vay(v, t, m, ['L']) },
  haiTay: { ten: 'Hai tay', dai: 1.5, lap: false, huong: 8, vao: 0.12, hieu: 'tia', lam: (v, t, m) => { vay(v, t, m, ['R', 'L']); const n = clamp((t - 0.2) / 0.38); if (n > 0 && n < 1) cong(v, K.cao, 30 * 4 * n * (1 - n)); nhun(v, t - 0.58, 0.12); cuoi(v, 0, giu(t, 0.22, 1.2, 0.12)); } },
  nga: {
    ten: 'Chóng mặt ngã', dai: 4.1, lap: false, huong: 2, dat: true, vao: 0.16, hieu: 'sao', lam: (v, t, m) => {
      const s = m.phai ? 1 : -1, lao = giu(t, 0, 1.15, 0.3, 0.12), w = t * 1.5;
      // Lảo đảo theo vòng tròn rồi mới ngã.
      cong(v, K.g0, sin(w) * 9 * lao); cong(v, K.g1, sin(w - 0.12) * 12 * lao); cong(v, K.or, sin(w - 0.25) * 12 * lao); cong(v, K.dr, sin(w - 0.4) * 14 * lao);
      const o = sin(w) > 0 ? K.chanR : K.chanL; cong(v, o + C.fy, -Math.abs(sin(w)) * 7 * lao);
      const x = giu(t, 0.1, 3.3, 0.25, 0.3); v[K.xo] = x; v[K.mo] = 0.45 * x; v[K.tron] = x > 0 ? 1 : 0; v[K.mw] = mix(1, 0.8, x);
      const k = smooth(1.12, 1.42, t) * (1 - smooth(3.15, 3.55, t)), bay = clamp((t - 1.12) / 0.32), day = clamp((t - 3.15) / 0.4);
      dang(v, 'nga', m, k); v[K.xo] = x; cong(v, K.cao, 44 * 4 * bay * (1 - bay) + 16 * 4 * day * (1 - day)); nhun(v, t - 1.44, 0.2); nhun(v, t - 3.55, 0.12);
      if (k > 0.5) for (const [c2, l] of BAN) { const r = Math.sin(t * 13 + l * 6) * Math.exp(-(t - 1.4) * 1.6) * 13; cong(v, c2 + C.fr, r); cong(v, c2 + C.fy, r * 0.3); }
      cong(v, K.or, sin(t * 0.9) * 4 * k * s); cong(v, K.or, Math.sin((t - 3.55) * 30) * 5 * giu(t, 3.5, 4, 0.08, 0.3));
    },
  },
  vuot: {
    ten: 'Được vuốt ve', dai: 2.4, lap: true, huong: 8, hieu: 'tim', vao: 0.22, lam: (v, t, m) => {
      const s = co(m) >= -0.1 ? 1 : -1, n = sin(t / 1.2); v[K.mi] = 1; v[K.vui] = 1; cong(v, K.taiT, -15 + n * 3); cong(v, K.taiP, 15 + n * 3);
      cong(v, K.or, s * (6 + 5 * n)); cong(v, K.oy, 4 - 3 * Math.abs(n)); cong(v, K.g1, s * 4 * n); cong(v, K.hy, 3 * (1 - Math.abs(n))); cong(v, K.dr, sin(t / 0.6) * 9 * s);
    },
  },
  dap: {
    ten: 'Đạp nút', dai: 1.35, lap: false, huong: 2, dat: true, vao: 0.1, hieu: 'tia', khi: [CHAM, 0.62], lam: (v, t, m) => {
      // Lấy đà, bật lên co chân, đạp thẳng hai chân (chạm lúc CHAM), lộn ngược ra rồi đáp cười.
      const s = m.phai ? 1 : -1, da = giu(t, 0, 0.16, 0.08, 0.06), duoi = smooth(CHAM - 0.1, CHAM - 0.01, t) * (1 - smooth(CHAM + 0.03, CHAM + 0.12, t)), len = smooth(0.1, 0.19, t) * (1 - smooth(0.8, 0.94, t)), lon = smooth(CHAM + 0.07, CHAM + 0.2, t) * (1 - smooth(0.74, 0.93, t));
      dang(v, 'da', m, da); dang(v, 'co', m, len);  dang(v, 'dap', m, duoi);
      const q = clamp((t - CHAM - 0.1) / 0.46); v[K.om] = lon; v[K.lon] = -360 * (q * q * (3 - 2 * q)); v[K.mi] = Math.max(v[K.mi]!, lon); v[K.vui] = Math.max(v[K.vui]!, lon); cong(v, K.or, -s * 5 * duoi);
      nhun(v, t - 0.92, 0.16); nhinNut(v, m, 1 - smooth(CHAM + 0.05, CHAM + 0.15, t)); const vui = smooth(0.92, 1.02, t); v[K.mo] = 0.5 * vui; if (t > 0.88) { v[K.mi] = Math.min(v[K.mi]!, 1 - vui); }
    },
  },
  goi: {
    ten: 'Gọi', dai: 1.9, lap: false, huong: 8, vao: 0.16, hieu: 'tia', lam: (v, t, m) => {
      const k = giu(t, 0.08, 1.75, 0.2, 0.25), c = co(m), keu = Math.max(giu(t, 0.36, 0.78, 0.09), giu(t, 0.92, 1.5, 0.09)), lung = Math.sin(m.goc * RAD) > 0.3;
      // Hai tay khum bên miệng, thân ngả ra sau lấy hơi rồi chồm tới khi gọi.
      if (Math.abs(c) > 0.85) { const g = c > 0; tay(v, g ? 'R' : 'L', g ? 14 : 166, g ? -70 : -110, k, 36, 36, 13); tay(v, g ? 'L' : 'R', g ? 6 : 174, g ? -58 : -122, k, 36, 36, 12); }
      else { const xa = Math.max(c, 0), gan = Math.max(-c, 0); tay(v, 'L', lung ? 160 : 38 - 12 * xa + 31 * gan, lung ? -80 : -102 + 50 * xa - 10 * gan, k, 32, 36, 13); tay(v, 'R', lung ? 20 : 142 - 31 * xa + 12 * gan, lung ? -100 : -78 + 10 * xa - 50 * gan, k, 32, 36, 13); }
      if (!lung && k > 0.3) { v[K.tayR + T.zh] = c < -0.85 ? 0 : 1; v[K.tayL + T.zh] = c > 0.85 ? 0 : 1; }
      cong(v, K.g0, c * (-7 * giu(t, 0.05, 0.4, 0.15) + 5 * keu)); cong(v, K.or, c * (-5 * keu)); cong(v, K.oy, -3 * keu); v[K.mo] = keu * 0.95; v[K.tron] = 0.65 * keu; v[K.mw] = 1.15;
    },
  },
  lan: {
    ten: 'Lộn nhào', dai: 2.1, lap: false, huong: 8, vao: 0.16, lam: (v, t, m) => {
      if (m.lan !== null) { v[K.om] = smooth(0, 0.2, t); v[K.lon] = m.lan; return; }
      v[K.om] = smooth(0.02, 0.3, t) * (1 - smooth(1.62, 1.95, t)); const q = clamp((t - 0.2) / 1.45); v[K.lon] = 720 * q * q * (3 - 2 * q); nhun(v, t - 1.95, 0.06);
    },
  },
  // Dưới đây là các phản ứng phụ, dùng lại những mảnh trên.
  dapTay: {
    ten: 'Đập nút', dai: 1.0, lap: false, huong: 2, dat: true, vao: 0.1, hieu: 'tia', khi: [CHAM, 0.66], lam: (v, t, m) => {
      const s = m.phai ? 1 : -1, b = m.phai ? 'L' : 'R', o = m.phai ? K.tayL : K.tayR, len = giu(t, 0, CHAM + 0.02, 0.17, 0.09), xuong = smooth(CHAM - 0.08, CHAM, t) * (1 - smooth(0.58, 0.8, t));
      // Vung tay lên cao ra sau, xoay người rồi đập xuống mép nút, tay nảy lại một chút.
      const g = (a: number): number => (m.phai ? a : 180 - a), nay = Math.sin(clamp((t - CHAM) / 0.22) * Math.PI) * 16;
      tay(v, b, g(-38), g(-62), len, 36, 36, 14); tay(v, m.phai ? 'R' : 'L', g(205), g(222), 0.8 * len, 34, 30, 13); tay(v, b, g(10 - nay * 0.4), g(30 - nay), xuong, 36, 36, 14); v[o + T.z] = 1; v[o + T.zh] = 0;
      cong(v, K.g0, s * (-6 * len + 9 * xuong)); cong(v, K.g1, s * (-9 * len + 12 * xuong)); cong(v, K.hy, 9 * xuong + 5 * giu(t, 0, 0.14, 0.07)); cong(v, K.or, s * (4 * len - 6 * xuong)); cong(v, K.dr, -s * 10 * xuong);
      nhinNut(v, m, 1 - smooth(0.6, 0.8, t)); cuoi(v, 0.45 * smooth(CHAM, CHAM + 0.12, t) * (1 - smooth(0.85, 1, t)));
    },
  },
  giam: {
    ten: 'Nhảy giậm', dai: 1.35, lap: false, huong: 2, dat: true, vao: 0.1, hieu: 'tia', khi: [CHAM, 0.62], lam: (v, t, m) => {
      // Nhảy lên cao, giậm hai chân xuống mép trên của nút, đứng một nhịp rồi nhảy xuống.
      dang(v, 'da', m, giu(t, 0, 0.16, 0.08, 0.06)); const b1 = giu(t, 0.1, CHAM, 0.09, 0.07), b2 = giu(t, 0.62, 0.95, 0.09, 0.08); dang(v, 'co', m, Math.max(b1, b2));
      const g = Math.max(giu(t, 0.1, CHAM + 0.24, 0.13, 0.22), giu(t, 0.6, 1.16, 0.13, 0.22)), p = m.phai; tay(v, 'R', p ? 196 : 188, p ? 202 : 196, g, 32, 30, 13); tay(v, 'L', p ? -8 : -16, p ? -16 : -22, g, 32, 30, 13); v[K.tayR + T.z] = v[K.tayL + T.z] = 1;
      nhun(v, t - CHAM, 0.2); dang(v, 'da', m, giu(t, 0.52, 0.68, 0.07, 0.06)); nhun(v, t - 0.95, 0.14); cong(v, K.ny, 7 * giu(t, 0.05, 0.6, 0.1)); cuoi(v, 0.5 * giu(t, CHAM, 1.3, 0.1, 0.2));
    },
  },
  rinh: {
    ten: 'Rình nút', dai: 0.9, lap: true, huong: 2, dat: true, vao: 0.18, lam: (v, t, m) => {
      // Nhấp nhổm lấy đà cạnh nút: chùng gối, lắc hông, đuôi ngoáy.
      const n = 0.5 - 0.5 * Math.cos((t / 0.45) * TAU), s = m.phai ? 1 : -1, l = sin(t / 0.9); dang(v, 'da', m, 0.55 + 0.45 * n); cong(v, K.hx, 3 * l); cong(v, K.g0, -2.4 * l); cong(v, K.or, s * 2 * n); cong(v, K.dr, sin(t / 0.45 + 0.2) * 7);
      for (const [o, b] of BAN) { const k = Math.max(0, b ? l : -l); cong(v, o + C.fy, -4 * k); cong(v, o + C.fr, -s * 7 * k); } nhinNut(v, m, 1);
    },
  },
  gai: {
    ten: 'Nhìn quanh, gãi tai', dai: 3.9, lap: false, huong: 8, vao: 0.25, lam: (v, t, m) => {
      const c = co(m), a = giu(t, 0.1, 0.95, 0.3, 0.3), b = giu(t, 0.85, 1.8, 0.35, 0.3), k = giu(t, 1.7, 3.6, 0.32, 0.35), lung = Math.sin(m.goc * RAD) > 0.3, p = c <= 0.1, s = p ? 1 : -1;
      v[K.ngoanh] = 42 * (b - a); cong(v, K.nx, 6 * (b - a)); cong(v, K.oy, -1.5 * (a + b));
      // Nghiêng đầu xuống phía tay, gãi nhanh vài nhịp, tai giật theo.
      const g = Math.sin(t * 27) * smooth(2, 2.15, t) * (1 - smooth(3.05, 3.2, t)), ben = p ? 'L' : 'R', o = p ? K.tayL : K.tayR;
      cong(v, K.or, s * (10 * k + g * 1.2)); cong(v, K.g1, s * 3 * k); cong(v, K.oy, 6 * k); cong(v, p ? K.taiP : K.taiT, s * (13 * k + g * 4));
      tay(v, ben, p ? -8 : 188, (p ? -44 : 224) + g * 9, k, 36, 36, 13); if (!lung) { v[o + T.z] = 1; v[o + T.zh] = k > 0.5 ? 1 : 0; } v[K.mi] = Math.max(v[K.mi]!, 0.75 * giu(t, 1.95, 3.25, 0.18, 0.25)); v[K.vui] = 0.6 * k;
    },
  },
  ngap: {
    ten: 'Ngáp', dai: 2.7, lap: false, huong: 8, vao: 0.25, lam: (v, t, m) => {
      const c = co(m), n = giu(t, 0.35, 1.75, 0.45, 0.3), hit = giu(t, 0.05, 1.2, 0.5, 0.5); cong(v, K.or, -7 * c * n); cong(v, K.oy, -3 * hit); cong(v, K.hy, -1.5 * hit); v[K.mo] = 0.95 * n; v[K.tron] = 0.6 * n; v[K.mi] = giu(t, 0.3, 1.95, 0.35, 0.3); cheMieng(v, m, giu(t, 0.3, 1.9, 0.35, 0.3));
      cong(v, K.taiT, -9 * n); cong(v, K.taiP, 9 * n); const l = giu(t, 1.95, 2.5, 0.1, 0.25); cong(v, K.or, Math.sin((t - 1.95) * 26) * 4.5 * l);
    },
  },
  // Dưới đây là các phản ứng phụ, dùng lại những mảnh trên.
  nhac: {
    ten: 'Bị xách gáy', dai: 2.4, lap: true, huong: 8, vao: 0.16, lam: (v, t, m) => {
      const h = m.treo ?? { than: 15 * sin(t / 1.2), tay: 15 * sin(t / 1.2 - 0.1), chan: 15 * sin(t / 1.2 - 0.14), duoi: 15 * sin(t / 1.2 - 0.2) };
      thong(v, m, h, 1); v[K.quay] = h.than; v[K.tam] = GAY; v[K.gay] = 1;
      // Ngơ ngác trước, dỗi sau.
      const doi = smooth(0.7, 1.05, t); v[K.mo] = 0.22 * (1 - doi); v[K.tron] = 1; v[K.mw] = 0.7; v[K.buon] = 0.75 * doi; v[K.mi] = 0.22 * doi; cong(v, K.ny, 2 * doi);
    },
  },
  roi: { ten: 'Rơi xuống', dai: 0.5, lap: true, huong: 8, vao: 0.12, lam: (v, _t, m) => { const h = m.treo ?? { than: 0, tay: 0, chan: 0, duoi: 0 }; thong(v, m, h, 0.35); v[K.quay] = h.than; v[K.tam] = GAY; for (const b of ['R', 'L'] as const) gio(v, b, m, 0.6); v[K.mo] = 0.3; v[K.tron] = 1; v[K.mw] = 0.8; } },
  tha: {
    ten: 'Đáp đất, phủi người', dai: 2.5, lap: false, huong: 8, vao: 0.09, hieu: 'gio', khi: [0.02, 0.26], lam: (v, t, m) => {
      nhun(v, t, 0.24); cong(v, K.hy, 15 * Math.exp(-t * 9)); const k = giu(t, 0.5, 1.95, 0.22, 0.28), c = co(m), n = Math.sin((t - 0.5) * 15);
      // Hai tay thay nhau phủi bụi trên bụng, mặt còn dỗi nhẹ.
      for (const [b, d] of [['R', 1], ['L', -1]] as const) { const w = Math.max(0, d * n), g = b === 'R' ? 74 - 10 * c : 106 - 10 * c; tay(v, b, g - d * 12 * w, (b === 'R' ? 48 : 132) + d * 30 * w, k, 31, 25, 12.5); if (Math.sin(m.goc * RAD) < 0.3 && k > 0.02) v[(b === 'R' ? K.tayR : K.tayL) + T.z] = 1; }
      cong(v, K.or, 3 * n * k + 3 * c * k); cong(v, K.ny, 5 * k); v[K.buon] = 0.6 * giu(t, 0.15, 2.4, 0.2, 0.35); v[K.mi] = Math.max(v[K.mi]!, 0.25 * giu(t, 0.15, 2.4, 0.2, 0.35)); cong(v, K.g0, 2 * n * k);
    },
  },
  go: { ten: 'Xem gõ phím', dai: 1, lap: true, huong: 2, dat: true, mon: [{ v: 'but', ra: 0.36 }], tinh: 0.9, lam: (v, t, m) => { const s = m.phai ? 1 : -1; tuiTay(v, t, m, 0.36, 1e9, [{ b: 'sau', x: 30 + sin(t * 3) * 5, y: -134 + sin(t * 6) * 3, tho: true }, { b: 'truoc', x: 50, y: -112 }]); cong(v, K.ny, 6); cong(v, K.or, s * 3 + sin(t / 2) * 1.5); cong(v, K.oy, 2 + sin(t * 3) * 0.7); } },
  doc: { ten: 'Đo thước khi bôi đen chữ', dai: 2.4, lap: true, huong: 2, dat: true, mon: [{ v: 'thuoc', ra: 0.2 }], vao: 0.16, lam: (v, t, m) => {
    const k = smooth(0.2, 0.6, t), s = m.phai ? 1 : -1, c = m.thuoc ?? 0;
    // Kéo càng xa người càng ngả ra sau, tay chỉ quay ở khớp.
    cong(v, K.g0, -s * 4 * c * k); cong(v, K.or, -s * 3 * c * k); cong(v, K.ny, 4); cuoi(v, 0.25 * k);
    tuiTay(v, t, m, 0.2, 1e9, [{ b: 'truoc', x: 58, y: -126, tho: true }, { b: 'sau', x: 6, y: -122 }]);
  } },
  cuonThuoc: { ten: 'Tách, cuộn thước về', dai: 1.15, lap: false, huong: 2, dat: true, mon: [{ v: 'thuoc', ra: -9, vao: 0.42 }], vao: 0.1, lam: (v, t, m) => {
    const n = Math.sin(t * 26) * Math.exp(-t * 9), s = m.phai ? 1 : -1; cong(v, K.or, s * n * 5); cong(v, K.oy, -n * 3); cuoi(v, 0.7 * (1 - smooth(0.8, 1.05, t)), 0.65 * (1 - smooth(0.3, 0.5, t)));
    tuiTay(v, t, m, -9, 0.42, [{ b: 'truoc', x: 58, y: -126 - 6 * n, tho: true }, { b: 'sau', x: 6, y: -122 - 6 * n }]);
  } },
  chep: { ten: 'Sao chép', dai: 1.5, lap: true, huong: 8, mon: [{ v: 'giay', ra: 0 }], lam: (v, t, m) => { cam(v, m, 1, 8 + 8 * Math.max(0, sin(t / 1.5))); cuoi(v, 0.45); cong(v, K.or, sin(t / 1.5) * 3); } },
  vui: { ten: 'Vui mừng', dai: 1.9, lap: false, huong: 8, vao: 0.12, hieu: 'tia', lam: (v, t, m) => { for (const [a, h] of [[0.14, 58], [0.72, 44]] as const) { const q = clamp((t - a) / 0.46); cong(v, K.cao, h * 4 * q * (1 - q)); nhun(v, t - a - 0.46, 0.15); if (q > 0 && q < 1) for (const [o, b] of BAN) { const g = Math.sin(q * Math.PI); cong(v, o + C.fr, (b ? -20 : 20) * g); cong(v, o + C.fy, 5 * g); } } cong(v, K.hy, 11 * giu(t, 0, 0.18, 0.08)); const k = giu(t, 0.12, 1.75, 0.18, 0.28); gio(v, 'R', m, k, Math.sin(t * 16) * 12); gio(v, 'L', m, k, -Math.sin(t * 16) * 12); cuoi(v, 0.9 * k, k); } },
  buon: { ten: 'Lắc đầu tiếc', dai: 2.3, lap: false, huong: 8, vao: 0.2, hieu: 'mo-hoi', lam: (v, t, m) => { const k = giu(t, 0.05, 2.2, 0.28, 0.32), l = giu(t, 0.3, 1.8, 0.2, 0.3), s = co(m) < -0.1 ? -1 : 1; v[K.buon] = k; cong(v, K.taiT, -42 * k + Math.sin(t * 7 - 0.9) * 3 * l); cong(v, K.taiP, 42 * k + Math.sin(t * 7 - 0.9) * 3 * l); cong(v, K.nx, Math.sin(t * 7) * 6 * l); cong(v, K.or, Math.sin(t * 7 - 0.4) * 3.5 * l + 3 * k * co(m)); cong(v, K.ny, 9 * k); cong(v, K.oy, 6 * k); cong(v, K.hy, 7 * k); v[K.mi] = Math.max(v[K.mi]!, 0.1 * k); cong(v, K.dr, -12 * k * s); } },
  ngac: { ten: 'Giật mình', dai: 0.9, lap: false, huong: 8, vao: 0.06, hieu: 'tia', lam: (v, t, m) => { const q = clamp(t / 0.3), k = giu(t, 0.02, 0.85, 0.08, 0.3); cong(v, K.cao, 26 * 4 * q * (1 - q)); nhun(v, t - 0.3, 0.12); cong(v, K.taiT, -5 * k); cong(v, K.taiP, 5 * k); gio(v, 'R', m, 0.35 * k); gio(v, 'L', m, 0.35 * k); v[K.mo] = 0.4 * k; v[K.tron] = 1; v[K.mw] = 0.85; } },
  // Túi thần kỳ. Chỗ cầm ghi theo px của tranh, cho phía phải.
  chup: { ten: 'Chụp để sao chép', dai: 2.35, lap: false, huong: 2, dat: true, mon: [{ v: 'mayAnh', ra: 0.36, vao: 1.6 }], hieu: 'chop', khi: [1.08, 1.24], tinh: 1, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, n = giu(t, 1.02, 1.2, 0.05, 0.12); tuiTay(v, t, m, 0.36, 1.6, [{ b: 'truoc', x: 64, y: -208 + 5 * n, tho: true, mat: true }, { b: 'sau', x: -40, y: -208 + 5 * n, mat: true }]);
    cong(v, K.or, s * 3 * giu(t, 0.6, 1.6, 0.2)); cong(v, K.hy, 3 * n); cuoi(v, 0.5 * giu(t, 1.2, 2.2, 0.15, 0.2));
  } },
  taiLen: { ten: 'Mở túi nhận tệp', dai: 2.6, lap: false, huong: 2, dat: true, hieu: 'tep', khi: [0.3, 1.85], tinh: 0.95, lam: (v, t, m) => {
    const k = giu(t, 0, 2, 0.3, 0.3), s = m.phai ? 1 : -1, L = new Lung(v); let nay = 0; for (const u of [0.95, 1.35, 1.75]) nay += Math.sin(clamp((t - u) / 0.24) * Math.PI);
    v[TUI.mo] = v[TUI.keo] = k; for (const b of ['R', 'L'] as const) { const [x, y] = L.at((b === 'R') === m.phai ? -s * 45 : s * 52, 49 + 3 * nay); voi(v, b, x, y, k); }
    cong(v, K.hy, 5 * nay); cong(v, K.ny, 5 * k); cong(v, K.or, s * 3 * k); cuoi(v, 0.65 * k); voTui(v, t, m, 2.0, 2.6);
  } },
  taiXuong: { ten: 'Lấy hộp hàng tải về', dai: 2.6, lap: false, huong: 2, dat: true, mon: [{ v: 'hop', ra: 0.4, vao: 1.85 }], tinh: 1.2, lam: (v, t, m) => {
    const n = Math.sin((t - 0.8) * 13) * Math.exp(-(t - 0.8) * 5) * (t > 0.8 ? 1 : 0); tuiTay(v, t, m, 0.4, 1.85, [{ b: 'truoc', x: 69, y: -112 + 7 * n, tho: true }, { b: 'sau', x: -47, y: -112 + 7 * n, tho: true }]); cong(v, K.hy, 6 * Math.max(0, n)); cuoi(v, 0.6 * giu(t, 0.8, 2, 0.15)); cong(v, K.ny, 3 * giu(t, 0.7, 1.9, 0.2));
  } },
  dongDau: { ten: 'Đóng dấu đã lưu, vỗ túi', dai: 3.3, lap: false, huong: 2, dat: true, mon: [{ v: 'to', ra: 0.3, vao: 1.8 }, { v: 'conDau', ra: 0.5, vao: 1.62 }], tinh: 1.45, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, d = smooth(DONG_DAU - 0.13, DONG_DAU, t) * (1 - smooth(DONG_DAU + 0.1, DONG_DAU + 0.3, t)), len = giu(t, 0.9, DONG_DAU, 0.12, 0.06);
    tuiTay(v, t, m, 0.3, 1.8, [{ b: 'truoc', x: 62, y: -112, tho: true }]); tuiTay(v, t, m, 0.5, 1.62, [{ b: 'sau', x: mix(-46, 36, d), y: mix(-138 - 12 * len, -138, d) - 26 * Math.sin(d * Math.PI), tho: true }]);
    cong(v, K.hy, 5 * d); cong(v, K.or, s * 3 * d); cong(v, K.ny, 4 * giu(t, 0.7, 1.6, 0.15)); voTui(v, t, m, 2.4, 3.25); cuoi(v, 0.7 * giu(t, DONG_DAU, 3.2, 0.15, 0.25));
  } },
  quet: { ten: 'Quét chổi khi xoá', dai: 2.8, lap: false, huong: 2, dat: true, mon: [{ v: 'choi', ra: 0.36, vao: 2.05 }], hieu: 'bui', khi: [0.95, 2], tinh: 1.2, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, w = Math.sin((t - 0.75) * 11) * giu(t, 0.75, 2.05, 0.15); tuiTay(v, t, m, 0.36, 2.05, [{ b: 'truoc', x: 56 + 9 * w, y: -112, tho: true }, { b: 'sau', x: 30 - 4 * w, y: -140 }]);
    cong(v, K.g0, s * 3 * w); cong(v, K.or, s * (2 - 2 * w)); cong(v, K.ny, 6 * giu(t, 0.6, 2, 0.2)); cong(v, K.hx, s * 2.5 * w); v[K.mi] = Math.max(v[K.mi]!, 0.15);
  } },
  timKiem: { ten: 'Ống nhòm khi tìm', dai: 3.2, lap: true, huong: 2, dat: true, mon: [{ v: 'ongNhom', ra: 0.36 }], tinh: 1, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, k = smooth(0.7, 1, t), n = sin((t - 0.7) / 3.2) * k; tuiTay(v, t, m, 0.36, 1e9, [{ b: 'truoc', x: 70 + 5 * n, y: -203, tho: true, mat: true }, { b: 'sau', x: -55 + 5 * n, y: -207, mat: true }]); cong(v, K.g1, s * 5 * n); cong(v, K.or, s * 3 * n); cong(v, K.hx, s * 2 * n); cong(v, K.oy, 9 * smooth(0.5, 0.8, t));
  } },
  mua: { ten: 'Che ô dưới mưa, dán băng', dai: 4.7, lap: false, huong: 2, dat: true, vao: 0.2, mon: [{ v: 'du', ra: 0.4, vao: 2.05, bung: [0.72, 1.86] }, { v: 'bang', ra: 2.8, vao: 3.95 }], hieu: 'mua', khi: [0, 1.95], tinh: 1.3, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, k = giu(t, 0, 3.1, 0.25, 0.4), run = Math.sin(t * 30) * giu(t, 0.1, 0.8, 0.1);
    v[K.buon] = k; cong(v, K.taiT, -40 * giu(t, 0, 2.1, 0.25, 0.4)); cong(v, K.taiP, 40 * giu(t, 0, 2.1, 0.25, 0.4)); cong(v, K.hy, 5 * k); cong(v, K.or, run); cong(v, K.dr, -s * 9 * k);
    noi(v, smooth(2.3, 2.6, t), (q) => tuiTay(q, t, m, 0.4, 2.05, [{ b: 'sau', x: -76, y: -197, tho: true, mat: true }]), (q) => {
      const dan = smooth(3.22, 3.4, t) * (1 - smooth(3.4, 3.62, t)); tuiTay(q, t, m, 2.8, 3.95, [{ b: 'sau', x: -54, y: -208, tho: true, mat: true }]); cong(q, K.or, -s * 2 * dan); q[K.mi] = Math.max(q[K.mi]!, 0.8 * dan); cuoi(q, 0.35 * giu(t, 3.5, 4.5, 0.2));
    });
  } },
  phao: { ten: 'Bắn pháo giấy', dai: 2.75, lap: false, huong: 2, dat: true, mon: [{ v: 'phaoGiay', ra: 0.36, vao: 2 }], hieu: 'phao', khi: [NO_PHAO, 2.15], tinh: 1.35, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, no = smooth(NO_PHAO - 0.03, NO_PHAO + 0.05, t) * Math.exp(-Math.max(0, t - NO_PHAO) * 8), q = clamp((t - NO_PHAO - 0.05) / 0.42), k = giu(t, NO_PHAO, 2, 0.12, 0.25);
    tuiTay(v, t, m, 0.36, 2, [{ b: 'sau', x: 40 - 12 * no, y: -146 + 6 * no, tho: true }]); cong(v, K.hy, 5 * giu(t, 0.72, NO_PHAO, 0.12, 0.05)); cong(v, K.cao, 26 * 4 * q * (1 - q)); nhun(v, t - NO_PHAO - 0.47, 0.13); gio(v, m.phai ? 'L' : 'R', m, k, Math.sin(t * 15) * 10); cong(v, K.or, -s * 4 * no); cuoi(v, 0.9 * k, k * (1 - smooth(1.7, 1.95, t)));
  } },
  bongDen: { ten: 'Bóng đèn gợi ý', dai: 3, lap: true, huong: 2, dat: true, mon: [{ v: 'bongDen', ra: 0.36 }], tinh: 1, lam: (v, t, m) => { const k = smooth(0.6, 0.9, t); tuiTay(v, t, m, 0.36, 1e9, [{ b: 'sau', x: 42, y: -136 + 2 * sin(t / 1.5), tho: true }]); cong(v, K.nx, (m.phai ? 4 : -4) * k); cong(v, K.ny, -5 * k); cuoi(v, 0.45 * k); } },
  banDo: { ten: 'Mở bản đồ chỉ đường', dai: 3.4, lap: false, huong: 2, dat: true, mon: [{ v: 'banDo', ra: 0.4, vao: 2.65 }], tinh: 1.4, lam: (v, t, m) => { const k = giu(t, 0.8, 2.6, 0.2); tuiTay(v, t, m, 0.4, 2.65, [{ b: 'truoc', x: 70, y: -115, tho: true }, { b: 'sau', x: -48, y: -115 }]); cong(v, K.ny, 7 * k); cong(v, K.nx, sin(t / 1.4) * 5 * k); cong(v, K.or, sin(t / 1.4) * 2 * k); } },
  nuoc: { ten: 'Uống cốc nước', dai: 3.2, lap: true, huong: 2, dat: true, mon: [{ v: 'coc', ra: 0.36 }], tinh: 1, lam: (v, t, m) => { const u = t < 0.9 ? 0 : giu((t - 0.9) % 3.2, 0.5, 1.7, 0.3, 0.3); tuiTay(v, t, m, 0.36, 1e9, [{ b: 'sau', x: mix(26, 10, u), y: mix(-142, -180, u), tho: true }]); cong(v, K.or, (m.phai ? -5 : 5) * u); v[K.mi] = Math.max(v[K.mi]!, u); v[K.vui] = Math.max(v[K.vui]!, u); cuoi(v, 0.4 * smooth(0.6, 0.9, t) * (1 - u)); } },
  cuonGiay: { ten: 'Đưa cuộn giấy', dai: 2.4, lap: true, huong: 2, dat: true, mon: [{ v: 'cuonGiay', ra: 0.36 }], tinh: 1, lam: (v, t, m) => {
    const k = smooth(0.7, 1, t), n = sin(t * 1.8) * k; tuiTay(v, t, m, 0.36, 1e9, [{ b: 'sau', x: 38, y: -138 - 4 * n, tho: true }]);
    // Nhấp nhổm đổi chân như đang nhịn.
    cong(v, K.hx, 2.5 * n); cong(v, K.g0, -2 * n); for (const [o, b] of BAN) cong(v, o + C.fy, -5 * Math.max(0, b ? n : -n)); cuoi(v, 0.4 * k);
  } },
  the: { ten: 'Thẻ câu hỏi', dai: 3, lap: true, huong: 2, dat: true, mon: [{ v: 'the', ra: 0.4 }], tinh: 1, lam: (v, t, m) => { const k = smooth(0.8, 1.1, t); tuiTay(v, t, m, 0.4, 1e9, [{ b: 'truoc', x: 58, y: -112 - 3 * sin(t / 1.5), tho: true }, { b: 'sau', x: -35, y: -108 - 3 * sin(t / 1.5) }]); cong(v, K.or, (m.phai ? 5 : -5) * k + sin(t / 3) * 2 * k); cuoi(v, 0.45 * k); } },
  khuya: { ten: 'Mũ ngủ và đèn lồng', dai: 6.4, lap: false, huong: 2, dat: true, mon: [{ v: 'mu', ra: 0.36, vao: 5.45 }, { v: 'denLong', ra: 1.2, vao: 5.1 }], tinh: 2.6, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, doi = giu(t, 0.6, 1.1, 0.15), k = giu(t, 1.4, 5.1, 0.4);
    // Tay sau rút mũ, đội lên đầu, rồi hạ theo đường cong phía trước ngực về bụng; gần sáng mới cất mũ lại.
    const ha = smooth(0.94, 1.42, t);
    tuiTay(v, t, m, 0.36, 5.45, [{ b: 'sau', x: mix(-50, -16, ha) + 42 * Math.sin(ha * Math.PI), y: mix(-214, -120, ha), tho: true, mat: ha < 0.3 }]);
    tuiTay(v, t, m, 1.2, 5.1, [{ b: 'truoc', x: 64, y: -140 + 2 * sin(t / 2), tho: true }]);
    cong(v, K.taiT, -14 * giu(t, 0.5, 5.6, 0.3)); cong(v, K.taiP, 14 * giu(t, 0.5, 5.6, 0.3)); cong(v, K.oy, 3 * doi); v[K.mi] = Math.max(v[K.mi]!, 0.42 * k); const n = giu(t, 2.6, 4, 0.4, 0.35); v[K.mo] = Math.max(v[K.mo]!, 0.85 * n); v[K.tron] = 0.6 * n; v[K.mi] = Math.max(v[K.mi]!, n); cong(v, K.or, -s * 6 * n);
  } },
  van: { ten: 'Trượt ván tới con trỏ', dai: 1.6, lap: true, huong: 2, dat: true, vao: 0.22, mon: [{ v: 'van', ra: 0 }], tinh: 1, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, k = smooth(0.05, 0.4, t), n = sin(t / 0.8), nhay = clamp(t / 0.42); dang(v, 'da', m, 0.75 * k); cong(v, K.cao, 46 * k + 34 * 4 * nhay * (1 - nhay)); cong(v, K.g0, s * (7 + 2 * n) * k); cong(v, K.hy, 3 * n * k);
    const p = m.phai; tay(v, 'R', p ? 198 : 186, p ? 206 + 6 * n : 190 + 6 * n, k, 35, 35, 13); tay(v, 'L', p ? -6 : -18, p ? -10 - 6 * n : -26 - 6 * n, k, 35, 35, 13); v[K.tayR + T.z] = v[K.tayL + T.z] = 1; cong(v, K.taiT, -s * 13 * k); cong(v, K.taiP, -s * 13 * k); cong(v, K.dr, -s * 10 * k + 4 * n); cuoi(v, 0.6 * k);
  } },
  bong: { ten: 'Bám bóng bay tới con trỏ', dai: 2.2, lap: true, huong: 2, dat: true, vao: 0.24, mon: [{ v: 'bongBay', ra: 0.05 }], tinh: 1, lam: (v, t, m) => treo(v, t, m, sin(t / 2.2) * 5, smooth(0.05, 0.45, t)) },
  lucTui: { ten: 'Lục túi, lôi nhầm giày cũ', dai: 4.1, lap: false, huong: 2, dat: true, vao: 0.25, mon: [{ v: 'giayCu', ra: 1.35, vao: 2.95 }], tinh: 2.1, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, luc = giu(t, 0.35, 1.35, 0.15), n = Math.sin(t * 19) * luc, ngo = giu(t, 1.75, 2.9, 0.12, 0.2);
    noi(v, smooth(1.12, 1.4, t), (q) => {
      const vao = smooth(0.05, 0.38, t), L = new Lung(q); q[TUI.mo] = vao;
      for (const b of ['R', 'L'] as const) { const tr = (b === 'L') === m.phai, [x, y] = L.at(s * (tr ? 13 : -5), 62 - 29 * smooth(0.2, 0.45, t) + (tr ? 5 : -5) * n); voi(q, b, x, y, vao); q[b === 'R' ? TUI.vaoR : TUI.vaoL] = t > 0.36 ? 1 : 0; }
    }, (q) => { tuiTay(q, t, m, 1.35, 2.95, [{ b: 'sau', x: 34, y: -142, tho: true }]); });
    cong(v, K.ny, 7 * luc); cong(v, K.or, s * 4 * luc + 0.05 * n); cong(v, K.g0, 0.12 * n * 9); cong(v, K.hx, 1.6 * n); cong(v, K.dr, 6 * n);
    // Nhìn chiếc giày, giật mình, quay mặt đi rồi nhét vội.
    v[K.mo] = Math.max(v[K.mo]!, 0.4 * ngo); v[K.tron] = Math.max(v[K.tron]!, ngo); v[K.mw] = mix(1, 0.8, ngo); cong(v, K.or, -s * 8 * ngo); cong(v, K.nx, s * 4 * ngo); cong(v, K.taiT, -9 * ngo); cong(v, K.taiP, 9 * ngo); cuoi(v, 0.5 * giu(t, 3.4, 4, 0.12, 0.15));
  } },
  roiDu: { ten: 'Cầm dù rơi chậm', dai: 3, lap: true, huong: 2, dat: true, vao: 0.16, mon: [{ v: 'du', ra: 0.06, bung: [0.34, 1e9] }], tinh: 1, lam: (v, t, m) => treo(v, t, m, m.treo ? m.treo.than : 8 * sin(t / 2.7), smooth(0.04, 0.38, t)) },
  tiepDu: { ten: 'Đáp đất, cụp dù', dai: 1.35, lap: false, huong: 2, dat: true, vao: 0.14, mon: [{ v: 'du', ra: -9, vao: 0.52, bung: [-9, 0.24] }], tinh: 0.1, lam: (v, t, m) => { nhun(v, t, 0.15); cong(v, K.hy, 9 * Math.exp(-t * 9)); tuiTay(v, t, m, -9, 0.52, [{ b: 'sau', x: -76, y: -197, tho: true, mat: true }]); cuoi(v, 0.55 * giu(t, 0.1, 1.25, 0.15, 0.2)); } },
  // Khi bị bấm vào người.
  giatMinh: { ten: 'Giật mình khi bị bấm', dai: 1.15, lap: false, huong: 8, vao: 0.07, hieu: 'tia', khi: [0.08, 0.5], lam: (v, t, m) => {
    const q = clamp((t - 0.06) / 0.36), k = giu(t, 0.04, 0.6, 0.08, 0.2), nhin = giu(t, 0.5, 1.1, 0.12, 0.12), c = co(m);
    cong(v, K.hy, 10 * giu(t, 0, 0.1, 0.05)); cong(v, K.cao, 54 * 4 * q * (1 - q)); nhun(v, t - 0.42, 0.16); gio(v, 'R', m, 0.7 * k, Math.sin(t * 40) * 8); gio(v, 'L', m, 0.7 * k, -Math.sin(t * 40) * 8);
    if (q > 0 && q < 1) for (const [o, b] of BAN) cong(v, o + C.fr, (b ? -16 : 16) * Math.sin(q * Math.PI)); cong(v, K.taiT, 8 * k); cong(v, K.taiP, -8 * k);
    // Đáp xuống rồi mới ngước nhìn con trỏ, nghiêng đầu thắc mắc.
    v[K.mo] = 0.45 * k; v[K.tron] = 1; v[K.mw] = 0.85; cong(v, K.or, (c < -0.1 ? -1 : 1) * 8 * nhin); cong(v, K.ny, -5 * nhin); cuoi(v, 0.4 * nhin);
  } },
  dapTro: { ten: 'Đập tay với con trỏ', dai: 1.15, lap: false, huong: 2, dat: true, vao: 0.09, hieu: 'bop', khi: [0.3, 0.52], lam: (v, t, m) => {
    // Rụt tay lấy đà, vung lên chạm con trỏ, tay bật lại rồi cười.
    // Con trỏ ở bên nào của mặt thì giơ tay bên ấy, bàn tay ở cạnh đầu chứ không che mắt.
    const s = m.phai ? 1 : -1, X = m.tro ? m.tro.x * s : -70, Y = m.tro ? m.tro.y : -206, n = X > 14 ? 1 : -1, trai = (n > 0) === m.phai, b = trai ? 'L' : 'R', o = trai ? K.tayL : K.tayR, da = giu(t, 0, 0.26, 0.12, 0.1), k = smooth(0.18, 0.3, t) * (1 - smooth(0.66, 0.95, t)), nay = Math.sin(clamp((t - 0.3) / 0.22) * Math.PI);
    const dx = Math.max(n > 0 ? 58 : 54, Math.abs(X) - 17), dy = clamp(Y + 161, -46, -8), l = Math.hypot(dx, dy), tam = 68 - 12 * nay;
    voi(v, b, s * n * 40, -138, da); voi(v, b, s * n * (17 + (dx / l) * tam), -161 + (dy / l) * tam, k); v[o + T.zh] = k > 0.4 ? 1 : 0;
    cong(v, K.hy, 8 * da - 3 * k); cong(v, K.g0, s * n * (4 * k - 3 * da)); cong(v, K.or, s * n * 5 * k); const h = clamp((t - 0.22) / 0.32); cong(v, K.cao, 18 * 4 * h * (1 - h)); nhun(v, t - 0.54, 0.1); cuoi(v, 0.85 * giu(t, 0.24, 1.1, 0.1, 0.2), giu(t, 0.3, 0.95, 0.08, 0.15));
  } },
  tuotTay: { ten: 'Tuột tay rơi đồ', dai: 0.8, lap: false, huong: 2, dat: true, vao: 0.07, hieu: 'mo-hoi', khi: [0.1, 0.7], lam: (v, t, m) => {
    // Hai tay chới với chụp hụt, mắt nhìn theo món đồ rơi.
    const s = m.phai ? 1 : -1, k = giu(t, 0, 0.78, 0.07, 0.14), n = Math.sin(t * 26) * (1 - smooth(0.35, 0.6, t));
    voi(v, m.phai ? 'R' : 'L', s * (26 + 4 * n), -134 - 26 * n, k); voi(v, m.phai ? 'L' : 'R', s * (66 - 4 * n), -132 + 26 * n, k); cong(v, K.hy, 9 * k); cong(v, K.g0, s * 7 * k); cong(v, K.or, s * 5 * k); cong(v, K.ny, 9 * k); cong(v, K.nx, s * 4 * k);
    v[K.mo] = 0.55 * k; v[K.tron] = 1; v[K.mw] = 0.85; cong(v, K.taiT, 7 * k); cong(v, K.taiP, -7 * k); cong(v, K.dr, -s * 8 * k);
  } },
  vap: { ten: 'Loạng choạng vấp ngã, đổ túi', dai: 2.55, lap: false, huong: 2, dat: true, vao: 0.1, hieu: 'sao', khi: [0.95, 2.05], tinh: 1.6, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, lao = giu(t, 0, 0.62, 0.12, 0.1), w = t * 2.6;
    cong(v, K.g0, sin(w) * 11 * lao); cong(v, K.g1, sin(w - 0.12) * 12 * lao); cong(v, K.or, sin(w - 0.25) * 13 * lao); cong(v, K.dr, sin(w - 0.4) * 14 * lao); const o = sin(w) > 0 ? K.chanR : K.chanL; cong(v, o + C.fy, -Math.abs(sin(w)) * 9 * lao);
    const dt2 = giu(t, 0.02, 0.62, 0.12, 0.1); gio(v, 'R', m, 0.6 * dt2, Math.sin(t * 22) * 16); gio(v, 'L', m, 0.6 * dt2, -Math.sin(t * 22) * 16);
    // Ngã ngửa cho đồ trong túi văng ra, lồm cồm ngồi dậy, ngơ một lúc rồi đứng lên.
    const nga = smooth(0.6, 0.84, t) * (1 - smooth(1.12, 1.4, t)), ngoi = smooth(1.12, 1.4, t) * (1 - smooth(2.12, 2.42, t)), bay = clamp((t - 0.6) / 0.24), day = clamp((t - 1.12) / 0.28), len = clamp((t - 2.12) / 0.3);
    dang(v, 'ngoi', m, ngoi / Math.max(1e-6, 1 - nga) > 1 ? 1 : ngoi / Math.max(1e-6, 1 - nga)); dang(v, 'nga', m, nga); v[K.xo] = giu(t, 0.3, 1.95, 0.15, 0.2);
    cong(v, K.cao, 40 * 4 * bay * (1 - bay) + 12 * 4 * day * (1 - day) + 10 * 4 * len * (1 - len)); nhun(v, t - 0.85, 0.2); nhun(v, t - 1.4, 0.12); nhun(v, t - 2.42, 0.1);
    if (nga > 0.5) for (const [c2, l] of BAN) { const r = Math.sin(t * 14 + l * 6) * Math.exp(-(t - 0.84) * 3) * 12; cong(v, c2 + C.fr, r); }
    const lac = giu(t, 1.4, 2.1, 0.1, 0.1); cong(v, K.or, s * 6 * Math.sin((t - 1.4) * 7) * lac); v[K.mo] = Math.max(v[K.mo]!, 0.4 * giu(t, 0.1, 2.2, 0.1, 0.2)); v[K.tron] = 1; v[K.mw] = 0.8;
  } },
  nhatDo: { ten: 'Cúi nhặt, nhét vào túi', dai: 0.66, lap: false, huong: 2, dat: true, vao: 0.1, tinh: 0.2, mon: [{ v: 'giayCu', ra: NHAT, vao: 0.38, kieu: 'nhat' }], lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, b = m.phai ? 'R' : 'L', k = giu(t, 0, 0.42, 0.17, 0.2), cat = giu(t, 0.3, 0.66, 0.12, 0.1);
    cong(v, K.hy, 13 * k); cong(v, K.hx, -s * 12 * k); cong(v, K.g0, s * 52 * k); cong(v, K.g1, s * 16 * k); cong(v, K.or, -s * 44 * k); cong(v, K.dr, s * 16 * k); cong(v, K.ny, 7 * k); v[TUI.mo] = Math.max(v[TUI.mo]!, cat);
    voi(v, b, s * TAM_NHAT, -20, k); const [x, y] = new Lung(v).at(s * 4, 48); voi(v, b, x, y, cat); tay(v, m.phai ? 'L' : 'R', m.phai ? 24 : 156, m.phai ? -12 : 192, 0.7 * k, 30, 28, 13); v[K.mi] = Math.max(v[K.mi]!, 0.12);
  } },
  omDo: { ten: 'Ôm món vừa nhặt', dai: 1.5, lap: false, huong: 2, dat: true, vao: 0.12, tinh: 0.6, mon: [{ v: 'giayCu', ra: 0, vao: 1.02, kieu: 'om' }], lam: (v, t, m) => {
    // Ôm chặt, xoay người che món đồ, liếc lại con trỏ.
    const s = m.phai ? 1 : -1, k = giu(t, 0.08, 1.1, 0.16, 0.16), n = Math.sin(t * 34) * giu(t, 0.12, 0.5, 0.08);
    tuiTay(v, t, m, 0, 1.02, [{ b: 'truoc', x: 46, y: -118, tho: true }, { b: 'sau', x: -24, y: -116 }]); cong(v, K.g0, -s * 7 * k); cong(v, K.or, s * 9 * k + n); cong(v, K.hy, 7 * k); cong(v, K.nx, s * 5 * k); v[K.buon] = Math.max(v[K.buon]!, 0.55 * k); v[K.mi] = Math.max(v[K.mi]!, 0.2 * k); cong(v, K.taiT, -10 * k); cong(v, K.taiP, 10 * k); cong(v, K.dr, -s * 10 * k);
  } },
  phuiTay: { ten: 'Dọn xong, phủi tay', dai: 1.15, lap: false, huong: 2, dat: true, vao: 0.16, lam: (v, t, m) => {
    const s = m.phai ? 1 : -1, k = giu(t, 0.02, 1.05, 0.16, 0.2), n = Math.sin(t * 24) * giu(t, 0.15, 0.85, 0.08);
    voi(v, m.phai ? 'R' : 'L', s * 20, -132 + 11 * n, k); voi(v, m.phai ? 'L' : 'R', s * 40, -132 - 11 * n, k); cong(v, K.ny, 4 * k); cong(v, K.or, s * 3 * k); cong(v, K.oy, 1.5 * n); cuoi(v, 0.7 * k, 0.8 * giu(t, 0.4, 1, 0.12));
  } },
  'nam-keo': { ten: 'Nắm kéo', dai: 1.2, lap: true, huong: 8, vao: 0.16, lam: (v, t, m) => { const p = co(m) >= -0.1, s = p ? 1 : -1, k = 0.5 + 0.5 * sin(t / 1.2); tay(v, 'R', p ? 28 : 170, p ? -4 : 184, 1, 34 - 5 * k, 32, 13); tay(v, 'L', p ? 10 : 152, p ? -4 : 184, 1, 32 - 5 * k, 32, 13); if (Math.sin(m.goc * RAD) < 0.3) { v[K.tayR + T.z] = 1; v[K.tayL + T.z] = 1; } cong(v, K.g0, -s * (4 + 9 * k)); cong(v, K.or, s * 4); v[K.mi] = Math.max(v[K.mi]!, 0.25 * k); cong(v, K.dr, s * 6 * k); } },
  'doi-cho': { ten: 'Dời chỗ', dai: 1.6, lap: true, huong: 8, vao: 0.2, lam: (v, t, m) => { const n = sin(t / 1.6); dang2(v, m, n * 7); cong(v, K.g0, n * 6); cong(v, K.or, -n * 5); for (const [o, b] of BAN) cong(v, o + C.fy, -Math.max(0, b ? -n : n) * 6 * (1 - 0.8 * Math.abs(co(m)))); } },
  'keo-gian': { ten: 'Kéo giãn', dai: 1.4, lap: true, huong: 8, vao: 0.2, lam: (v, t, m) => { const k = 0.5 + 0.5 * sin(t / 1.4), l = Math.sin(m.goc * RAD) > 0.8; tay(v, 'R', l ? 6 : 174, l ? 0 : 180, 1, 28 + 8 * k, 28 + 8 * k, 13); tay(v, 'L', l ? 174 : 6, l ? 180 : 0, 1, 28 + 8 * k, 28 + 8 * k, 13); if (Math.sin(m.goc * RAD) < 0.3) { v[K.tayR + T.z] = 1; v[K.tayL + T.z] = 1; } v[K.mi] = Math.max(v[K.mi]!, 0.3 * k); } },
  soi: { ten: 'Soi kính', dai: 2.4, lap: true, huong: 8, mon: [{ v: 'kinh', ra: 0.1 }], vao: 0.2, lam: (v, t, m) => { const p = co(m) >= -0.1, b = p ? 'L' : 'R'; tay(v, b, p ? 14 : 166, p ? -78 : -102, 1, 36, 24, 12); const o = p ? K.tayL : K.tayR; if (Math.sin(m.goc * RAD) < 0.3) { v[o + T.z] = 1; v[o + T.zh] = 1; } cong(v, K.g1, (p ? 1 : -1) * (6 + 3 * sin(t / 2.4))); cong(v, K.ox, (p ? 1 : -1) * 3 * sin(t / 2.4)); } },
  cam: { ten: 'Không được', dai: 1.6, lap: true, huong: 8, vao: 0.16, lam: (v, t, m) => { const l = Math.sin(m.goc * RAD) > 0.3; if (!l && Math.abs(co(m)) < 0.85) { tay(v, 'R', 58, -28, 1, 26, 32, 12); tay(v, 'L', 122, 208, 1, 26, 32, 12); } else cam(v, m, 1, 20); cong(v, K.nx, sin(t / 0.8) * 10); cong(v, K.or, sin(t / 0.8 - 0.08) * 4); v[K.mi] = Math.max(v[K.mi]!, 0.24); cong(v, K.taiT, -8); cong(v, K.taiP, 8); } },
  hoi: { ten: 'Thắc mắc', dai: 2.4, lap: true, huong: 8, hieu: 'hoi', vao: 0.2, lam: (v, t, m) => { const p = co(m) >= -0.1, s = p ? 1 : -1; cong(v, K.or, s * (9 + 2 * sin(t / 2.4))); const b = p ? 'R' : 'L'; if (Math.sin(m.goc * RAD) < 0.3) { tay(v, b, p ? 100 : 80, p ? -48 : -132, 1, 24, 32, 12); v[(p ? K.tayR : K.tayL) + T.zh] = 1; } cong(v, K.taiP, s * 9); cong(v, K.ny, -4); } },
  nham: { ten: 'Ngắm', dai: 2, lap: true, huong: 8, vao: 0.18, lam: (v, t, m) => { const p = co(m) >= -0.1; tay(v, p ? 'L' : 'R', p ? -4 : 184, p ? -16 : 196, 1, 36, 38, 12); if (Math.sin(m.goc * RAD) < 0.3) v[(p ? K.tayL : K.tayR) + T.z] = 1; cong(v, K.or, (p ? -1 : 1) * 4); v[K.mi] = Math.max(v[K.mi]!, 0.42); cong(v, K.oy, sin(t / 2) * 1.4); cong(v, K.hy, 5); } },
  menu: { ten: 'Mở thêm lựa chọn', dai: 1.6, lap: true, huong: 8, hieu: 'cham', vao: 0.18, lam: (v, t, m) => { const p = co(m) >= -0.1; tay(v, p ? 'L' : 'R', p ? 30 : 150, (p ? -28 : 208) + sin(t / 1.6) * 5, 1, 34, 30, 13); if (Math.sin(m.goc * RAD) < 0.3) v[(p ? K.tayL : K.tayR) + T.z] = 1; cuoi(v, 0.35); } },
};
/** Khung của một động tác tại thời điểm t, ở một hướng (độ). Dùng cho bảng động tác và khung xương. */
export const khungLuc = (ten: TenDongTac, t: number, goc: number, tui = true, treo: Canh['treo'] = null): Khung => {
  const D = DONG_TAC[ten], a = goc * RAD, c = Math.cos(a), v = dungHuong(goc / 45, new Float64Array(DAI));
  D.lam(v, t, { phai: c > -0.1, goc, pha: (t / D.dai) % 1, vong: ten === 'di' ? vongDi(goc) : 330, dx: c, dy: -Math.sin(a), lan: null, treo, tui });
  return chot(v);
};
/** Các góc đung đưa cần đo thêm ở động tác bị treo. */
export const dungCanh = (ten: TenDongTac): Canh['treo'][] => { const g = (a: number): Canh['treo'] => ({ than: a, tay: a, chan: a, duoi: a }); return ten === 'nhac' || ten === 'roi' ? [null, ...[-62, -40, -20, 20, 40, 62].map(g)] : ten === 'roiDu' ? [null, g(-12), g(12)] : [null]; };
/** Quãng đường của một vòng bước đi, px của tranh. */
export const vongDi = (goc: number): number => { const n = Math.abs(Math.cos(goc * RAD)); return 54 + 72 * n + 36 * smooth(0.75, 0.98, n); };
/** Mười sáu động tác chính, theo thứ tự của bảng. */
export const CHINH: readonly TenDongTac[] = ['dung', 'di', 'chay', 'ngoi', 'cho', 'nam', 'ngu', 'tinh', 'tayTrai', 'tayPhai', 'haiTay', 'nga', 'vuot', 'dap', 'goi', 'lan'];
export const TUI_KY: readonly TenDongTac[] = ['chup', 'taiLen', 'taiXuong', 'dongDau', 'quet', 'timKiem', 'cho', 'mua', 'phao', 'bongDen', 'banDo', 'nuoc', 'cuonGiay', 'the', 'khuya', 'van', 'bong', 'lucTui', 'roiDu', 'tiepDu', 'doc', 'cuonThuoc'];
/** Khi bị bấm vào người. */
export const NGHICH: readonly TenDongTac[] = ['giatMinh', 'dapTro', 'tuotTay', 'vap', 'nhatDo', 'omDo', 'phuiTay'];
export const PHU: readonly TenDongTac[] = (Object.keys(DONG_TAC) as TenDongTac[]).filter((k) => !CHINH.includes(k) && !TUI_KY.includes(k) && !NGHICH.includes(k));
/** Khi bật túi thần kỳ, phản ứng cũ đổi sang bản lấy đồ từ túi. */
export const DOI_TUI: Partial<Record<TenDongTac, TenDongTac>> = { chep: 'chup', vui: 'phao', buon: 'mua', hoi: 'bongDen' };
/** Các món đang ở ngoài túi tại giây t của một động tác. */
export const monLuc = (ten: TenDongTac, t: number, tui = true): MonVe[] => (DONG_TAC[ten].mon ?? []).map(({ v, ra, vao = 1e9, bung, kieu }) => ({
  v, t, kieu, k: kieu === 'nhat' ? (t < ra ? 0 : 1 - smooth(vao, vao + 0.22, t)) : (tui ? smooth(ra - 0.02, ra + 0.4, t) : smooth(-0.02, 0.2, t)) * (1 - smooth(vao + 0.02, vao + 0.36, t)),
  bung: bung ? qua(clamp((t - bung[0]) / 0.3)) * (1 - smooth(bung[1], bung[1] + 0.22, t)) : undefined,
}));
