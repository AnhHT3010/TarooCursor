import { C, DUNG, guong, K, LUNG, T, type Khung } from './khung';

/** Các dáng đặc biệt, đo từ mau/dong-tac-1.png. Ghi cho phía phải; phía trái soi gương. */
type Chinh = (v: Khung, k: typeof K) => void;
const cap = { R: { tay: K.tayR, chan: K.chanR }, L: { tay: K.tayL, chan: K.chanL } } as const;
export const datTay = (v: Khung, b: 'R' | 'L', o: Partial<Record<keyof typeof T, number>>): void => { for (const k in o) v[cap[b].tay + T[k as keyof typeof T]] = o[k as keyof typeof T]!; };
export const datChan = (v: Khung, b: 'R' | 'L', o: Partial<Record<keyof typeof C, number>>): void => { for (const k in o) v[cap[b].chan + C[k as keyof typeof C]] = o[k as keyof typeof C]!; };
const lung = (v: Khung, wl: number[], wr: number[], kl?: number[], kr?: number[]): void => { v.set(wl, K.wl); v.set(wr, K.wr); if (kl) v.set(kl, K.kl); if (kr) v.set(kr, K.kr); };
const lam = (goc: 'SE' | 'E', f: Chinh): [Khung, Khung] => { const v = DUNG[goc].slice(); f(v, K); return [v, guong(v)]; };
const day = (x: number): number[] => LUNG.map(() => x);

