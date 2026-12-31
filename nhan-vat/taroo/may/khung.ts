import type { Dir } from './kieu';
import { mix } from './toan';

/**
 * Khung thân: mọi tư thế là một dãy số cùng độ dài, nên chuyển từ dáng này sang dáng kia luôn liền mạch.
 * Số ở dáng đứng đo từ mau/bo-goc-nhin.png (px của tranh, y âm là lên cao, mặt đất là 0).
 */
export const LUNG = [118, 105, 90, 75, 60, 45, 30, 15, 0, -14] as const;
/** Khớp hông nằm ở độ cao này khi đứng. */
export const HONG = -60;
const N = LUNG.length;

/** Chỗ của từng số trong dãy. */
export const K = {
  hx: 0, hy: 1, g0: 2, g1: 3, ls: 4, wl: 5, wr: 5 + N, kl: 5 + 2 * N, kr: 5 + 3 * N, tui: 45, tuiN: 51,
  tayR: 52, tayL: 64, chanR: 76, chanL: 95,
  /** Đuôi: dời gốc, xoay gốc, uốn, cuộn đều, co giãn, nằm trước thân. */
  dx: 114, dy: 115, dr: 116, du: 117, dc: 118, ds: 119, dz: 120,
  /** Đầu: dời, xoay, khép viền cằm. */
  ox: 121, oy: 122, or: 123, cam: 124,
  /** Mặt: mi, cười híp, há miệng, bề rộng miệng, tròn miệng, tai, ngó, mắt xoáy. */
  mi: 125, vui: 126, mo: 127, mw: 128, tron: 129, taiT: 130, taiP: 131, nx: 132, ny: 133, xo: 134,
  /** Cả hình: dời, nhấc khỏi đất, xoay, tâm xoay, co giãn. */
  x: 135, cao: 136, quay: 137, tam: 138, sx: 139, sy: 140,
  /** Cuộn tròn 0..1, chân ở phía xa sẫm lại, vẻ mặt dỗi. */
  om: 141, xaR: 142, xaL: 143, buon: 144,
  /** Đầu ngoảnh thêm so với thân (độ), góc lộn nhào về phía người xem (độ), da gáy bị túm. */
  ngoanh: 145, lon: 146, gay: 147,
  /** Đuôi quấn ôm quanh người lúc ngủ, 0..1. */
  quan: 148,
} as const;
/** Túi: hé miệng 0..1, kéo rộng 0..1, tay phải và tay trái đang thò vào túi. */
export const TUI = { mo: 149, keo: 150, vaoR: 151, vaoL: 152 } as const;
export const DAI = 153;
/** Độ dày viền ngoài khi vẽ, px của tranh. Tranh gốc dày 6; chủ muốn mảnh đi một phần ba. */
export const NET = 4;
/** Chỗ gáy bị túm khi xách, px của tranh. */
export const GAY = -184;
/** Mỗi đoạn tay không bao giờ dài quá số này; cả người bẹp hay giãn không quá GIAN. */
export const DOAN_TAY = 36, GIAN = 0.04;
/** Tay: vai (ngang, dọc lưng), góc và dài hai đoạn, nửa bề rộng, trước thân, trước đầu, viền trong. Góc màn hình: 0 sang phải, 90 xuống. */
export const T = { x: 0, s: 1, a1: 2, l1: 3, a2: 4, l2: 5, r1: 6, r2: 7, rh: 8, z: 9, zh: 10, v: 11 } as const;
/** Chân: hông, bề rộng, gối, cổ chân, viền trong; bàn chân: chỗ, xoay, cỡ, mở cổ chân, hai ngấn ngón, trước thân, ngửa gan bàn chân. */
export const C = { x: 0, s: 1, r: 2, kx: 3, ky: 4, ar: 5, v: 6, fx: 7, fy: 8, fr: 9, fw: 10, fh: 11, ho: 12, ax: 13, t1: 14, t2: 15, tn: 16, z: 17, ng: 18 } as const;

