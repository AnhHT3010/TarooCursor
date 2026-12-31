import type { GocNhin, Mau } from './kieu';
import { NET } from './khung';
import { clamp, mix, RAD, smooth, TAU } from './toan';

/**
 * Lộn nhào về phía người xem: Taroo là một nhóm khối bầu dục trong không gian, quay quanh trục nằm ngang màn hình.
 * Dáng cuộn theo mau/lon-doc.png. Mặt lấy đúng nét của tranh, dán lên khối đầu, nên quay tới đâu cũng đúng phối cảnh.
 * Hệ trục: x sang phải, y lên trên, z về phía người xem; gốc là tâm quả bóng.
 */
type V3 = readonly [number, number, number];
type Ctx = CanvasRenderingContext2D;
interface Khoi { c: V3; a: V3; b: V3; n: V3; r: V3 }
const V = NET;
const cong = (p: V3, q: V3, k = 1): V3 => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
const nhan = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const dv = (p: V3): V3 => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
const tr = (p: V3, q: V3, k: number): V3 => [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)];
/** Khối có trục dài a, mặt phẳng hướng n. */
const khoi = (c: V3, r: V3, a: V3 = [1, 0, 0], n: V3 = [0, 0, 1]): Khoi => { const A = dv(a), B = dv(nhan(n, A)); return { c, a: A, b: B, n: dv(nhan(A, B)), r }; };
const doi = (k: Khoi): Khoi => { const f = (p: V3): V3 => [-p[0], p[1], p[2]]; return { c: f(k.c), a: f(k.a), b: f(k.b), n: f(k.n), r: k.r }; };
const tron = (p: Khoi, q: Khoi, k: number): Khoi => khoi(tr(p.c, q.c, k), tr(p.r, q.r, k), tr(p.a, q.a, k), tr(p.n, q.n, k));

/** Hai đầu của động tác: thu người (0) và cuộn tròn (1). Tay chân tai ghi cho bên phải màn hình. */
const DAU = [khoi([0, 124, 12], [84, 69, 62]), khoi([0, 27, 26], [79, 63, 64])] as const;
const MINH = [khoi([0, -22, 0], [58, 72, 50]), khoi([0, -3, -3], [94, 93, 90])] as const;
const TAI = [khoi([54, 240, 0], [68, 35, 10], [0.2, 0.98, 0], [0, 0, 1]), khoi([77, 43, 32], [57, 25, 9], [0.42, -0.9, -0.04], [0.6, 0.3, 0.74])] as const;
const CHAN = [khoi([42, -78, 16], [40, 21, 40]), khoi([34, -57, 56], [33, 38, 24], [1, 0, 0], [0.1, -0.3, 0.95])] as const;
const TAY = [khoi([18, 20, 46], [13, 17, 12]), khoi([33, -8, 78], [19, 17, 15], [1, 0.1, 0], [0.1, 0.1, 1])] as const;
/** Đuôi: chuỗi điểm x, y, z, nửa bề rộng. */
const DUOI = [
  [[-62, -30, -10, 27], [-86, -20, -14, 28], [-101, -2, -16, 26], [-108, 20, -16, 24], [-106, 41, -16, 20], [-98, 60, -16, 15], [-86, 76, -16, 9]],
  [[14, -66, -46, 24], [30, -46, -62, 27], [32, -18, -74, 26], [22, 10, -78, 23], [4, 30, -74, 19], [-16, 40, -68, 15], [-34, 42, -62, 9]],
] as const;

