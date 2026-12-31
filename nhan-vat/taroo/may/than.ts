import { C, HONG, K, LUNG, NET, T, TUI, type Khung } from './khung';

import { clamp, mix, RAD, smooth, TAU } from './toan';
import type { Mau } from './kieu';

const V = NET;
/** Bóng bàn chân đo từ tranh, chuẩn hoá: ngang -1..1, cao 0..1. */
const BAN = [-1, 0.38, -0.82, 0.7, -0.38, 0.94, 0.03, 1, 0.42, 0.95, 0.83, 0.73, 1, 0.37, 0.83, 0.1, 0.3, 0, -0.33, 0, -0.83, 0.11];
/** Bóng bàn chân chia dày: x, y và pháp tuyến hướng ra. */
const BAN_DAY: number[] = (() => {
  const o: number[] = [], n = BAN.length / 2, g = (i: number, k: number): number => BAN[((i + n) % n) * 2 + k]!;
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) {
    const t = j / 5, q: number[] = [], d: number[] = [];
    for (const k of [0, 1]) {
      const a = g(i - 1, k), b = g(i, k), c = g(i + 1, k), e = g(i + 2, k);
      q.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3));
      d.push(0.5 * (c - a + 2 * (2 * a - 5 * b + 4 * c - e) * t + 3 * (3 * b - a - 3 * c + e) * t * t));
    }
    // Đơn vị ngang và cao khác nhau: pháp tuyến để dạng đạo hàm chéo, chia tỉ lệ lúc dùng.
    o.push(q[0]!, q[1]!, -d[1]!, d[0]!);
  }
  return o;
})();
type P2 = [number, number];
type Ctx = CanvasRenderingContext2D;

/** Đường cong khép kín đi qua mọi điểm. */
const vong = (c: Ctx, p: number[]): void => {
  const n = p.length / 2, g = (i: number, k: number): number => p[((i + n) % n) * 2 + k]!;
  c.moveTo(p[0]!, p[1]!);
  for (let i = 0; i < n; i++) c.bezierCurveTo(g(i, 0) + (g(i + 1, 0) - g(i - 1, 0)) / 6, g(i, 1) + (g(i + 1, 1) - g(i - 1, 1)) / 6, g(i + 1, 0) - (g(i + 2, 0) - g(i, 0)) / 6, g(i + 1, 1) - (g(i + 2, 1) - g(i, 1)) / 6, g(i + 1, 0), g(i + 1, 1));
  c.closePath();
};
const gap = (c: Ctx, p: number[]): void => { c.moveTo(p[0]!, p[1]!); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i]!, p[i + 1]!); c.closePath(); };
/** Ống cong: trục đi qua ba khớp (khớp giữa bo tròn), bề rộng đổi dọc trục. */
interface Ong { x: number[]; y: number[]; r: number[] }
const M = 20;
/** Đuôi: trục và bề rộng đo từ tranh, uốn theo góc tuỳ ý mà nét không vỡ. */
/**
 * Đưa trục đuôi về đường ôm quanh người. Từng đốt giữ gần nguyên chiều dài và chỉ xoay, gốc đi trước chóp theo sau,
 * luôn vòng qua phía sau lưng nên đuôi không bao giờ cắt ngang người. duong: x, y và nửa bề rộng của đường ôm, ghi cho phía phải.
 */
