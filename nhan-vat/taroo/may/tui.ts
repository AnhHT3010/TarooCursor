import type { DoVat } from './dong-tac';
import { K, TUI, type Khung } from './khung';
import type { Mau } from './kieu';
import type { Than } from './than';
import { clamp, mix, RAD, smooth, TAU } from './toan';
import { TRANH_DO, TRANH_TUI } from './tranh-tui';

/**
 * Túi thần kỳ: vẽ miệng túi, các món đồ đo từ mau/tui-do.png, và đường đi của món đồ từ trong túi ra tới tay.
 * Mọi chỗ ghi cho phía phải (Taroo nhìn chếch phải); phía trái soi gương.
 */
type Ctx = CanvasRenderingContext2D;
export type TenDo = keyof typeof TRANH_DO;
/** Một món đang ở ngoài túi. k: 0 nằm trong túi, 1 đã ở chỗ cầm; bung: độ xoè của dù. h: chỗ cầm gần nhất, để cất về túi khi đổi động tác. */
export interface MonVe { v: DoVat; k: number; t: number; bung?: number; h?: Giu; cu?: boolean; /** Đang nằm dưới đất: vẽ đúng hình trong tranh. */ dat?: boolean; net?: number; /** nhat: vừa nhặt bằng tay phải; om: ôm trước ngực bằng hai tay. */ kieu?: 'nhat' | 'om'; /** Chỗ đang vẽ, px của tranh. */ o?: { x: number; y: number; r: number } }
/** Chỗ cầm: giữa món, góc xoay (độ), cỡ, lớp vẽ. */
export interface Giu {
  x: number; y: number; r: number; s: number;
  /** sau: sau lưng. giua: trước thân và tay, dưới cằm. dau: trước mặt. */
  lop: 'sau' | 'giua' | 'dau'; lat?: boolean; /** Trên đường tới tay còn đi dưới đầu tới mức này, để không lướt ngang mắt. */ cho?: number;
  /** Bàn tay cầm món, T: tay trái của Taroo, S: tay phải. mep: chỉ ngón tay ôm mép nằm trên món; nam: nắm chuôi, cả cánh tay nằm trên. */
  T?: 'mep' | 'nam'; S?: 'mep' | 'nam';
}

const hinh = new Map<TenDo, { T: [string, Path2D][]; N: Path2D }[]>();
const duong = (ds: number[][]): Path2D => { const p = new Path2D(); for (const q of ds) { p.moveTo(q[0]!, q[1]!); for (let i = 2; i < q.length; i += 2) p.lineTo(q[i]!, q[i + 1]!); p.closePath(); } return p; };
const lay = (ten: TenDo): { T: [string, Path2D][]; N: Path2D }[] => { let h = hinh.get(ten); if (!h) hinh.set(ten, (h = TRANH_DO[ten].P.map((m) => ({ T: m.T.map(([k, p]) => [k, duong(p)]), N: duong(m.N) })))); return h; };
export const laDo = (v: DoVat): v is TenDo => v in TRANH_DO;
/** Vẽ một món quanh gốc toạ độ, co: cỡ so với tranh. Nét luôn dày gần bằng nét của Taroo dù món được thu nhỏ. phan: chỉnh hoặc bỏ (false) từng mảng rời. */
export const veDo = (c: Ctx, ten: TenDo, co: number, mau: Mau, net = 3.3, phan?: (i: number) => boolean | void): void => {
  if (co < 0.02) return;
  c.save(); c.scale(co, co); c.lineJoin = 'round'; const day = Math.max(0, net / co - 6);
  lay(ten).forEach((m, i) => {
    c.save(); if (phan?.(i) !== false) { for (const [k, p] of m.T) { c.fillStyle = k; c.fill(p, 'evenodd'); } c.fillStyle = c.strokeStyle = mau.vien; c.fill(m.N, 'evenodd'); if (day) { c.lineWidth = day; c.stroke(m.N); } }
    c.restore();
  });
  c.restore();
};