export type Khung = Float64Array;
interface Goc { wl: number[]; wr: number[]; kl: number[]; kr: number[]; tui: number[]; tuiN: number; tayR: number[]; tayL: number[]; chanR: number[]; chanL: number[] }
const day = (v: number): number[] => Array<number>(N).fill(v);
const DO: Record<'S' | 'SE' | 'E' | 'NE' | 'N', Goc> = {
  S: {
    wl: [26, 26, 30, 35, 42, 51, 57, 59, 55, 45], wr: [26, 26, 29, 33, 39, 46, 51, 53, 51, 42],
    kl: [-13, -13, -19, -27, -34, -39, -40, -38, -31, -17], kr: [12, 13, 19, 26, 32, 36, 37, 36, 30, 16], tui: [-40, 43, -1, 27.5, 37, 43], tuiN: 1,
    tayR: [-23, 101, 121, 36, 45, 21, 7, 12, 11, 1, 0, 1], tayL: [22, 101, 61, 35, 138, 19, 7, 12, 11, 1, 0, 1],
    chanR: [-43, -8, 14, 0, 0, 14, 0, -46.5, -6.5, 0, 41.5, 41, 0, 0, -0.5, 0.08, 1, 1], chanL: [38, -8, 14, 0, 0, 14, 0, 41, -6.5, 0, 39, 41, 0, 0, -0.03, 0.56, 1, 1],
  },
  SE: {
    wl: [24, 24, 28, 35, 46, 58, 64, 66, 62, 52], wr: [16, 17, 23, 28, 33, 38, 42, 43, 41, 32],
    kl: [-9, -9, -14, -20, -27, -32, -33, -31, -25, -12], kr: [10, 11, 17, 24, 30, 35, 37, 36, 30, 16], tui: [-33, 46, 6, 27.5, 39, 43], tuiN: 1,
    tayR: [-20, 101, 120, 35, 32, 29, 7, 12, 11, 1, 0, 1], tayL: [15, 101, 57, 35, 117, 17, 7, 11, 10.5, 1, 0, 1],
    chanR: [-45, -8, 15, 0, 0, 14, 0, -45, -6.5, 0, 42, 41, 0, 0, -0.5, 0.14, 1, 1], chanL: [33, -10, 9, 0, 0, 12, 0, 36, -7, 0, 35, 38, 0, 0, 0.06, 0.62, 1, 0.55],
  },
  E: {
    wl: [20, 21, 27, 36, 45, 51, 54, 53, 49, 42], wr: [20, 21, 26, 31, 38, 44, 45, 41, 34, 20],
    kl: [10, 10, 15, 17, 17, 17, 18, 16, 13, 6], kr: day(75), tui: [14, 52, 26, 36, 50, 33], tuiN: 1,
    tayR: [2, 90, 73, 21, 25, 25, 11, 11.5, 11, 1, 0, 1], tayL: [10, 90, 73, 21, 25, 22, 10, 10, 10, 0, 0, 1],
    chanR: [-20, 15, 33, 0, 0, 17, 1, 1.5, -6.5, 0, 54.5, 37.5, 1, -0.5, 0.34, 0.74, 1, 1], chanL: [2, 2, 20, 0, 0, 16, 0, 1.5, -7, 0, 52, 36, 1, -0.5, 0.34, 0.74, 1, 0],
  },
  NE: {
    wl: [23, 23, 30, 38, 47, 54, 57, 57, 54, 49], wr: [23, 23, 28, 32, 35, 39, 42, 42, 38, 27],
    kl: day(75), kr: day(75), tui: [70, 52, 74, 31, 80, 33], tuiN: 0,
    tayR: [19, 95, 48, 27, 66, 17, 9, 11, 10, 1, 0, 1], tayL: [-6, 90, 105, 18, 60, 16, 9, 9, 9, 0, 0, 1],
    chanR: [2, 8, 26, 0, 0, 20, 0, 22.5, -6.5, 0, 50.5, 37, 1, -0.45, 0.66, 0.93, 1, 1], chanL: [-34, -4, 16, 0, 0, 14, 0, -53, -8, 0, 26, 34, 0, 0, 0.2, 0.7, 0, 1],
  },
  N: {
    wl: [26, 26, 31, 37, 45, 52, 57, 57, 54, 46], wr: [26, 26, 31, 36, 43, 50, 56, 58, 56, 48],
    kl: day(75), kr: day(75), tui: [70, 52, 74, 31, 80, 33], tuiN: 0,
    tayR: [25, 97, 52, 29, 100, 13, 8, 11, 10, 0, 0, 1], tayL: [-25, 97, 130, 30, 80, 13, 8, 11, 10, 0, 0, 1],
    chanR: [32, -6, 18, 0, 0, 18, 0, 44.5, -6.5, 0, 39.5, 41, 0.6, -0.4, -0.2, 0.5, 0, 1], chanL: [-32, -6, 18, 0, 0, 18, 0, -42, -6.5, 0, 41, 39, 0.8, 0.45, -0.5, 0.2, 0, 1],
  },
};
const dung = (g: Goc): Khung => {
  const v = new Float64Array(DAI);
  v[K.hy] = HONG; v[K.ls] = 1; v[K.ds] = 1; v[K.mw] = 1; v[K.sx] = v[K.sy] = 1; v[K.tam] = -110;
  v.set(g.wl, K.wl); v.set(g.wr, K.wr); v.set(g.kl, K.kl); v.set(g.kr, K.kr); v.set(g.tui, K.tui); v[K.tuiN] = g.tuiN;
  v.set(g.tayR, K.tayR); v.set(g.tayL, K.tayL); v.set(g.chanR, K.chanR); v.set(g.chanL, K.chanL);
  return v;
};
/** Soi gương trái phải: đổi dấu ngang, đổi hai bên lưng, đổi tay chân. */
export const guong = (a: Khung): Khung => {
  const v = a.slice();
  for (const k of [K.hx, K.g0, K.g1, K.dx, K.dr, K.du, K.dc, K.ox, K.or, K.nx, K.x, K.quay, K.ngoanh]) v[k] = -a[k]!;
  for (let i = 0; i < N; i++) { v[K.wl + i] = a[K.wr + i]!; v[K.wr + i] = a[K.wl + i]!; v[K.kl + i] = -a[K.kr + i]!; v[K.kr + i] = -a[K.kl + i]!; }
  for (const [i, j] of [[0, 4], [2, 2], [4, 0]] as const) { v[K.tui + i] = -a[K.tui + j]!; v[K.tui + i + 1] = a[K.tui + j + 1]!; }
  v[K.xaR] = a[K.xaL]!; v[K.xaL] = a[K.xaR]!; v[TUI.vaoR] = a[TUI.vaoL]!; v[TUI.vaoL] = a[TUI.vaoR]!;
  v[K.taiT] = -a[K.taiP]!; v[K.taiP] = -a[K.taiT]!;
  for (const [to, from] of [[K.tayR, K.tayL], [K.tayL, K.tayR]] as const) {
    for (let i = 0; i < 12; i++) v[to + i] = a[from + i]!;
    v[to] = -a[from]!; v[to + T.a1] = 180 - a[from + T.a1]!; v[to + T.a2] = 180 - a[from + T.a2]!;
  }
  for (const [to, from] of [[K.chanR, K.chanL], [K.chanL, K.chanR]] as const) {
    for (let i = 0; i < 19; i++) v[to + i] = a[from + i]!;
    for (const k of [C.x, C.kx, C.fx, C.fr, C.ax]) v[to + k] = -a[from + k]!;
    v[to + C.t1] = -a[from + C.t2]!; v[to + C.t2] = -a[from + C.t1]!;
  }
  return v;
};
export const DUNG: Record<Dir, Khung> = (() => {
  const S = dung(DO.S), SE = dung(DO.SE), E = dung(DO.E), NE = dung(DO.NE), Nn = dung(DO.N);
  return { S, SE, E, NE, N: Nn, SW: guong(SE), W: guong(E), NW: guong(NE) };
})();
const VONG: readonly Dir[] = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'];
/** Dáng đứng ở một hướng lẻ (bước 45°, 0 = E, 2 = N). */
export const dungHuong = (q: number, out: Khung): Khung => {
  const r = ((q % 8) + 8) % 8, i = Math.floor(r + 1e-6) % 8, u = Math.max(0, r - Math.floor(r + 1e-6)), a = DUNG[VONG[i]!], b = DUNG[VONG[(i + 1) % 8]!];
  for (let k = 0; k < DAI; k++) out[k] = mix(a[k]!, b[k]!, u);
  return out;
};
/** Chốt cuối của mọi khung hình: xương giữ nguyên chiều dài, cả người chỉ được bẹp hay giãn rất ít. */
export const chot = (v: Khung): Khung => {
  for (const k of [K.sx, K.sy]) v[k] = Math.min(1 + GIAN, Math.max(1 - GIAN, v[k]!));
  for (const o of [K.tayR, K.tayL]) for (const k of [T.l1, T.l2]) v[o + k] = Math.min(DOAN_TAY, v[o + k]!);
  v[K.ls] = Math.min(1, v[K.ls]!); v[K.ds] = Math.min(1, v[K.ds]!);
  return v;
};
export const tron = (v: Khung, to: Khung, k: number): Khung => {
  if (k > 0) for (let i = 0; i < DAI; i++) v[i] = v[i]! + (to[i]! - v[i]!) * k;
  return v;
};