type Om = { k: number; phia: 1 | -1; duong: readonly (readonly [number, number, number])[] };
const quanDuoi = (X: number[], Y: number[], be: number[], dat: number, { k, phia, duong }: Om): void => {
  const n = X.length - 1, L: number[] = [0], m = duong.length;
  for (let i = 1; i < m; i++) L.push(L[i - 1]! + Math.hypot(duong[i]![0] - duong[i - 1]![0], duong[i]![1] - duong[i - 1]![1]));
  const tai = (j: number): [number, number, number] => { const s = (L[m - 1]! * j) / n; let i = 1; while (i < m - 1 && L[i]! < s) i++; const u = (s - L[i - 1]!) / (L[i]! - L[i - 1]!), g = (q: number, c: 0 | 1 | 2): number => duong[Math.min(m - 1, Math.max(0, q))]![c]; return [0, 1, 2].map((c) => { const a = g(i - 2, c as 0), b = g(i - 1, c as 0), d = g(i, c as 0), e = g(i + 1, c as 0); return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); }) as [number, number, number]; };
  const vong = (a: number): number => a - TAU * Math.floor(a / TAU), x0 = X[0]! * phia, y0 = Y[0]!, A: number[] = [], B: number[] = [], la: number[] = [], lb: number[] = [];
  for (let j = 0; j < n; j++) {
    const ax = (X[j + 1]! - X[j]!) * phia, ay = Y[j + 1]! - Y[j]!, p = tai(j), q = tai(j + 1), a = Math.atan2(ay, ax), b = Math.atan2(q[1] - p[1], q[0] - p[0]);
    la.push(Math.hypot(ax, ay)); lb.push(Math.hypot(q[0] - p[0], q[1] - p[1]));
    A.push(j ? A[j - 1]! + vong(a - A[j - 1]! + Math.PI) - Math.PI : vong(a)); B.push(j ? B[j - 1]! + vong(b - B[j - 1]! + Math.PI) - Math.PI : vong(b));
  }
  const d = tai(0), g = smooth(0.25, 1, k); let x = mix(x0, d[0], k), y = mix(y0, d[1], k); X[0] = x * phia; Y[0] = y;
  for (let j = 0; j <= n; j++) be[j] = mix(be[j]!, tai(j)[2], g);
  for (let j = 0; j < n; j++) {
    const e = (j / n) * 0.3, u = smooth(e, e + 0.7, k), a = mix(A[j]!, B[j]!, u), l = mix(la[j]!, lb[j]!, u), lim = dat - be[j + 1]! - V;
    // Chạm đất thì đốt đuôi trượt theo mặt đất.
    const dy = Math.min(Math.sin(a) * l, Math.max(lim - y, -l)); x += (Math.cos(a) < 0 ? -1 : 1) * Math.sqrt(Math.max(0, l * l - dy * dy)); y += dy; X[j + 1] = x * phia; Y[j + 1] = y;
  }
};
export const ongDuoi = (truc: number[], be: number[], xoay: number, uon: number, cuon: number, co: number, dat = 1e9, quan?: Om): Ong => {
  be = be.slice(); for (const [i, k] of [[11, 0.85], [12, 0.68], [13, 0.48], [14, 0.26]] as const) be[i] = be[10]! * k;
  const n = be.length - 1, x: number[] = [], y: number[] = [], r: number[] = [];
  let px = truc[0]!, py = truc[1]!;
  const g = (t: number): number => xoay + uon * t * t * (1.6 - 0.6 * t) + cuon * t, X = [px], Y = [py];
  let phia = 0;
  for (let j = 0; j < n; j++) {
    const a = g((j + 0.5) / n) * RAD, dx = (truc[2 * j + 2]! - truc[2 * j]!) * co, dy = (truc[2 * j + 3]! - truc[2 * j + 1]!) * co;
    let sx = dx * Math.cos(a) - dy * Math.sin(a), sy = dx * Math.sin(a) + dy * Math.cos(a);
    // Chạm đất thì đuôi nằm rạp theo mặt đất, không xuyên xuống.
    const l = Math.hypot(sx, sy), lim = dat - be[j + 1]! - V;
    if (py + sy > lim) { sy = lim - py > -l ? lim - py : -l * 0.6; phia ||= Math.abs(sx) > l * 0.3 ? Math.sign(sx) : truc[0]! < 0 ? 1 : -1; sx = phia * Math.sqrt(Math.max(0, l * l - sy * sy)); }
    px += sx; py += sy; X.push(px); Y.push(py);
  }
  if (quan && quan.k > 0.001) quanDuoi(X, Y, be, dat, quan);
  const m = 42, cr = (v: number[], j: number, t: number): number => {
    const a = v[Math.max(0, j - 1)]!, b = v[j]!, c = v[j + 1]!, d = v[Math.min(n, j + 2)]!;
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  };
  for (let i = 0; i <= m; i++) { const q = (i / m) * n, j = Math.min(n - 1, Math.floor(q)), k = q - j; x.push(cr(X, j, k)); y.push(cr(Y, j, k)); r.push(cr(be, j, k)); }
  // Thêm một đoạn gốc giấu trong thân.
  const l = Math.hypot(x[1]! - x[0]!, y[1]! - y[0]!) || 1;
  x[0] = x[0]! - ((x[1]! - x[0]!) / l) * 16; y[0] = y[0]! - ((y[1]! - y[0]!) / l) * 16;
  return { x, y, r };
};
/** ho: gốc ống liền vào thân nên không có viền ở đó. */
export const veOng = (c: Ctx, o: Ong, mau: Mau, ho = false): void => {
  c.fillStyle = mau.vien; c.beginPath(); baoOng(c, o, ho ? (t) => V * smooth(0.08, 0.24, t) - 0.7 * (1 - smooth(0.08, 0.14, t)) : day); c.fill();
  c.fillStyle = mau.cam; c.beginPath(); baoOng(c, o, mong); c.fill();
};
/** Đuôi ôm phía trước: mép ngoài có viền suốt, mép trong hiện dần từ chỗ đuôi rời khỏi hông. */
export const veDuoiOm = (c: Ctx, o: Ong, mau: Mau, phai: boolean): void => {
  const trong = (t: number): number => V * smooth(0.3, 0.46, t) - 0.7 * (1 - smooth(0.3, 0.36, t));
  c.fillStyle = mau.vien; c.beginPath(); baoOng(c, o, phai ? trong : day, phai ? day : trong); c.fill();
  // Chỗ đuôi gập gắt thì đường bao tự cắt nhau, nên tô thêm bằng hình tròn cho kín.
  c.fillStyle = mau.cam; c.beginPath(); baoOng(c, o, mong); c.fill();
  c.beginPath(); o.x.forEach((x, i) => { const r = Math.max(0.5, o.r[i]! - 0.6); c.moveTo(x + r, o.y[i]!); c.arc(x, o.y[i]!, r, 0, TAU); }); c.fill();
};
export const veRuot = (c: Ctx, b: Than, mau: Mau): void => { c.fillStyle = mau.cam; c.beginPath(); vong(c, b.mep); c.fill(); };
/** Ống ngắn và mập (đuôi đang chĩa về phía người xem): ghép từ các hình tròn nên bóng luôn tròn trịa. */
export const veOngTron = (c: Ctx, o: Ong, mau: Mau, ho = false): void => {
  const n = (o.x.length - 1) * 2, ve = (the: (t: number) => number): void => {
    c.beginPath();
    for (let i = 0; i <= n; i++) { const j = Math.min(o.x.length - 2, i >> 1), k = i / 2 - j, x = mix(o.x[j]!, o.x[j + 1]!, k), y = mix(o.y[j]!, o.y[j + 1]!, k), r = Math.max(0.5, mix(o.r[j]!, o.r[j + 1]!, k) + the(i / n)); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
    c.fill();
  };
  c.fillStyle = mau.vien; ve(ho ? (t) => V * smooth(0.08, 0.3, t) - 0.7 * (1 - smooth(0.08, 0.14, t)) : day);
  c.fillStyle = mau.cam; ve(mong);
};
const ong = (a: P2, b: P2, d: P2, r0: number, r1: number, r2: number): Ong => {
  const x: number[] = [], y: number[] = [], r: number[] = [];
  const l0 = Math.hypot(b[0] - a[0], b[1] - a[1]), l1 = Math.hypot(d[0] - b[0], d[1] - b[1]), f = 0.3;
  const s: P2 = [mix(a[0], b[0], f), mix(a[1], b[1], f)], e: P2 = [mix(b[0], d[0], 1 - f), mix(b[1], d[1], 1 - f)], tb = l0 / (l0 + l1 || 1);
  for (let i = 0; i <= M; i++) {
    const t = i / M;
    if (t < 0.2) { const k = t / 0.2; x.push(mix(a[0], s[0], k)); y.push(mix(a[1], s[1], k)); }
    else if (t > 0.8) { const k = (t - 0.8) / 0.2; x.push(mix(e[0], d[0], k)); y.push(mix(e[1], d[1], k)); }
    else { const k = (t - 0.2) / 0.6, q = 1 - k; x.push(q * q * s[0] + 2 * q * k * b[0] + k * k * e[0]); y.push(q * q * s[1] + 2 * q * k * b[1] + k * k * e[1]); }
    r.push(t < tb ? mix(r0, r1, smooth(0, 1, t / tb)) : mix(r1, r2, smooth(0, 1, (t - tb) / (1 - tb || 1))));
  }
  return { x, y, r };
};
/** Đi hết đường bao của ống, nở thêm the(t). */
/** Bán kính âm làm canvas báo lỗi và dừng cả vòng vẽ, nên không bao giờ để dưới số này. */
const tam = (r: number): number => Math.max(0.1, r);
const baoOng = (c: Ctx, o: Ong, the: (t: number) => number, the2 = the): void => {
  const L: number[] = [], R: number[] = [], M = o.x.length - 1;
  let a0 = 0, a1 = 0;
  for (let i = 0; i <= M; i++) {
    const p = Math.max(0, i - 1), n = Math.min(M, i + 1), a = Math.atan2(o.y[n]! - o.y[p]!, o.x[n]! - o.x[p]!), w = tam(o.r[i]! + the(i / M)), w2 = tam(o.r[i]! + the2(i / M));
    if (!i) a0 = a; a1 = a;
    L.push(o.x[i]! + Math.sin(a) * w, o.y[i]! - Math.cos(a) * w); R.push(o.x[i]! - Math.sin(a) * w2, o.y[i]! + Math.cos(a) * w2);
  }
  c.moveTo(L[0]!, L[1]!);
  for (let i = 1; i <= M; i++) c.lineTo(L[2 * i]!, L[2 * i + 1]!);
  c.arc(o.x[M]!, o.y[M]!, tam(o.r[M]! + the(1)), a1 - Math.PI / 2, a1 + Math.PI / 2);
  for (let i = M; i >= 0; i--) c.lineTo(R[2 * i]!, R[2 * i + 1]!);
  c.arc(o.x[0]!, o.y[0]!, tam(o.r[0]! + the2(0)), a0 + Math.PI / 2, a0 + Math.PI); c.arc(o.x[0]!, o.y[0]!, tam(o.r[0]! + the(0)), a0 + Math.PI, a0 + Math.PI * 1.5);
  c.closePath();
};
const day = (): number => V, mong = (): number => 0;

/** Lưng đã đặt vào chỗ: cho biết điểm (ngang, dọc) nằm ở đâu trên màn hình. */
export class Lung {
  readonly x: number[] = []; readonly y: number[] = []; readonly a: number[] = [];
  constructor(v: Khung) {
    // Đi từ khớp hông lên cổ, góc đổi dần; phần dưới hông đi cứng theo hông.
    const g0 = v[K.g0]! * RAD, g1 = v[K.g1]! * RAD, ls = v[K.ls]!, top = LUNG[0];
    let px = v[K.hx]!, py = v[K.hy]!, s = 0;
    for (let i = LUNG.length - 2; i >= 0; i--) {
      const to = LUNG[i]!, m = 4;
      for (let j = 0; j < m; j++) { const h = (to - s) / m, a = g0 + g1 * ((s + h * (j + 0.5)) / top); px += Math.sin(a) * h * ls; py -= Math.cos(a) * h * ls; }
      s = to; this.x[i] = px; this.y[i] = py; this.a[i] = g0 + g1 * (s / top);
    }
    const e = LUNG.length - 1, d = LUNG[e]!;
    this.x[e] = v[K.hx]! + Math.sin(g0) * d; this.y[e] = v[K.hy]! - Math.cos(g0) * d; this.a[e] = g0;
  }
  at(ngang: number, s: number): P2 {
    let i = 0;
    while (i < LUNG.length - 2 && LUNG[i + 1]! > s) i++;
    const k = (LUNG[i]! - s) / (LUNG[i]! - LUNG[i + 1]!), a = mix(this.a[i]!, this.a[i + 1]!, k);
    return [mix(this.x[i]!, this.x[i + 1]!, k) + Math.cos(a) * ngang, mix(this.y[i]!, this.y[i + 1]!, k) + Math.sin(a) * ngang];
  }
  /** Gốc cổ và góc của nó, để gắn đầu. */
  get co(): { x: number; y: number; a: number } { return { x: this.x[0]!, y: this.y[0]!, a: this.a[0]! }; }
}

interface Chan { o: Ong; ban: number[]; vien: number[]; ngan: number[][]; k: number }
interface Tay { o: Ong; k: number; cuoi: number }
export interface Than { lung: Lung; mep: number[]; kem: number[] | null; tay: [Tay, Tay]; chan: [Chan, Chan]; v: Khung }

/** Tính hình từ dãy số. tho: nhịp thở -1..1. */
/** Từ hông tới cổ chân xa nhất, px của tranh. */
const TAM_CHAN = 78;
export const tinhThan = (v: Khung, tho: number): Than => {
  const lung = new Lung(v), L: number[] = [], R: number[] = [], kl: number[] = [], kr: number[] = [], n = LUNG.length;
  const day = lung.at(0, LUNG[n - 1]! - 14);
  for (let i = 0; i < n; i++) {
    const b = 1 + tho * 0.016 * smooth(-10, 40, LUNG[i]!) * (1 - smooth(80, 118, LUNG[i]!));
    const f = (w: number): P2 => [lung.x[i]! + Math.cos(lung.a[i]!) * w, lung.y[i]! + Math.sin(lung.a[i]!) * w];
    L.push(...f(-v[K.wl + i]! * b)); R.unshift(...[f(v[K.wr + i]! * b)].flat()); kl.push(...f(v[K.kl + i]! * b)); kr.unshift(...f(v[K.kr + i]! * b));
  }
  // R đang xếp ngược theo từng cặp x, y nên đọc thẳng được.
  const dayM = [mix(L[2 * n - 2]!, day[0], 0.55), mix(L[2 * n - 1]!, day[1], 0.8), ...day, mix(R[0]!, day[0], 0.55), mix(R[1]!, day[1], 0.8)];
  const tren = lung.at(0, LUNG[0] + 5);
  const mep = [...L, ...dayM, ...R, ...tren];
  const kd = lung.at((v[K.kl + n - 1]! + Math.min(v[K.kr + n - 1]!, 40)) / 2, LUNG[n - 1]! - 5);
  const kem = v[K.kl + 3]! < 70 && v[K.kr + 3]! > -70 ? [...kl, ...kd, ...kr] : null;
  const tay = ([K.tayR, K.tayL] as const).map((k): Tay => {
    const s = lung.at(v[k + T.x]!, v[k + T.s]!), a1 = v[k + T.a1]! * RAD, a2 = v[k + T.a2]! * RAD, l1 = v[k + T.l1]!, l2 = v[k + T.l2]!;
    const e: P2 = [s[0] + Math.cos(a1) * l1, s[1] + Math.sin(a1) * l1], h: P2 = [e[0] + Math.cos(a2) * l2, e[1] + Math.sin(a2) * l2];
    return { o: ong(s, e, h, v[k + T.r1]!, v[k + T.r2]!, v[k + T.rh]!), k, cuoi: a2 };
  }) as [Tay, Tay];
  const chan = ([K.chanR, K.chanL] as const).map((k): Chan => {
    const w = v[k + C.fw]!, h = v[k + C.fh]!, a = v[k + C.fr]! * RAD, ca = Math.cos(a), sa = Math.sin(a), cy = h * 0.45;
    let fx = v[k + C.fx]!, fy = v[k + C.fy]!;
    const at = (x: number, y: number): P2 => { const px = x * w, py = cy - y * h; return [fx + px * ca - py * sa, fy - cy + px * sa + py * ca]; };
    // Chân duỗi hết tầm thì bàn chân được kéo theo, chứ chân không dài thêm.
    const hip = lung.at(v[k + C.x]!, v[k + C.s]!), co0 = at(v[k + C.ax]!, 0.62), xa = Math.hypot(co0[0] - hip[0], co0[1] - hip[1]), du = xa > TAM_CHAN ? 1 - TAM_CHAN / xa : 0;
    fx -= (co0[0] - hip[0]) * du; fy -= (co0[1] - hip[1]) * du;
    // Viền bàn chân mỏng dần rồi mất ở chỗ cổ chân nối vào, đúng như nét hở trong tranh.
    const ban: number[] = [], vien: number[] = [], ho = v[k + C.ho]!, ng = clamp(v[k + C.ng]!), hw = (v[k + C.ar]! / w) * 1.05;
    for (let i = 0; i < BAN_DAY.length; i += 4) {
      // Ngửa gan bàn chân thì bóng chuyển dần thành hình bầu dục.
      const g = ((i / BAN_DAY.length) * TAU) - Math.PI * 1.06, ex = Math.cos(g), ey = 0.45 - Math.sin(g) * 0.5;
      const x = mix(BAN_DAY[i]!, ex, ng), y = mix(BAN_DAY[i + 1]!, ey, ng), p = at(x, y), d = V * (1 - ho * smooth(0.42, 0.6, y) * (1 - smooth(hw * 0.65, hw * 1.35, Math.abs(x - v[k + C.ax]!))));
      const nx = mix(BAN_DAY[i + 2]!, ex * 0.5, ng) / w, ny = mix(-BAN_DAY[i + 3]!, Math.sin(g), ng) / h, l = Math.hypot(nx, ny) || 1, e = d - (d < 0.5 ? 0.7 : 0);
      ban.push(...p); vien.push(p[0] + ((nx * ca - ny * sa) / l) * e, p[1] + ((nx * sa + ny * ca) / l) * e);
    }
    const co = at(v[k + C.ax]!, 0.62), ar = v[k + C.ar]!;
    const goi: P2 = [(hip[0] + co[0]) / 2 + v[k + C.kx]!, (hip[1] + co[1]) / 2 + v[k + C.ky]!];
    const o = ong(hip, goi, co, v[k + C.r]!, (v[k + C.r]! + ar) / 2, ar), ngan: number[][] = [];
    // Ngấn ngón chân: từ mép dưới cong vào trong, như trong tranh.
    if (v[k + C.tn]! > 0.05) for (const q of [v[k + C.t1]!, v[k + C.t2]!]) {
      const s = q < 0 ? 1 : -1;
      const w2 = q === v[k + C.t1]! ? 0.28 : 0.6, m = (a: number, b: number, c: number, e: number): P2 => at(mix(a, c, ng), mix(b, e, ng));
      ngan.push([...m(q, 0.02, 0.74, w2 + 0.02), ...m(q - s * 0.05, 0.3, 0.6, w2 + 0.03), ...m(q + s * 0.1, 0.5, 0.42, w2)]);
    }
    return { o, ban, vien, ngan, k };
  }) as [Chan, Chan];
  return { lung, mep, kem, tay, chan, v };
};

/** Nét thuôn hai đầu qua ba điểm. */
export const net = (c: Ctx, p: number[], w: number, dau = 1): void => {
  const n = 10, L: number[] = [], R: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = 1 - t, cx = 2 * p[2]! - (p[0]! + p[4]!) / 2, cy = 2 * p[3]! - (p[1]! + p[5]!) / 2;
    const x = q * q * p[0]! + 2 * q * t * cx + t * t * p[4]!, y = q * q * p[1]! + 2 * q * t * cy + t * t * p[5]!;
    const dx = 2 * q * (cx - p[0]!) + 2 * t * (p[4]! - cx), dy = 2 * q * (cy - p[1]!) + 2 * t * (p[5]! - cy), l = Math.hypot(dx, dy) || 1;
    const r = (w / 2) * (dau > 1 ? Math.sqrt(0.08 + 0.92 * t) : dau ? Math.sqrt(1 - t * 0.92) : 1);
    L.push(x - (dy / l) * r, y + (dx / l) * r); R.unshift(x + (dy / l) * r, y - (dx / l) * r);
  }
  c.beginPath(); c.moveTo(L[0]!, L[1]!); for (let i = 2; i < L.length; i += 2) c.lineTo(L[i]!, L[i + 1]!); for (let i = 0; i < R.length; i += 2) c.lineTo(R[i]!, R[i + 1]!); c.closePath(); c.fill();
};
const banChan = (c: Ctx, q: Chan, v: Khung, mau: Mau): void => {
  c.fillStyle = mau.vien; c.beginPath(); gap(c, q.vien); c.fill();
  c.fillStyle = mau.cam; c.beginPath(); gap(c, q.ban); c.fill();
  c.fillStyle = mau.vien;
  for (const p of q.ngan) net(c, p, 3.7 * clamp(v[q.k + C.tn]!));
};
/** Chân phía xa sẫm hơn một chút để tách khỏi chân gần. */
const sam = (mau: Mau, k: number): Mau => { if (k < 0.02) return mau; const n = parseInt(mau.cam.slice(1), 16), f = 1 - 0.17 * k; return { ...mau, cam: `rgb(${Math.round((n >> 16) * f)},${Math.round(((n >> 8) & 255) * f)},${Math.round((n & 255) * f)})` }; };
const chanSau = (c: Ctx, q: Chan, v: Khung, mau0: Mau): void => {
  const mau = sam(mau0, clamp(v[q.k === K.chanR ? K.xaR : K.xaL]!));
  c.fillStyle = mau.vien; c.beginPath(); baoOng(c, q.o, day); c.fill();
  c.fillStyle = mau.cam; c.beginPath(); baoOng(c, q.o, mong); c.fill();
  banChan(c, q, v, mau);
};
export const veTay = (c: Ctx, q: Tay, v: Khung, mau: Mau, kin = false): void => {
  const f = v[q.k + T.v]!, the = kin ? day : (t: number): number => V * smooth(0.16, 0.5, t + (1 - f)) - 0.7 * f * (1 - smooth(0.16, 0.3, t));
  c.fillStyle = mau.vien; c.beginPath(); baoOng(c, q.o, the); c.fill();
  c.fillStyle = mau.cam; c.beginPath(); baoOng(c, q.o, mong); c.fill();
  nganTay(c, q, mau);
};
/** Hai ngấn ngón tay ở mút bàn tay. */
const nganTay = (c: Ctx, q: Tay, mau: Mau): void => {
  const x = q.o.x[M]!, y = q.o.y[M]!, r = q.o.r[M]!, a = q.cuoi, ca = Math.cos(a), sa = Math.sin(a);
  const at = (u: number, w: number): P2 => [x + (u * ca - w * sa) * r, y + (u * sa + w * ca) * r];
  c.fillStyle = mau.vien;
  const s = Math.cos(a) >= 0 ? 1 : -1;
  for (const w of [-0.05, 0.62]) net(c, [...at(Math.sqrt(1 - w * w) * 1.04, w * s), ...at(0.52, (w + 0.05) * s), ...at(0.12, (w - 0.12) * s)], 2.8);
};