/** Bốn đường của miệng túi: hai góc, mép sau, mép trước. mo: hé 0..1, keo: hai tay kéo rộng 0..1. */
const mep = (b: Than, mo: number, keo: number): { sau: number[]; truoc: number[] } => {
  const v = b.v, g = [0, 1, 2].map((i) => b.lung.at(v[K.tui + 2 * i]!, v[K.tui + 2 * i + 1]!)) as [number, number][], [p, m, q] = g as [[number, number], [number, number], [number, number]];
  const no = 0.1 * keo, ax = mix(p[0], q[0], -no), ay = mix(p[1], q[1], -no) - 5 * keo, bx = mix(p[0], q[0], 1 + no), by = mix(p[1], q[1], 1 + no) - 5 * keo, w = Math.hypot(bx - ax, by - ay), vong = m[1] - (p[1] + q[1]) / 2;
  const sau: number[] = [], truoc: number[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, x = mix(ax, bx, u), y = mix(ay, by, u), kin = 4 * vong * u * (1 - u);
    const s = mix(TRANH_TUI.he.sau[i]! * w, TRANH_TUI.keo.sau[i]! * w, keo), t = mix(kin + 2 * Math.sin(u * Math.PI), Math.max(kin, TRANH_TUI.keo.truoc[i]! * w), keo);
    sau.push(x, y + mix(kin, s, mo)); truoc.push(x, y + mix(kin, t, mo));
  }
  return { sau, truoc };
};
const cong = (c: Ctx, p: number[], nguoc = false, noi = false): void => {
  const n = p.length / 2, g = (i: number, k: 0 | 1): number => { const j = clamp(i, 0, n - 1); return p[(nguoc ? n - 1 - j : j) * 2 + k]!; };
  c[noi ? 'lineTo' : 'moveTo'](g(0, 0), g(0, 1));
  for (let i = 0; i < n - 1; i++) c.bezierCurveTo(g(i, 0) + (g(i + 1, 0) - g(i - 1, 0)) / 6, g(i, 1) + (g(i + 1, 1) - g(i - 1, 1)) / 6, g(i + 1, 0) - (g(i + 2, 0) - g(i, 0)) / 6, g(i + 1, 1) - (g(i + 2, 1) - g(i, 1)) / 6, g(i + 1, 0), g(i + 1, 1));
};
/** Giữa miệng túi, trong toạ độ của thân. */
export const giuaMieng = (b: Than): [number, number] => b.lung.at(b.v[K.tui + 2]!, b.v[K.tui + 3]! + 6);
/** Lòng túi tối phía sau, rồi những thứ đang thò trong túi, rồi mép trước che lên. */
export const veTui = (c: Ctx, b: Than, mo: number, mau: Mau, trong: () => void): void => {
  const keo = clamp(b.v[TUI.keo]!); if (mo < 0.02) { trong(); return; }
  const { sau, truoc } = mep(b, mo, keo);
  c.beginPath(); cong(c, sau); cong(c, truoc, true, true); c.closePath(); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = mau.vien; c.lineWidth = 2.6; c.stroke(); c.fill();
  trong();
  // Mép trước là chính mảng kem của bụng: chỉ che đúng dải ngay dưới miệng.
  const n = truoc.length, sauXuong = 34;
  c.beginPath(); cong(c, truoc); c.bezierCurveTo(truoc[n - 2]! - 4, truoc[n - 1]! + sauXuong * 0.6, truoc[n - 2]! - 14, truoc[n - 1]! + sauXuong + 8, (truoc[0]! + truoc[n - 2]!) / 2, truoc[n / 2]! + sauXuong + 4); c.bezierCurveTo(truoc[0]! + 14, truoc[1]! + sauXuong + 8, truoc[0]! + 4, truoc[1]! + sauXuong * 0.6, truoc[0]!, truoc[1]!); c.closePath(); c.fillStyle = mau.kem; c.fill();
  c.beginPath(); cong(c, truoc); c.lineCap = 'round'; c.strokeStyle = mau.vien; c.lineWidth = 2.8; c.stroke();
};
/** Túi phải hé khi có món đang chui qua miệng. */
export const heTheoMon = (ds: readonly MonVe[], v: Khung): number => ds.reduce((m, q) => Math.max(m, smooth(0, 0.12, q.k) * (1 - smooth(0.5, 0.85, q.k))), clamp(v[TUI.mo]!));