/** Vẽ quả bóng. phi: góc lộn tới, độ; huong: người đang quay lệch khỏi phía người xem, độ; cuon: 0 thu người .. 1 cuộn tròn; mi: mí mắt. Mặt đất là y = 0. */
export const veLon = (c: Ctx, mau: Mau, S: GocNhin, phi: number, cuon: number, mi: number, huong = 0): void => {
  const u = clamp(cuon), co = Math.cos(phi * RAD), si = Math.sin(phi * RAD), dem = smooth(0, 1, u);
  const ch = Math.cos(huong * RAD), sh = Math.sin(huong * RAD), qy = (p: V3): V3 => { const x = p[0] * ch + p[2] * sh, z = p[2] * ch - p[0] * sh; return [x, p[1] * co - z * si, p[1] * si + z * co]; };
  const xoayTai = (k: Khoi): Khoi => { const g = -huong * (1 - dem) * RAD, a = Math.cos(g), b = Math.sin(g), f = (p: V3): V3 => qy([p[0] * a + p[2] * b, p[1], p[2] * a - p[0] * b]); return { c: qy(k.c), a: f(k.a), b: f(k.b), n: f(k.n), r: k.r }; };
  const xoay = (k: Khoi): Khoi => ({ c: qy(k.c), a: qy(k.a), b: qy(k.b), n: qy(k.n), r: k.r });
  /** Bóng của khối trên màn hình là một hình bầu dục. */
  const bong = (k: Khoi, no = 0): [number, number, number, number, number] => {
    let xx = 0, xy = 0, yy = 0; for (const [e, r] of [[k.a, k.r[0]], [k.b, k.r[1]], [k.n, k.r[2]]] as const) { xx += (e[0] * r) ** 2; xy += e[0] * e[1] * r * r; yy += (e[1] * r) ** 2; }
    const m = (xx + yy) / 2, d = Math.hypot((xx - yy) / 2, xy), g = Math.atan2(2 * xy, xx - yy) / 2;
    return [k.c[0], -k.c[1], Math.sqrt(m + d) + no, Math.sqrt(Math.max(0, m - d)) + no, -g];
  };
  const elip = (e: [number, number, number, number, number]): void => { c.beginPath(); c.ellipse(e[0], e[1], e[2], e[3], e[4], 0, TAU); };
  const to = (k: Khoi, mauTo = mau.cam): void => { c.fillStyle = mau.vien; elip(bong(k, V)); c.fill(); c.fillStyle = mauTo; elip(bong(k)); c.fill(); };
  /** Điểm trên mặt khối, cho bằng toạ độ -1..1 theo hai trục a, b; phần khuất sau được đẩy ra mép. */
  const dat = (k: Khoi, x: number, y: number): [number, number, number] => {
    const r = Math.min(0.999, Math.hypot(x, y)), g = Math.atan2(y, x), z = Math.sqrt(1 - r * r), p = [Math.cos(g) * r, Math.sin(g) * r, z] as const;
    const P = cong(cong(cong([0, 0, 0], k.a, p[0] * k.r[0]), k.b, p[1] * k.r[1]), k.n, p[2] * k.r[2]);
    // Pháp tuyến cho biết điểm quay về phía nào.
    const N = dv(cong(cong(cong([0, 0, 0], k.a, p[0] / k.r[0]), k.b, p[1] / k.r[1]), k.n, p[2] / k.r[2]));
    if (N[2] >= 0) return [k.c[0] + P[0], -(k.c[1] + P[1]), N[2]];
    const e = bong(k), h = Math.atan2(-P[1], P[0]) - e[4], q = 1 / Math.hypot(Math.cos(h) / e[2], Math.sin(h) / e[3]);
    return [k.c[0] + Math.cos(h + e[4]) * q, -k.c[1] + Math.sin(h + e[4]) * q, N[2]];
  };
  const mang = (k: Khoi, p: readonly number[], mauTo: string): void => {
    let thay = false; c.beginPath();
    for (let i = 0; i < p.length; i += 2) { const q = dat(k, p[i]!, p[i + 1]!); if (q[2] > 0) thay = true; c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }
    if (!thay) return; c.closePath(); c.fillStyle = mauTo; c.fill();
  };
  const net = (k: Khoi, p: readonly number[], w: number): void => {
    // p: ba điểm; chia nhỏ rồi chỉ vẽ phần quay về phía người xem.
    c.strokeStyle = mau.vien; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); let noi = false;
    for (let i = 0; i <= 14; i++) { const t = i / 14, s = 1 - t, q = dat(k, s * s * p[0]! + 2 * s * t * p[2]! + t * t * p[4]!, s * s * p[1]! + 2 * s * t * p[3]! + t * t * p[5]!); if (q[2] < 0.04) { noi = false; continue; } c[noi ? 'lineTo' : 'moveTo'](q[0], q[1]); noi = true; }
    c.stroke();
  };
  const trong = (k: Khoi, ve: () => void): void => { c.save(); elip(bong(k)); c.clip(); ve(); c.restore(); };
  const vong = (cx: number, cy: number, rx: number, ry: number): number[] => Array.from({ length: 28 }, (_, i) => i).flatMap((i) => [cx + Math.cos((i / 28) * TAU) * rx, cy + Math.sin((i / 28) * TAU) * ry]);

  const lay = (p: readonly [Khoi, Khoi]): Khoi => xoay(tron(p[0], p[1], dem));
  const dau = lay(DAU), minh = lay(MINH), tai = xoayTai(tron(TAI[0], TAI[1], dem)), taiT = xoayTai(tron(doi(TAI[0]), doi(TAI[1]), dem)), chan = lay(CHAN), tay = lay(TAY), chanT = xoay(doi(tron(CHAN[0], CHAN[1], dem))), tayT = xoay(doi(tron(TAY[0], TAY[1], dem)));
  const duoi = DUOI[0].map((p, i) => { const q = DUOI[1][i]!, k = qy([mix(p[0], q[0], dem), mix(p[1], q[1], dem), mix(p[2], q[2], dem)]); return { c: k, r: mix(p[3], q[3], dem) }; });
  // Điểm thấp nhất luôn chạm đất, nên lăn sát mà không nảy.
  let thap = 0; for (const k of [dau, minh, chan, tay, tai]) { const h = Math.hypot(k.a[1] * k.r[0], k.b[1] * k.r[1], k.n[1] * k.r[2]); thap = Math.min(thap, k.c[1] - h - V); }
  for (const q of duoi) thap = Math.min(thap, q.c[1] - q.r - V);

  /** Mặt: điểm của tranh (nhìn thẳng) thành toạ độ -1..1 trên khối đầu. */
  const D0 = DAU[0], mx = (x: number): number => x / D0.r[0], my = (y: number): number => -(y + 236) / D0.r[1], doiMat = (p: readonly number[]): number[] => p.map((q, i) => (i % 2 ? my(q) : mx(q)));
  const veDau = (): void => {
    to(dau);
    trong(dau, () => {
      mang(dau, doiMat(S.lop.dau.C[2]!), mau.kem);
      for (const m of S.mat) {
        const [cx, cy, rx, ry] = m.con as [number, number, number, number];
        if (mi > 0.8) { net(dau, doiMat([cx - rx * 1.3, cy + 4, cx, cy + ry * 0.9, cx + rx * 1.3, cy + 4]), 3.7); continue; }
        mang(dau, doiMat(m.D), mau.vien); mang(dau, doiMat(m.E), mau.trang);
        mang(dau, vong(mx(cx), my(cy), (rx * m.trong) / D0.r[0], (ry * m.trong) / D0.r[1]), mau.hoPhach); mang(dau, vong(mx(cx), my(cy), rx / D0.r[0], ry / D0.r[1]), mau.vien);
        if (m.sang) mang(dau, vong(mx(m.sang[0]!), my(m.sang[1]!), m.sang[2]! / D0.r[0], m.sang[2]! / D0.r[1]), mau.trang);
      }
      const [n, a, b] = [S.moc.mui!, S.moc.k1!, S.moc.k2!];
      mang(dau, vong(mx(n[0]!), my(n[1]!), 10 / D0.r[0], 6.2 / D0.r[1]), mau.vien);
      net(dau, doiMat([a[0]!, a[1]!, (a[0]! + b[0]!) / 2, a[1]! + 15, b[0]!, b[1]!]), 3);
      for (const l of S.lop.dau.L.slice(2, 4)) mang(dau, doiMat(l), mau.vien);
      // Chùm tóc giữa trán.
      for (const p of [[-16, -286, -6, -306, 16, -298], [16, -298, 4, -296, 1, -287], [14, -291, 20, -284, 6, -276]]) net(dau, doiMat(p), 3);
    });
  };
  const ngan = (k: Khoi, y0: number, y1: number, x: number): void => { for (const s of [-x, x]) net(k, [s, y0, s * 1.12, (y0 + y1) / 2, s, y1], 3); };
  
  const viec: { z: number; ve: () => void }[] = [
    { z: minh.c[2], ve: () => { to(minh); trong(minh, () => mang(minh, vong(0, mix(-0.05, -0.3, dem), mix(0.52, 0.42, dem), mix(0.8, 0.6, dem)), mau.kem)); } },
    { z: dau.c[2] + 4, ve: veDau },
    { z: tai.c[2] + tai.n[2] * 22 + 6 - (1 - dem) * 60, ve: () => { for (const k of [tai, taiT]) { to(k); if (k.n[2] > 0) { c.save(); elip(bong(k)); c.clip(); const p: Khoi = { ...k, c: cong(cong(k.c, k.a, -4), k.n, 6), r: [k.r[0] * 0.84, k.r[1] * 0.72, 0.01] }; c.fillStyle = mau.kem; elip(bong(p)); c.fill(); c.restore(); } } } },
    { z: chan.c[2] + 34, ve: () => { for (const k of chan.c[2] < chanT.c[2] ? [chan, chanT] : [chanT, chan]) { to(k); trong(k, () => ngan(k, mix(-0.05, -0.42, dem), mix(-0.75, -0.86, dem), 0.3)); } } },
    { z: tay.c[2] + 30, ve: () => { for (const k of tay.c[2] < tayT.c[2] ? [tay, tayT] : [tayT, tay]) { to(k); trong(k, () => ngan(k, -0.2, -0.86, 0.32)); } } },
    { z: duoi.reduce((s, q) => s + q.c[2], 0) / duoi.length - 4, ve: () => { const n = 36, ve = (no: number): void => { c.beginPath(); for (let i = 0; i <= n; i++) { const t = (i / n) * (duoi.length - 1), j = Math.min(duoi.length - 2, Math.floor(t)), k = t - j, a = duoi[Math.max(0, j - 1)]!, p = duoi[j]!, q = duoi[j + 1]!, b = duoi[Math.min(duoi.length - 1, j + 2)]!, cr = (s: 0 | 1): number => 0.5 * (2 * p.c[s] + (q.c[s] - a.c[s]) * k + (2 * a.c[s] - 5 * p.c[s] + 4 * q.c[s] - b.c[s]) * k * k + (3 * p.c[s] - a.c[s] - 3 * q.c[s] + b.c[s]) * k ** 3), x = cr(0), y = -cr(1), r = mix(p.r, q.r, k) + no; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }; c.fillStyle = mau.vien; ve(V); c.fillStyle = mau.cam; ve(0); } },
  ];
  c.save(); c.translate(0, thap);
  for (const q of viec.sort((a, b) => a.z - b.z)) q.ve();
  c.restore();
};