/** Chỉ bàn tay đang ôm mép một món. Phần nằm trên mặt món thì viền kín, phần ngoài mép liền với cẳng tay bên dưới. mat: cắt theo mặt món. */
export const veNgon = (c: Ctx, q: Tay, mau: Mau, mat: (c: Ctx) => void): void => {
  const n = q.o.x.length - 1; let i = n, l = 0; while (i > 1 && l < 9) { l += Math.hypot(q.o.x[i]! - q.o.x[i - 1]!, q.o.y[i]! - q.o.y[i - 1]!); i--; }
  const o: Ong = { x: q.o.x.slice(i), y: q.o.y.slice(i), r: q.o.r.slice(i) }, ho = (t: number): number => V * smooth(0, 0.3, t) - 0.7 * (1 - smooth(0, 0.2, t));
  c.save(); mat(c); c.fillStyle = mau.vien; c.beginPath(); baoOng(c, o, day); c.fill(); c.restore();
  c.fillStyle = mau.vien; c.beginPath(); baoOng(c, o, ho); c.fill();
  c.fillStyle = mau.cam; c.beginPath(); baoOng(c, o, mong); c.fill();
  nganTay(c, q, mau);
};
/** Vẽ thân, tay, chân. giua: vẽ đồ vật nằm giữa thân và tay. */
export const veThan = (c: Ctx, b: Than, mau: Mau, phai: boolean, giua?: (thoVao: () => void) => void): void => {
  const { v } = b, thu = phai ? [1, 0] : [0, 1];
  for (const i of thu) if (v[b.tay[i]!.k + T.z]! < 0.5 && v[b.tay[i]!.k + T.zh]! < 0.5) veTay(c, b.tay[i]!, v, mau, true);
  for (const i of thu) if (v[b.chan[i]!.k + C.z]! < 0.5) chanSau(c, b.chan[i]!, v, mau);
  const chan = thu.map((i) => b.chan[i]!).filter((q) => v[q.k + C.z]! >= 0.5), tay = thu.map((i) => b.tay[i]!).filter((q) => v[q.k + T.z]! >= 0.5 && v[q.k + T.zh]! < 0.5);
  // Viền ngoài của cả khối vẽ một lượt rồi mới tô màu, nên chỗ nối không có nét thừa.
  c.lineJoin = 'round'; c.lineWidth = V * 2; c.strokeStyle = c.fillStyle = mau.vien;
  c.beginPath(); vong(c, b.mep); c.stroke(); c.fill();
  for (const q of chan) { c.beginPath(); baoOng(c, q.o, day); c.fill(); }
  for (const q of tay) { c.beginPath(); baoOng(c, q.o, day); c.fill(); }
  c.fillStyle = mau.cam; c.beginPath(); vong(c, b.mep); c.fill();
  for (const q of tay) { c.beginPath(); baoOng(c, q.o, mong); c.fill(); }
  c.save(); c.beginPath(); vong(c, b.mep); c.clip();
  if (b.kem) { c.fillStyle = mau.kem; c.beginPath(); vong(c, b.kem); c.fill(); }
  if (v[K.tuiN]! > 0.5 && b.kem) {
    const p = [0, 1, 2].flatMap((i) => b.lung.at(v[K.tui + 2 * i]!, v[K.tui + 2 * i + 1]!));
    c.strokeStyle = mau.vien; c.lineWidth = Math.max(0.01, 2.8 * smooth(0.45, 1, v[K.tuiN]!)); c.lineCap = 'round';
    c.beginPath(); c.moveTo(p[0]!, p[1]!); c.quadraticCurveTo(2 * p[2]! - (p[0]! + p[4]!) / 2, 2 * p[3]! - (p[1]! + p[5]!) / 2, p[4]!, p[5]!); c.stroke();
  }
  c.restore();
  for (const q of chan) {
    const f = clamp((v[q.k + C.v]! - 0.25) / 0.75);
    // Nếp đùi: bóng ống lệch về phía trước, nên nét dày ở mép trước và mất dần ở lưng.
    if (f > 0.03) { c.save(); c.beginPath(); vong(c, b.mep); c.clip(); c.translate(V * f * (phai ? 0.9 : -0.9), V * f * 0.4); c.fillStyle = mau.vien; c.beginPath(); baoOng(c, q.o, () => -0.5); c.fill(); c.restore(); }
    c.fillStyle = mau.cam; c.beginPath(); baoOng(c, q.o, mong); c.fill();
  }
  for (const q of chan) banChan(c, q, v, mau);
  // Tay đang thò vào túi nằm sau mép túi, nên vẽ cùng lượt với lòng túi.
  const tho = (q: Tay): boolean => v[q.k === K.tayR ? TUI.vaoR : TUI.vaoL]! > 0.5;
  if (giua) giua(() => { for (const q of tay) if (tho(q)) veTay(c, q, v, mau); });
  for (const q of tay) if (!giua || !tho(q)) veTay(c, q, v, mau);
};
export const HONG_Y = HONG;
export { V as VIEN, TAU as VONG_TRON };