/** Cỡ thật của từng món khi đã ra khỏi túi, so với tranh. */
export const CO_MON: Record<TenDo, number> = {
  hop: 0.56, mayAnh: 0.56, denPin: 0.5, ongNhom: 0.58, bongDen: 0.56, phaoGiay: 0.66, du: 1.2, mayMua: 0.86, bang: 0.36, choi: 0.68,
  coc: 0.46, cuonGiay: 0.5, the: 0.52, conDau: 0.38, banDo: 0.52, bongBay: 0.95, van: 0.86, mu: 0.66, denLong: 0.62, giayCu: 0.56,
};
export interface CanhGiu { than: Than; t: number; s: 1 | -1; /** Điểm trên đầu (tính từ gốc cổ) và góc nghiêng của đầu. */ dau: (x: number, y: number) => [number, number, number] }
/** Chỗ cầm của một món theo tay, đầu hay chân, ghi ở phía phải. */
export const choCam = (v: DoVat, { than, t, s, dau }: CanhGiu, kieu?: MonVe['kieu']): Giu => {
  const mut = (i: 0 | 1): [number, number] => { const o = than.tay[i].o, n = o.x.length - 1; return [o.x[n]! * s, o.y[n]!]; };
  const T = mut(s > 0 ? 1 : 0), S = mut(s > 0 ? 0 : 1), gx = (T[0] + S[0]) / 2, gy = (T[1] + S[1]) / 2, co = laDo(v) ? CO_MON[v] : 1;
  const g = (x: number, y: number, r = 0, lop: Giu['lop'] = 'giua', them: Partial<Giu> = {}): Giu => ({ x, y, r, s: co, lop, ...them });
  const hai = { T: 'mep', S: 'mep' } as const, S1 = { S: 'nam' } as const;
  if (kieu) { const [w, h] = nuaCo(v, co), to = Math.min(1, 46 / Math.max(w, h)); return kieu === 'om' ? { ...g(gx, gy - 2, 4, 'giua', hai), s: co * to } : { ...g(S[0] + 12, S[1] + 4, 8, 'giua', S1), s: co * to }; }
  switch (v) {
    // Ôm hai mép: mặt món đồ quay ra trước, trọn vẹn.
    case 'thuoc': return g(gx, gy - 4, -4, 'giua', hai);
    case 'cat': return g(gx, gy - 6, 0, 'giua', hai);
    case 'giay': return g(gx, gy - 14, 0, 'giua', hai);
    case 'hop': return g(gx, gy - 8, 0, 'giua', hai);
    case 'banDo': return g(gx, gy - 4, 0, 'giua', hai);
    case 'the': return g(gx, gy - 4, 4, 'giua', hai);
    case 'mayAnh': return g(gx, gy - 8, 0, 'dau', hai);
    // Hai thị kính dính vào hai mắt, nên món này theo đầu chứ không theo tay.
    case 'ongNhom': { const [x, y, a] = dau(5 * s, -79); return g(x * s, y, a * s, 'dau', hai); }
    case 'to': return g(T[0] - 24, T[1] - 4, 4, 'giua', { T: 'mep' });
    case 'choi': { const a = Math.atan2(T[1] - S[1], T[0] - S[0]); return g(T[0] + 13, T[1] + 38, (a / RAD - 52) * 0.9, 'giua', { lat: true, T: 'nam', S: 'nam' }); }
    // Cầm một tay: luôn là tay phải của Taroo.
    case 'kinh': return g(T[0], T[1], 16 + 3.4 * Math.sin((t / 2.4) * TAU), 'dau', { T: 'nam' });
    case 'but': return g(S[0], S[1], 28, 'giua', S1);
    case 'conDau': return g(S[0] - 1, S[1] + 20, 0, 'giua', S1);
    case 'phaoGiay': return g(S[0] + 50, S[1] - 4, 26, 'giua', S1);
    case 'bongDen': { const r = 54 + 3 * Math.sin(t * 2.4), a = r * RAD; return g(S[0] + 50 * Math.sin(a), S[1] - 50 * Math.cos(a), r, 'giua', S1); }
    case 'coc': { const u = smooth(-154, -172, S[1]); return g(S[0] + mix(31, 35, u), S[1] - mix(4, 3, u), -30 * u, u > 0.02 ? 'dau' : 'giua', S1); }
    case 'cuonGiay': return g(S[0] + 45, S[1] + 4, 4 * Math.sin(t * 5), 'giua', S1);
    // Cán đi sát cạnh ngoài mặt, trước đầu; tay nắm ngay trên móc.
    case 'du': { const r = 1, a = r * RAD, y = NAM_DU * co; return g(S[0] + y * Math.sin(a), S[1] - y * Math.cos(a), r, 'dau', { ...S1, cho: 0.86 }); }
    case 'bang': { const [x, y, a] = dau(-40 * s, -26); return g(x * s, y, a * s - 16, 'dau', S1); }
    case 'mu': { const [x, y, a] = dau(2 * s, -158); return g(x * s, y, a * s - 2, 'dau', S1); }
    // Tay phải còn lo cái mũ, nên đèn lồng cầm tay trái.
    case 'denLong': return g(T[0] + 2, T[1] + 62, 5 * Math.sin(t * 2.6), 'giua', { T: 'nam' });
    case 'van': return g(2, 24, 18, 'sau');
    case 'bongBay': { const r = -37 + 3 * Math.sin(t * 2), a = r * RAD; return g(S[0] + 114 * Math.sin(a), S[1] - 114 * Math.cos(a), r, 'sau'); }
    case 'giayCu': return g(S[0] + 58, S[1] - 2, -8 + 4 * Math.sin(t * 9) * (1 - smooth(1.2, 1.7, t)), 'giua', S1);
    default: return g(gx, gy);
  }
};
/** Món đang ở đâu giữa túi và chỗ cầm: vọt thẳng lên khỏi miệng túi trong lúc còn nhỏ, rồi lượn tới tay và lớn dần. tui = false: hiện ngay trên tay. */
export const datMon = (h: Giu, k: number, mieng: readonly [number, number], tui: boolean): { x: number; y: number; r: number; s: number; mo: number; trong: boolean; lop: Giu['lop'] } => {
  if (!tui) return { ...h, s: h.s * mix(0.7, 1, smooth(0, 1, k)), mo: clamp(k * 1.5), trong: false };
  const len = smooth(0, 0.42, k), di = smooth(0.3, 1, k), mx = mieng[0], my = mix(mieng[1] + 10, mieng[1] - 52, len);
  return { x: mix(mx, h.x, di), y: mix(my, h.y, di) - 18 * Math.sin(di * Math.PI), r: h.r * di + 14 * Math.sin(k * TAU) * (1 - di), s: h.s * mix(0.1, 1, smooth(0.05, 0.95, k)), mo: 1, trong: k < 0.36, lop: k < (h.cho ?? (h.lop === 'sau' ? 0.7 : 0)) ? 'giua' : h.lop };
};