export const DANG = {
  /** Ngồi bệt, hai gan bàn chân hướng ra trước, tay đặt trên chân. */
  ngoi: lam('SE', (v) => {
    v[K.hy] = -37; v[K.dx] = -8; v[K.dy] = -14; v[K.ox] = 0;
    datChan(v, 'R', { x: -40, s: -2, r: 13, fx: -66, fy: -16, fr: -99, fw: 43, fh: 62, ng: 1, ho: 0, ar: 16, tn: 1 });
    datChan(v, 'L', { x: 40, s: -2, r: 11, fx: 68, fy: -17, fr: -64, fw: 45, fh: 60, ng: 1, ho: 0, ar: 16, tn: 1 });
    datTay(v, 'R', { a1: 121, l1: 36, a2: 88, l2: 20, rh: 12 }); datTay(v, 'L', { a1: 52, l1: 36, a2: 72, l2: 18, rh: 12 });
  }),
  /** Nằm sấp, hai tay duỗi trước. */
  nam: lam('SE', (v) => {
    v[K.hx] = -62; v[K.hy] = -54; v[K.g0] = 103; v[K.g1] = -30; v[K.ls] = 1;
    lung(v, [26, 28, 32, 36, 39, 43, 47, 49, 47, 38], [28, 32, 36, 38, 40, 42, 44, 45, 42, 32], [6, 12, 22, 25, 26, 28, 30, 34, 60, 60], day(75));
    v[K.tuiN] = 0; v[K.or] = -73; v[K.oy] = 7; v[K.ox] = 2; v[K.cam] = 0; v[K.dx] = 10; v[K.dy] = 2; v[K.dr] = 24; v[K.dc] = -36;
    datChan(v, 'R', { x: 0, s: 4, r: 41, v: 1, ar: 15, kx: -6, ky: 18, fx: -112, fy: -6.5, fw: 34, fh: 35, ax: 0.5, ho: 0, t1: -0.62, t2: -0.16 });
    datChan(v, 'L', { x: 0, s: 4, r: 38, ar: 15, kx: -6, ky: 18, fx: -100, fy: -7, fw: 32, fh: 33, ax: 0.5, ho: 1, z: 0 });
    datTay(v, 'R', { x: 6, s: 88, a1: 118, l1: 30, a2: 14, l2: 38, r1: 13, r2: 13, rh: 13 });
    datTay(v, 'L', { x: 4, s: 102, a1: 58, l1: 36, a2: 14, l2: 32, r1: 11, r2: 12, rh: 13 });
  }),
  /** Cuộn mình ngủ, đuôi quấn ra trước. */
  ngu: lam('SE', (v) => {
    v[K.x] = 26; v[K.hx] = -138; v[K.hy] = -95; v[K.g0] = 90; v[K.ls] = 1;
    lung(v, [50, 64, 75, 84, 90, 93, 93, 90, 82, 68], [40, 56, 66, 74, 80, 84, 86, 86, 84, 72], day(95), day(95));
    v[K.tuiN] = 0; v[K.or] = -85; v[K.ox] = 67; v[K.oy] = 55; v[K.cam] = 1; v[K.mi] = 1;
    v[K.quan] = 1;
    datChan(v, 'R', { x: 20, s: 30, r: 40, v: 0, ar: 18, kx: 0, ky: 0, fx: -88, fy: -16, fw: 30, fh: 28, ax: 0, ho: 1, tn: 0 });
    datChan(v, 'L', { x: 20, s: 30, r: 38, ar: 15, fx: -80, fy: -16, fw: 30, fh: 28, ho: 1, z: 0, tn: 0 });
    datTay(v, 'R', { x: 50, s: 110, a1: 40, l1: 16, a2: 14, l2: 22, r1: 12, r2: 13, rh: 14 });
    datTay(v, 'L', { x: 50, s: 158, a1: 40, l1: 20, a2: 10, l2: 24, r1: 12, r2: 13, rh: 14 });
  }),
  /** Ngã ngửa, hai chân chổng lên. */
  nga: lam('SE', (v) => {
    v[K.hx] = 62; v[K.hy] = -48; v[K.g0] = -96; v[K.g1] = 42; v[K.ls] = 1;
    lung(v, [25, 28, 32, 36, 39, 41, 42, 42, 40, 32], [24, 26, 30, 34, 38, 41, 43, 44, 42, 34], [-6, -4, 2, 8, 12, 14, 16, 18, 24, 30], [16, 18, 22, 27, 31, 34, 36, 37, 36, 28]);
    v[K.tuiN] = 0; v[K.or] = 36; v[K.ox] = -12; v[K.oy] = 6; v[K.cam] = 1; v[K.xo] = 1; v[K.mo] = 0.45; v[K.tron] = 1; v[K.mw] = 0.8;
    v[K.dz] = 1; v[K.dx] = 44; v[K.dy] = 14; v[K.dr] = -42; v[K.dc] = -140;
    datChan(v, 'R', { x: 8, s: 6, r: 28, ar: 20, fx: 58, fy: -82, fr: -82, fw: 46, fh: 56, ng: 1, ho: 0, tn: 1 });
    datChan(v, 'L', { x: 10, s: -4, r: 28, ar: 20, fx: 112, fy: -88, fr: -90, fw: 46, fh: 52, ng: 1, ho: 0, tn: 1 });
    datTay(v, 'R', { x: 6, s: 94, a1: 74, l1: 20, a2: -44, l2: 34, r1: 10, r2: 13, rh: 13, zh: 1 });
    datTay(v, 'L', { x: 14, s: 88, a1: 10, l1: 22, a2: -60, l2: 24, r1: 9, r2: 11, rh: 12, z: 0 });
  }),
  /** Đạp nút, đo từ mau/dap-nut.png: ngồi xổm lấy đà. */
  da: lam('SE', (v) => {
    v[K.hy] = -46; v[K.g0] = 5; v[K.g1] = 5; v[K.ox] = 4; v[K.oy] = 3;
    datChan(v, 'R', { fx: -40, fr: 0 }); datChan(v, 'L', { fx: 40 });
    datTay(v, 'R', { a1: 118, l1: 30, a2: 40, l2: 24, rh: 13 }); datTay(v, 'L', { a1: 62, l1: 30, a2: 120, l2: 18, rh: 12 });
  }),
  /** Co chân trên không. */
  co: lam('SE', (v) => {
    v[K.g0] = 4; v[K.g1] = 6; v[K.ox] = 2;
    datChan(v, 'R', { x: -30, s: 6, r: 26, ar: 15, kx: 8, ky: 2, fx: -24, fy: -14, fr: 58, fw: 27, fh: 38, ng: 0.5, ho: 1, v: 0.7 });
    datChan(v, 'L', { x: 22, s: 2, r: 18, ar: 13, kx: 8, ky: 2, fx: 24, fy: -16, fr: 52, fw: 26, fh: 35, ng: 0.5, ho: 1 });
    datTay(v, 'R', { a1: 118, l1: 24, a2: 10, l2: 22, rh: 13 }); datTay(v, 'L', { a1: 40, l1: 24, a2: -6, l2: 20, rh: 12, z: 1 });
  }),
  /** Duỗi hai chân đạp tới. */
  dap: lam('SE', (v) => {
    v[K.g0] = -14; v[K.g1] = 14; v[K.hy] = -52;
    datChan(v, 'R', { x: -22, s: 0, r: 25, ar: 15, kx: 4, ky: 8, fx: 66, fy: -38, fr: -62, fw: 31, fh: 40, ng: 0.35, ho: 1, ax: -0.45, v: 0.5 });
    datChan(v, 'L', { x: 14, s: 8, r: 18, ar: 13, kx: 4, ky: 4, fx: 72, fy: -64, fr: -66, fw: 30, fh: 37, ng: 0.35, ho: 1, ax: -0.45 });
    datTay(v, 'R', { x: -20, a1: 182, l1: 32, a2: 188, l2: 28, rh: 13 }); datTay(v, 'L', { x: 16, a1: 8, l1: 30, a2: -8, l2: 26, rh: 12, z: 1 });
  }),
} as const;
export type TenDang = keyof typeof DANG;
export const lay = (t: TenDang, phai: boolean): Khung => DANG[t][phai ? 0 : 1];