/** Mép dưới của tán dù trong tranh. */
const TAN = [-122, -6, -90, -9, -65, 4, -47, 20, -26, 11, -5, 8, 12, 9.5, 30, 17, 48, 37, 72, 28, 95, 28, 122, 36];
/** Tay nắm cán dù cách giữa tán bao xa, px của tranh. */
const NAM_DU = 98;
/** Dù: tán lấy từ tranh, cán vẽ thẳng và dài hơn tranh để đi từ tán xuống bàn tay ở cạnh mặt. bung: độ xoè; ngan: cán ngắn, lúc nằm dưới đất. */
export const veDu = (c: Ctx, co: number, mau: Mau, net: number, bung: number, ngan: boolean): void => {
  if (co < 0.02) return; const y = ngan ? 66 : NAM_DU + 14, x = 2;
  c.save(); c.scale(co, co); c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, -20); c.lineTo(x, y); c.bezierCurveTo(x, y + 22, x - 29, y + 22, x - 29, y + 2);
  c.strokeStyle = mau.vien; c.lineWidth = 9 + (2 * net) / co; c.stroke(); c.strokeStyle = '#ab7249'; c.lineWidth = 9; c.stroke(); c.restore();
  // Tán trong tranh nghiêng 12,5 độ: dựng thẳng theo cán rồi mới xoè hay cụp.
  c.save(); c.scale(mix(0.3, 1, bung), mix(0.94, 1, bung)); c.rotate(-12.5 * RAD);
  c.beginPath(); c.moveTo(-170 * co, -170 * co); for (let i = 0; i < TAN.length; i += 2) c.lineTo(TAN[i]! * co, TAN[i + 1]! * co); c.lineTo(170 * co, -170 * co); c.closePath(); c.clip();
  veDo(c, 'du', co, mau, net); c.restore();
};
/** Nửa bề ngang và nửa bề cao của món khi cầm, để biết ngón tay đang nằm trên mặt món hay ngoài mép. */
export const nuaCo = (v: DoVat, s: number): [number, number] => (v === 'ongNhom' ? [82, 44] : laDo(v) ? [(TRANH_DO[v].w * s) / 2, (TRANH_DO[v].h * s) / 2] : v === 'thuoc' ? [27, 22] : v === 'cat' ? [22, 35] : [28, 36]);
