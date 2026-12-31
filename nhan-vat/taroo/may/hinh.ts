import type { Dir, GocNhin, HuongDau, LayerName, Pose, Tranh } from './kieu';
import { veHieu, veMon } from './do-vat';
import type { HieuUng } from './dong-tac';
import { DAI, dungHuong, HONG, K, NET, T, type Khung, TUI } from './khung';
import { veLon } from './lon';
import { net, ongDuoi, tinhThan, veDuoiOm, veOng, veOngTron, veRuot, veTay, veNgon, veThan } from './than';
import { choCam, datMon, giuaMieng, heTheoMon, veTui, type Giu, type MonVe, nuaCo } from './tui';
import { clamp, mix, RAD, smooth, TAU, tps, wrap180 } from './toan';

/**
 * Hình của linh vật: đường cong đo thẳng từ tranh, gắn vào xương bằng trọng số trơn, và uốn giữa hai hướng kề nhau.
 * Không có hình nào được vẽ ước lượng: ở tư thế nghỉ, mỗi hướng ra đúng đường bao của tranh.
 */
export const DIRS: readonly Dir[] = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'];
export const REST: Readonly<Pose> = { tho: 0, nghieng: 0, dauX: 0, dauY: 0, dauNghieng: 0, matX: 0, matY: 0, taiT: 0, taiP: 0, duoi: 0, mi: 0, ngoX: 0, ngoY: 0 };
/** Chiều cao đứng trong tranh, px. */
export const ART_H = 440;
/** Các góc của đầu trên vòng quay, vị trí tính bằng bước 45°. */
const VONG_DAU: readonly (readonly [HuongDau, number])[] = [['E', 0], ['ENE', 0.5], ['NE', 1], ['N', 2], ['NW', 3], ['WNW', 3.5], ['W', 4], ['WSW', 4.5], ['SW', 5], ['S', 6], ['SE', 7], ['ESE', 7.5]];
interface Doan { a: HuongDau; b: HuongDau; u: number }
/** Nhìn từ sau thì đuôi nằm trước thân. */
const BACK = new Set<HuongDau>(['N', 'NE', 'NW']);
const V = NET;
/** Tranh có nét dày 6 px. Mảng nâu ngoài co vào, mảng màu và lòng trắng nở ra, để nét còn đúng NET mà bóng và các mốc không đổi. */
const CO_NET = { D: -1.3, L: 0.7, E: 0.6 } as const;
/** Dời một đường khép kín về phía ngoài d px. phia: dấu diện tích của các đường có ruột nằm bên trong. */
const doiMep = (p: number[], d: number, phia: number): number[] => {
  const n = p.length / 2, o: number[] = [], g = (i: number, k: 0 | 1): number => p[((i + n) % n) * 2 + k]!;
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0; for (const j of [i, i + 1]) { const dx = g(j, 0) - g(j - 1, 0), dy = g(j, 1) - g(j - 1, 1), l = Math.hypot(dx, dy) || 1; x += dy / l; y -= dx / l; }
    const l = Math.max(1.2, Math.hypot(x, y)); o.push(g(i, 0) + (x / l) * d * phia, g(i, 1) + (y / l) * d * phia);
  }
  return o;
};
const dien = (p: number[]): number => { let s = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j]! * p[i + 1]! - p[i]! * p[j + 1]!; return s; };
/** Trục của đuôi lúc ngủ, đo từ ô 3 của mau/dong-tac-1.png: từ hông sau vòng xuống, ôm phía trước, chóp nằm cạnh tay. Ghi cho phía phải. */
const OM_NGU: readonly (readonly [number, number, number])[] = [[-139, -124, 42], [-162, -98, 43], [-163, -64, 41], [-137, -38, 36], [-105, -33, 31], [-80, -32, 28], [-58, -30, 22], [-42, -28, 14]];
/** Chưa ôm xong thì đuôi còn gập gắt: vẽ bằng hình tròn ghép để viền không đứt, không lọt nét vào giữa người. */
const OM_XONG = 0.8;
/** Hai nét trong của dáng ngủ: đùi, và chỗ đuôi tách khỏi hông. Cũng đo từ ô 3. */
const NEP_NGU = [[-123, -138, -76, -122, -65, -66], [-162, -106, -150, -81, -92, -73]];

type Kind = 'D' | 'L' | 'C' | 'E' | 'M' | 'iris' | 'con' | 'sang' | 'xuong';
interface Path { kind: Kind; a: number; b: number; eye: number }
interface Layer {
  dir: HuongDau; name: LayerName;
  pts: Float32Array; paths: Path[];
  /** Trọng số: đầu [mặt, taiT, taiP]; thân [cao, ngang]; đuôi [t]. */
  w: Float32Array;
  /** Trọng số tai khi ngả mạnh: xoay gần như cứng từ gốc. */
  cung: Float32Array;
  be: number[];
  out: Float32Array;
  /** Độ dời khi quay sang từng hướng kề. */
  to: Map<HuongDau, Float32Array>;
  axis: number[]; ear: { x: number; y: number; ux: number; uy: number; L: number }[];
  may: May[];
}
interface May { a: number; b: number; x: number; y: number; s: number }

const kinds = (p: Path[], k: Kind): Path[] => p.filter((q) => q.kind === k);
const ellipse = (cx: number, cy: number, rx: number, ry: number, n = 28): number[] => {
  const o: number[] = [];
  for (let i = 0; i < n; i++) o.push(cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry);
  return o;
};

/** Lông mày: mảng nhỏ nằm ngay trên mắt. s: chiều cụp xuống phía đuôi mày. */
const timMay = (paths: Path[], pts: Float32Array, g: GocNhin): May[] => {
  const r: May[] = [], tx = g.mat.map((e) => e.con[0]!);
  for (const q of paths) if (q.kind === 'L' || q.kind === 'D') {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = q.a; i < q.b; i++) { x0 = Math.min(x0, pts[2 * i]!); x1 = Math.max(x1, pts[2 * i]!); y0 = Math.min(y0, pts[2 * i + 1]!); y1 = Math.max(y1, pts[2 * i + 1]!); }
    const x = (x0 + x1) / 2, y = (y0 + y1) / 2, k = g.mat.findIndex((e) => Math.abs(e.con[0]! - x) < 26 && e.con[1]! - y > 18 && e.con[1]! - y < 62);
    if (k < 0 || x1 - x0 > 62 || y1 - y0 > 34 || x1 - x0 < 10) continue;
    const s = tx.length > 1 ? (tx[k]! < (tx[0]! + tx[1]!) / 2 ? -1 : 1) : g.mat[0]!.con[0]! > g.vong.dau[0]! / 2 + g.vong.dau[140]! / 2 ? -1 : 1;
    r.push({ a: q.a, b: q.b, x, y, s });
  }
  return r;
};
/** Chỗ đổi nét của đầu trong từng chặng quay, chọn bằng mắt ở nơi hai hình giống nhau nhất. */
const DOI_NET: Partial<Record<string, number>> = { 'W-WSW': 0.3, 'WSW-SW': 0.45, 'SW-S': 0.35, 'S-SE': 0.7, 'SE-ESE': 0.6, 'ESE-E': 0.7 };
const doiNet = (s: { a: HuongDau; b: HuongDau }): number => DOI_NET[`${s.a}-${s.b}`] ?? 0.5;
export class Figure {
  private layers = {} as Record<HuongDau, Record<LayerName, Layer>>;
  private neck = {} as Record<HuongDau, number>;
  constructor(private tranh: Tranh) {
    for (const [d] of VONG_DAU) {
      const g = tranh.goc[d], v = g.vong.dau;
      this.neck[d] = (v[1]! + v[v.length - 13]!) / 2;
      const l = { dau: this.build(d, g, 'dau') } as Record<LayerName, Layer>;
      // Góc giữa chỉ có đầu; thân và đuôi đã nối liền nhờ khung.
      if (g.lop.than) { l.than = this.build(d, g, 'than'); l.duoi = this.build(d, g, 'duoi'); }
      this.layers[d] = l;
    }
  }

  private build(dir: HuongDau, g: GocNhin, name: LayerName): Layer {
    const buf: number[] = [], paths: Path[] = [], v = g.vong[name]!;
    const push = (kind: Kind, p: number[], eye = -1): void => { paths.push({ kind, a: buf.length / 2, b: (buf.length + p.length) / 2, eye }); for (const q of p) buf.push(q); };
    const phia = Math.sign(g.lop[name]!.D.map(dien).reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a)));
    for (const k of ['D', 'L', 'C'] as const) for (const p of g.lop[name]![k]) push(k, k === 'C' ? p : doiMep(p, CO_NET[k], phia));
    // Mốc thứ i trên vòng bao (mỗi đoạn giữa hai mốc có 7 điểm).
    const phiaE = (p: number[]): number => Math.sign(dien(p));
    const m = (i: number): [number, number] => [v[i * 14]!, v[i * 14 + 1]!];
    const mid = (a: [number, number], b: [number, number], k = 0.5): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    const axis: number[] = [];
    const ear: Layer['ear'] = [];
    if (name === 'dau') {
      g.mat.forEach((e, i) => {
        const [cx, cy, rx, ry] = e.con as [number, number, number, number];
        push('E', doiMep(e.E, CO_NET.E, phiaE(e.E)), i); push('M', e.D, i);
        push('iris', ellipse(cx, cy, rx * e.trong, ry * e.trong), i); push('con', ellipse(cx, cy, rx, ry), i);
        if (e.sang) push('sang', ellipse(e.sang[0]!, e.sang[1]!, e.sang[2]!, e.sang[2]!, 18), i);
      });
      const base = mid(m(0), m(10)), top = mid(m(3), m(7));
      push('xuong', [...base, ...mid(base, top, 0.45), ...top]);
      for (const [b0, tip, b1] of [[3, 4, 5], [7, 6, 5]] as const) {
        const b = mid(m(b0), m(b1)), t = m(tip), L = Math.hypot(t[0] - b[0], t[1] - b[1]);
        ear.push({ x: b[0], y: b[1], ux: (t[0] - b[0]) / L, uy: (t[1] - b[1]) / L, L });
        push('xuong', [...b, ...mid(b, t, 0.33), ...mid(b, t, 0.66), ...mid(b, t, 0.95)]);
      }
    } else if (name === 'than') {
      const nk = mid(m(0), m(13)), hip = mid(m(3), m(10)), hang = mid(m(4), m(9));
      push('xuong', [...nk, ...mid(nk, hip, 0.5), ...hip, ...hang]);
      const arm = (s: number, e: number, h: number[] | undefined): void => { if (h) push('xuong', [...mid(m(s), nk, 0.35), ...mid(m(e), nk, 0.18), h[0]!, h[1]!]); };
      arm(0, 1, g.moc.t1); arm(13, 12, g.moc.t2);
      for (const [h, t, f, b] of [[3, 4, 5, 6], [10, 9, 8, 7]] as const) push('xuong', [...mid(m(h), hip, 0.45), ...mid(m(t), hang, 0.35), ...mid(mid(m(f), m(b)), hang, 0.3)]);
    } else {
      for (let i = 0; i <= 14; i++) axis.push((v[i * 2]! + v[(28 - i) * 2]!) / 2, (v[i * 2 + 1]! + v[(28 - i) * 2 + 1]!) / 2);
      push('xuong', [0, 3, 6, 9, 12, 14].flatMap((i) => [axis[i * 2]!, axis[i * 2 + 1]!]));
    }
    const pts = new Float32Array(buf), n = pts.length / 2, w = new Float32Array(n * 3), cung = new Float32Array(name === 'dau' ? n * 2 : 0);
    const cx = (m(1)[0] + m(name === 'dau' ? 9 : 1)[0]) / 2;
    for (let i = 0; i < n; i++) {
      const x = pts[2 * i]!, y = pts[2 * i + 1]!;
      if (name === 'dau') {
        const bot = m(0)[1], rx = Math.abs(m(9)[0] - m(1)[0]) / 2, ry = 72, cy = bot - 68;
        const r = Math.hypot((x - cx) / rx, (y - cy) / ry);
        w[3 * i] = r < 1 ? (1 - r * r) ** 0.8 : 0;
        const q = ear.map((e) => {
          const px = x - e.x, py = y - e.y, t = (px * e.ux + py * e.uy) / e.L, s = Math.abs(px * e.uy - py * e.ux);
          return { t, d: s * s + 9 };
        });
        // Ở chóp thì mỗi điểm thuộc hẳn về một tai; ở gốc thì chia mềm cho khỏi rách.
        const a = q[0]!, b = q[1]!, mu = 1 + 2 * smooth(0.12, 0.5, Math.max(a.t, b.t)), k = b.d ** mu / (a.d ** mu + b.d ** mu);
        w[3 * i + 1] = smooth(-0.05, 1, a.t) * k; w[3 * i + 2] = smooth(-0.05, 1, b.t) * (1 - k);
        cung[2 * i] = smooth(-0.08, 0.34, a.t) * k; cung[2 * i + 1] = smooth(-0.08, 0.34, b.t) * (1 - k);
      } else if (name === 'than') {
        const yn = m(0)[1], yh = m(4)[1];
        w[3 * i] = smooth(yh + 14, yn, y);
        w[3 * i + 1] = w[3 * i]! * (1 - smooth(yn + 60, yn + 10, y));
      } else {
        let best = 1e9, bt = 0;
        for (let j = 0; j < 14; j++) {
          const ax = axis[2 * j]!, ay = axis[2 * j + 1]!, dx = axis[2 * j + 2]! - ax, dy = axis[2 * j + 3]! - ay;
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
          if (d < best) { best = d; bt = (j + t) / 14; }
        }
        w[3 * i] = bt;
      }
    }
    // Bề rộng đuôi: nửa khoảng cách hai mép, trừ viền.
    const be = name === 'duoi' ? axis.filter((_, i) => i % 2 === 0).map((_, i) => Math.max(5, Math.hypot(v[i * 2]! - v[(28 - i) * 2]!, v[i * 2 + 1]! - v[(28 - i) * 2 + 1]!) / 2 - 6)) : [];
    return { dir, name, pts, paths, w, cung, be, may: name === 'dau' ? timMay(paths, pts, g) : [], out: new Float32Array(pts.length), to: new Map(), axis, ear };
  }

  /** Độ dời đưa hình của hướng này về đúng bóng của hướng kề. Tính một lần rồi nhớ. */
  private delta(l: Layer, other: HuongDau): Float32Array {
    const got = l.to.get(other);
    if (got) return got;
    const A = this.tranh.goc[l.dir], B = this.tranh.goc[other], src = A.vong[l.name]!.slice(), dst = B.vong[l.name]!.slice();
    const o = new Float32Array(l.pts.length);
    if (l.name !== 'duoi') for (const k of Object.keys(A.moc)) {
      const head = !['t1', 't2', 'tui', 'hang'].includes(k);
      if (B.moc[k] && head === (l.name === 'dau')) { src.push(...A.moc[k]!); dst.push(...B.moc[k]!); }
    }
    // Ghép cả vành mắt và con ngươi: tám điểm quanh mắt theo cùng một góc nhìn từ tâm.
    if (l.name === 'dau') for (const m of A.mat) {
      const n = B.mat.find((q) => q.id === m.id);
      if (!n) continue;
      const quanh = (e: typeof m): number[] => {
        const [cx, cy] = e.con as [number, number], o2 = [cx, cy], P = e.D, x0 = (Math.min(...P.filter((_, i) => i % 2 === 0)) + Math.max(...P.filter((_, i) => i % 2 === 0))) / 2, y0 = (Math.min(...P.filter((_, i) => i % 2)) + Math.max(...P.filter((_, i) => i % 2))) / 2;
        for (let i = 0; i < 8; i++) {
          let b = -1e9, bx = 0, by = 0; const u = Math.cos((i / 8) * TAU), w = Math.sin((i / 8) * TAU);
          for (let j = 0; j < P.length; j += 2) { const px = P[j]! - x0, py = P[j + 1]! - y0, r = px * u + py * w - Math.abs(px * w - py * u) * 3; if (r > b) { b = r; bx = P[j]!; by = P[j + 1]!; } }
          o2.push(bx, by);
        }
        return o2;
      };
      src.push(...quanh(m)); dst.push(...quanh(n));
    }
    const f = tps(src, dst, 40);
    for (let i = 0; i < o.length; i += 2) { const [x, y] = f(l.pts[i]!, l.pts[i + 1]!); o[i] = x; o[i + 1] = y; }
    // Giữ độ dày nét: hai mép của cùng một nét phải dời như nhau. Mép trong theo mép ngoài gần nhất, hai mảng kề nhau thì lấy trung bình.
    const raw = o.slice(), D = kinds(l.paths, 'D'), L = kinds(l.paths, 'L');
    const close = (i: number, ps: Path[]): [number, number] => {
      let b = 1e9, bj = -1;
      for (const p of ps) for (let j = p.a; j < p.b; j++) { const d = (l.pts[2 * j]! - l.pts[2 * i]!) ** 2 + (l.pts[2 * j + 1]! - l.pts[2 * i + 1]!) ** 2; if (d < b) { b = d; bj = j; } }
      return [Math.sqrt(b), bj];
    };
    for (const q of L) for (let i = q.a; i < q.b; i++) {
      const [d, j] = close(i, D), [e, k] = close(i, L.filter((r) => r !== q)), w = 1 - smooth(8, 15, d), z = 0.5 * (1 - smooth(8, 14, e));
      for (let c = 0; c < 2; c++) {
        let v = raw[2 * i + c]!;
        if (k >= 0) v = mix(v, raw[2 * k + c]!, z);
        o[2 * i + c] = mix(v, raw[2 * j + c]!, w);
      }
    }
    // Vuốt phần bù dọc theo đường để nét không gợn.
    for (const q of L) {
      const n = q.b - q.a, len = (a: number, b: number): number => Math.hypot(l.pts[2 * a]! - l.pts[2 * b]!, l.pts[2 * a + 1]! - l.pts[2 * b + 1]!);
      const fix = new Float32Array(n * 2);
      for (let i = 0; i < n * 2; i++) fix[i] = o[2 * q.a + i]! - raw[2 * q.a + i]!;
      for (let i = 0; i < n; i++) {
        let sx = fix[2 * i]!, sy = fix[2 * i + 1]!, sw = 1;
        for (const dir of [1, -1]) for (let j = 1, r = 0; j < n / 2; j++) {
          const a = q.a + ((i + dir * j + n * 2) % n), b = q.a + ((i + dir * (j - 1) + n * 2) % n);
          const st = len(a, b); r += st; if (r > 14) break;
          const w = Math.exp(-r * r / 50) * Math.min(1.5, st); sx += fix[2 * (a - q.a)]! * w; sy += fix[2 * (a - q.a) + 1]! * w; sw += w;
        }
        o[2 * (q.a + i)] = raw[2 * (q.a + i)]! + sx / sw; o[2 * (q.a + i) + 1] = raw[2 * (q.a + i) + 1]! + sy / sw;
      }
    }
    // Chùm tóc, mũi, nét miệng là chi tiết nhỏ: dời nguyên cụm theo vùng quanh nó, không để bị kéo bẹt.
    if (l.name === 'dau') {
      const R = 62, tho = o.slice(), N = Math.min(...l.paths.filter((q) => q.eye >= 0).map((q) => q.a), o.length / 2);
      for (let i = 0; i < N; i++) {
        const x = l.pts[2 * i]!, y = l.pts[2 * i + 1]!; let sx = 0, sy = 0, sw = 0;
        for (let j = 0; j < N; j += 2) {
          const d = ((l.pts[2 * j]! - x) ** 2 + (l.pts[2 * j + 1]! - y) ** 2) / (R * R); if (d >= 1) continue;
          const w = (1 - d) ** 2; sx += tho[2 * j]! * w; sy += tho[2 * j + 1]! * w; sw += w;
        }
        // Viền sát mắt phải đi theo mắt.
        const k = Math.min(1, ...A.mat.map((m) => smooth(1.35, 2, Math.hypot((x - m.con[0]!) / m.con[2]!, (y - m.con[1]!) / m.con[3]!))));
        if (sw) { o[2 * i] = mix(o[2 * i]!, sx / sw, k); o[2 * i + 1] = mix(o[2 * i + 1]!, sy / sw, k); }
      }
    }
    // Tai không được cong vẹo khi quay: thay độ dời của mỗi tai bằng phép nghiêng, xoay, co đều gần nhất với nó.
    if (l.name === 'dau') for (let j = 0; j < 2; j++) {
      const N = Math.min(...l.paths.filter((q) => q.eye >= 0).map((q) => q.a), o.length / 2), M = new Float64Array(9), X = new Float64Array(3), Y = new Float64Array(3), e = l.ear[j]!;
      const hang = (i: number): [number, number, number] => [(l.pts[2 * i]! - e.x) / e.L, (l.pts[2 * i + 1]! - e.y) / e.L, 1];
      for (let i = 0; i < N; i++) { const w = l.cung[2 * i + j]! ** 2; if (!w) continue; const h = hang(i); for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[3 * a + b] = M[3 * a + b]! + w * h[a]! * h[b]!; X[a] = X[a]! + w * h[a]! * o[2 * i]!; Y[a] = Y[a]! + w * h[a]! * o[2 * i + 1]!; } }
      const [a, b, c, , d, f2, , , g2] = M as unknown as number[], det = a! * (d! * g2! - f2! * f2!) - b! * (b! * g2! - f2! * c!) + c! * (b! * f2! - d! * c!); if (Math.abs(det) < 1e-6) continue;
      const giai = (r: Float64Array): number[] => [(r[0]! * (d! * g2! - f2! * f2!) - b! * (r[1]! * g2! - f2! * r[2]!) + c! * (r[1]! * f2! - d! * r[2]!)) / det, (a! * (r[1]! * g2! - f2! * r[2]!) - r[0]! * (b! * g2! - f2! * c!) + c! * (b! * r[2]! - r[1]! * c!)) / det, (a! * (d! * r[2]! - r[1]! * f2!) - b! * (b! * r[2]! - r[1]! * c!) + r[0]! * (b! * f2! - d! * c!)) / det];
      const A2 = giai(X), B2 = giai(Y);
      for (let i = 0; i < N; i++) { const k = 0.7 * smooth(0, 1, l.w[3 * i + 1 + j]! * 1.7); if (!k) continue; const h = hang(i); o[2 * i] = mix(o[2 * i]!, A2[0]! * h[0] + A2[1]! * h[1] + A2[2]!, k); o[2 * i + 1] = mix(o[2 * i + 1]!, B2[0]! * h[0] + B2[1]! * h[1] + B2[2]!, k); }
    }
    l.to.set(other, o);
    return o;
  }
  /** Tính sẵn mọi phép uốn, chia nhỏ để không khựng trang. */
  *warm(): Generator<void> {
    const n = VONG_DAU.length;
    for (let i = 0; i < n; i++) for (const s of [1, n - 1]) { this.delta(this.layers[VONG_DAU[i]![0]].dau, VONG_DAU[(i + s) % n]![0]); yield; }
    for (let i = 0; i < 8; i++) for (const s of [1, 7]) { const a = DIRS[i]!, b = DIRS[(i + s) % 8]!; for (const k of ['than', 'duoi'] as const) if (k === 'than' || !this.flips(a, b)) { this.delta(this.layers[a][k], b); yield; } }
  }

  private skin(l: Layer, p: Pose, other: HuongDau | null, u: number, neckY: number): Float32Array {
    const { pts, w, out } = l, n = pts.length / 2;
    const flip = l.name === 'duoi' && !!other && this.flips(l.dir, other);
    const dl = other && !flip ? this.delta(l, other) : null, sx = flip ? Math.max(0.24, Math.cos(u * Math.PI)) : 1;
    const lift = -p.tho * 2.1;
    if (l.name === 'dau') {
      const c = Math.cos(p.dauNghieng * RAD), s = Math.sin(p.dauNghieng * RAD), ny = this.neck[l.dir];
      const rot = l.ear.map((e, i) => ({ e, a: (i ? p.taiP : p.taiT) * RAD }));
      const buon = p.buon ?? 0;
      for (let i = 0; i < n; i++) {
        let x = pts[2 * i]!, y = pts[2 * i + 1]!, dx = 0, dy = 0;
        if (buon) for (const b of l.may) if (i >= b.a && i < b.b) { const a = b.s * 0.42 * buon, bx = x - b.x, by = y - b.y; x = b.x + bx * Math.cos(a) - by * Math.sin(a); y = b.y + bx * Math.sin(a) + by * Math.cos(a) + 3 * buon; }
        // Dỗi: tai rũ mềm, càng ra chóp càng gập nhiều; các dáng khác gập từ gốc.
        const kt = rot.map((r, j) => mix(w[3 * i + 1 + j]!, l.cung[2 * i + j]!, clamp((Math.abs(r.a) / RAD - 10) / 20) * (1 - buon))), tong = Math.max(1, kt[0]! + kt[1]!);
        for (let j = 0; j < 2; j++) {
          const r = rot[j]!, k = kt[j]! / tong;
          if (k < 1e-4 || !r.a) continue;
          const a = r.a * k, ca = Math.cos(a) - 1, sa = Math.sin(a), px = x - r.e.x, py = y - r.e.y;
          dx += px * ca - py * sa; dy += px * sa + py * ca;
        }
        const f = w[3 * i]!;
        x += dx + p.matX * f; y += dy + p.matY * f;
        if (dl) { x += dl[2 * i]! * u; y += dl[2 * i + 1]! * u; }
        const nyu = dl ? ny + (this.neck[other!] - ny) * u : ny, ry = y - nyu;
        out[2 * i] = x * c - ry * s + p.dauX + p.nghieng; out[2 * i + 1] = x * s + ry * c + neckY + p.dauY + lift;
      }
    } else if (l.name === 'than') {
      for (let i = 0; i < n; i++) {
        let x = pts[2 * i]!, y = pts[2 * i + 1]!;
        if (dl) { x += dl[2 * i]! * u; y += dl[2 * i + 1]! * u; }
        const h = w[3 * i]!;
        out[2 * i] = x * (1 + p.tho * 0.016 * w[3 * i + 1]!) + p.nghieng * h; out[2 * i + 1] = y + lift * h;
      }
    } else {
      // Uốn dọc trục: càng ra chóp càng quay nhiều, đuôi cong đều chứ không gãy khúc.
      const ax = l.axis, m = 14, X = new Float32Array(m + 1), Y = new Float32Array(m + 1), T = new Float32Array(m + 1);
      X[0] = ax[0]!; Y[0] = ax[1]!;
      const g = (t: number): number => p.duoi * RAD * t * t * (1.6 - 0.6 * t) + (p.cuon ?? 0) * RAD * t;
      for (let j = 0; j < m; j++) {
        T[j] = g(j / m);
        const a = g((j + 0.5) / m), dx = ax[2 * j + 2]! - ax[2 * j]!, dy = ax[2 * j + 3]! - ax[2 * j + 1]!;
        X[j + 1] = X[j]! + dx * Math.cos(a) - dy * Math.sin(a); Y[j + 1] = Y[j]! + dx * Math.sin(a) + dy * Math.cos(a);
      }
      T[m] = g(1);
      for (let i = 0; i < n; i++) {
        const q = w[3 * i]! * m, j = Math.min(m - 1, Math.floor(q)), k = q - j, a = mix(T[j]!, T[j + 1]!, k), ca = Math.cos(a), sa = Math.sin(a);
        const px = pts[2 * i]! - mix(ax[2 * j]!, ax[2 * j + 2]!, k), py = pts[2 * i + 1]! - mix(ax[2 * j + 1]!, ax[2 * j + 3]!, k);
        let x = mix(X[j]!, X[j + 1]!, k) + px * ca - py * sa, y = mix(Y[j]!, Y[j + 1]!, k) + px * sa + py * ca;
        if (dl) { x += dl[2 * i]! * u; y += dl[2 * i + 1]! * u; }
        out[2 * i] = x * sx; out[2 * i + 1] = y;
      }
    }
    return out;
  }
  /** Trục đuôi lúc đổi bên: từng đốt xoay qua phía dưới, chóp trễ hơn gốc, và ngắn lại vì đuôi đang chĩa về phía người xem. */
  private vungDuoi(a: number[], b: number[], u: number): number[] {
    const n = a.length / 2 - 1, o = [mix(a[0]!, b[0]!, u), mix(a[1]!, b[1]!, u)];
    const goc = (p: number[]): number[] => { const g: number[] = []; for (let j = 0; j < n; j++) { const r = Math.atan2(p[2 * j + 3]! - p[2 * j + 1]!, p[2 * j + 2]! - p[2 * j]!); g.push(j ? g[j - 1]! + wrap180((r - g[j - 1]!) / RAD) * RAD : r); } return g; };
    const A = goc(a), B = goc(b), xuong = Math.PI / 2, dua = (g: number[]): number[] => { const d = Math.round((g[0]! - xuong) / TAU) * TAU; return g.map((q) => q - d); };
    const P = dua(A), Q = dua(B), thu = Math.sin(clamp(u) * Math.PI), thang = 1 - thu ** 0.7;
    for (let j = 0; j < n; j++) {
      const la = Math.hypot(a[2 * j + 2]! - a[2 * j]!, a[2 * j + 3]! - a[2 * j + 1]!), lb = Math.hypot(b[2 * j + 2]! - b[2 * j]!, b[2 * j + 3]! - b[2 * j + 1]!);
      const tre = (j / n) * 0.16, k = smooth(tre, tre + 0.84, u), g = mix(mix(P[0]!, P[j]!, thang), mix(Q[0]!, Q[j]!, thang), k), l = mix(la, lb, k) * (1 - 0.8 * thu);
      o.push(o[2 * j]! + Math.cos(g) * l, o[2 * j + 1]! + Math.sin(g) * l);
    }
    return o;
  }
  /** Đuôi đổi bên giữa S-SW và giữa NE-N. */
  private flips(a: HuongDau, b: HuongDau): boolean { const k = [a, b].sort().join(); return k === 'S,SW' || k === 'N,NE'; }

  private paint(c: CanvasRenderingContext2D, l: Layer, o: Float32Array, p: Pose, morph: boolean): void {
    const { mau } = this.tranh;
    const trace = (q: Path): void => {
      c.moveTo(o[2 * q.a]!, o[2 * q.a + 1]!);
      for (let i = q.a + 1; i < q.b; i++) c.lineTo(o[2 * i]!, o[2 * i + 1]!);
      c.closePath();
    };
    const all = (k: Kind): void => { c.beginPath(); for (const q of l.paths) if (q.kind === k) trace(q); };
    all('D'); c.fillStyle = mau.vien; c.fill();
    // Mảng màu không bao giờ tràn ra ngoài viền, kể cả lúc đang uốn mạnh.
    c.save(); if (morph) { all('D'); c.clip(); } all('L'); c.clip('evenodd');
    all('L'); c.fillStyle = mau.cam; c.fill('evenodd');
    if (l.name !== 'duoi') { all('C'); c.fillStyle = mau.kem; c.fill('evenodd'); }
    c.restore();
    if (l.name !== 'dau') return;
    for (const E of kinds(l.paths, 'E')) {
      const pick = (k: Kind): Path | undefined => l.paths.find((q) => q.kind === k && q.eye === E.eye);
      const con = pick('con')!, sang = pick('sang'), rx = (o[2 * con.a]! - o[2 * (con.a + 14)]!) / 2;
      c.save(); c.beginPath(); trace(E); c.fillStyle = mau.trang; c.fill(); c.clip();
      c.translate(p.ngoX * rx * 0.34, p.ngoY * rx * 0.3);
      c.beginPath(); trace(pick('iris')!); c.fillStyle = mau.hoPhach; c.fill();
      c.restore();
      // Con ngươi cắt theo cả viền mắt, nhờ vậy chỗ nó chạm viền không lộ sợi sáng.
      c.save(); c.beginPath(); trace(pick('M')!); c.clip();
      c.translate(p.ngoX * rx * 0.34, p.ngoY * rx * 0.3);
      c.beginPath(); trace(con); c.fillStyle = mau.vien; c.fill();
      if (sang) { c.beginPath(); trace(sang); c.fillStyle = mau.trang; c.fill(); }
      c.restore();
      if ((p.xoay ?? 0) <= 0.05 && p.mi <= 0.02) continue;
      // Mí và da che mắt nằm gọn trong mặt; viền mặt cạnh mắt vẽ lại sau cùng nên luôn liền nét.
      c.save(); all('D'); c.clip();
      if ((p.xoay ?? 0) > 0.05) this.xoay(c, o, E, pick('M')!, kinds(l.paths, 'C'), p.xoay!, p.pha ?? 0);
      else this.lid(c, o, E, pick('M')!, kinds(l.paths, 'C'), p.mi, p.vui ?? 0);
      const M = pick('M')!; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = M.a; i < M.b; i++) { x0 = Math.min(x0, o[2 * i]!); x1 = Math.max(x1, o[2 * i]!); y0 = Math.min(y0, o[2 * i + 1]!); y1 = Math.max(y1, o[2 * i + 1]!); }
      c.beginPath(); c.rect(x0 - 8, y0 - 8, x1 - x0 + 16, y1 - y0 + 16); c.clip();
      c.beginPath(); trace(kinds(l.paths, 'D').reduce((a, b) => (this.dienTich(l, b) > this.dienTich(l, a) ? b : a))); c.strokeStyle = mau.vien; c.lineWidth = 2 * V; c.lineJoin = 'round'; c.stroke();
      c.restore();
    }
  }
  /** Trả lại màu da ở chỗ con mắt. */
  private da(c: CanvasRenderingContext2D, o: Float32Array, M: Path, cream: Path[]): void {
    const tf = c.getTransform(), day = Math.hypot(tf.a, tf.b), { mau } = this.tranh, di = (q: Path): void => { c.moveTo(o[2 * q.a]!, o[2 * q.a + 1]!); for (let i = q.a + 1; i < q.b; i++) c.lineTo(o[2 * i]!, o[2 * i + 1]!); c.closePath(); };
    c.save(); c.lineJoin = 'round'; c.beginPath(); di(M); c.fillStyle = c.strokeStyle = mau.cam; c.lineWidth = Math.max(1.8, 2.8 / day); c.fill(); c.stroke();
    // Mép kem hai bên mắt được nối thẳng qua chỗ con mắt vừa khép.
    const trong = (x: number, y: number): boolean => {
      let r = false;
      for (const q of cream) for (let i = q.a, j = q.b - 1; i < q.b; j = i++) {
        const yi = o[2 * i + 1]!, yj = o[2 * j + 1]!;
        if (yi > y !== yj > y && x < ((o[2 * j]! - o[2 * i]!) * (y - yi)) / (yj - yi) + o[2 * i]!) r = !r;
      }
      return r;
    };
    let cx = 0, cy = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, yl = 1e9, yr = 1e9, xl = 0, xr = 0; const n = M.b - M.a;
    for (let i = M.a; i < M.b; i++) { cx += o[2 * i]! / n; cy += o[2 * i + 1]! / n; x0 = Math.min(x0, o[2 * i]!); x1 = Math.max(x1, o[2 * i]!); y0 = Math.min(y0, o[2 * i + 1]!); y1 = Math.max(y1, o[2 * i + 1]!); }
    for (let i = M.a; i < M.b; i++) {
      const x = o[2 * i]!, y = o[2 * i + 1]!, l = Math.hypot(x - cx, y - cy);
      if (y > cy - 4 && trong(x + ((x - cx) / l) * 5, y + ((y - cy) / l) * 5)) { if (x < cx) { if (y < yl) { yl = y; xl = x; } } else if (y < yr) { yr = y; xr = x; } }
    }
    if (yl > 1e8) { yl = yr; xl = x0; } if (yr > 1e8) { yr = yl; xr = x1; }
    if (yl < 1e8) {
      // Nối hai đầu với mép kem thật ở ngoài mắt vài px, để ranh giới kem và cam chạy liền, không còn khía và không sót vành cam.
      const mepKem = (x: number, y: number): number | null => { if (trong(x, y - 9)) return null; for (let q = y - 8.5; q < y + 14; q += 0.5) if (trong(x, q)) return q; return null; };
      const bl = mepKem(xl - 6, yl), br = mepKem(xr + 6, yr), tran = y0 + (y1 - y0) * 0.66, dau: [number, number][] = [];
      if (bl === null) { xl = x0 - 6; yl = Math.max(yl, tran); } else { dau.push([xl - 2.5, (yl + bl) / 2]); xl -= 6; yl = bl; }
      if (br === null) { xr = x1 + 6; yr = Math.max(yr, tran); } else { dau.push([xr + 2.5, (yr + br) / 2]); xr += 6; yr = br; }
      const vung = (mauTo: string, them: number): void => { c.fillStyle = c.strokeStyle = mauTo; c.beginPath(); di(M); c.fill(); c.lineWidth = Math.max(1.8, 2.8 / day) + them; c.stroke(); for (const [x, y] of dau) { c.beginPath(); c.arc(x, y, 6 + them / 2, 0, TAU); c.fill(); } };
      c.save(); c.beginPath(); c.rect(xl, y0 - 9, xr - xl, y1 - y0 + 24); c.clip(); vung(mau.cam, 0); c.restore();
      // Lớp kem rộng hơn mỗi bên 1 px để mép cắt của hai lớp không trùng nhau mà lộ vệt.
      c.beginPath(); c.moveTo(xl - 1, yl + 0.4); c.lineTo(xl, yl); c.lineTo(xr, yr); c.lineTo(xr + 1, yr + 0.4); c.lineTo(xr + 1, 999); c.lineTo(xl - 1, 999); c.closePath(); c.clip(); vung(mau.kem, 1.4);
    }
    c.restore();
  }
  /** Mắt xoáy lúc chóng mặt. */
  private xoay(c: CanvasRenderingContext2D, o: Float32Array, E: Path, M: Path, cream: Path[], k: number, pha: number): void {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = E.a; i < E.b; i++) { x0 = Math.min(x0, o[2 * i]!); x1 = Math.max(x1, o[2 * i]!); y0 = Math.min(y0, o[2 * i + 1]!); y1 = Math.max(y1, o[2 * i + 1]!); }
    this.da(c, o, M, cream);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = ((x1 - x0) / 2) * 0.92, ry = ((y1 - y0) / 2) * 0.86, n = 44, vong = 2.35 * k;
    c.save(); c.beginPath();
    for (let i = 0; i <= n; i++) { const t = i / n, a = t * vong * TAU + pha, r = 0.1 + t * 0.9; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry); }
    c.strokeStyle = this.tranh.mau.vien; c.lineWidth = 3.2; c.lineCap = c.lineJoin = 'round'; c.stroke(); c.restore();
  }
  /** Mi trên kéo xuống: mép mi đi từ viền trên tới viền dưới của mắt. */
  private lid(c: CanvasRenderingContext2D, o: Float32Array, E: Path, M: Path, cream: Path[], k: number, vui: number): void {
    const { mau } = this.tranh, n = E.b - E.a, m = 14;
    let x0 = 1e9, x1 = -1e9;
    for (let i = E.a; i < E.b; i++) { x0 = Math.min(x0, o[2 * i]!); x1 = Math.max(x1, o[2 * i]!); }
    const line: number[] = [];
    for (let j = 0; j <= m; j++) {
      const x = mix(x0 + 0.4, x1 - 0.4, j / m);
      let top = 1e9, bot = -1e9;
      for (let i = 0; i < n; i++) {
        const a = E.a + i, b = E.a + ((i + 1) % n), ax = o[2 * a]!, bx = o[2 * b]!;
        if ((ax - x) * (bx - x) > 0 || ax === bx) continue;
        const y = mix(o[2 * a + 1]!, o[2 * b + 1]!, (x - ax) / (bx - ax));
        top = Math.min(top, y); bot = Math.max(bot, y);
      }
      line.push(x, mix(top - 1.5, bot + 1.5, k));
    }
    const eye = (): void => { c.beginPath(); c.moveTo(o[2 * M.a]!, o[2 * M.a + 1]!); for (let i = M.a + 1; i < M.b; i++) c.lineTo(o[2 * i]!, o[2 * i + 1]!); c.closePath(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = mau.vien; c.lineWidth = 3.8;
    if (k > 0.9) {
      // Nhắm hẳn: trả lại màu da rồi vẽ một nét cong, đầu nét thuôn theo mắt.
      this.da(c, o, M, cream);
      c.restore();
      let y0 = 1e9, y1 = -1e9;
      for (let i = E.a; i < E.b; i++) { y0 = Math.min(y0, o[2 * i + 1]!); y1 = Math.max(y1, o[2 * i + 1]!); }
      const h = y1 - y0, y = y0 + h * (0.56 + vui * 0.12);
      c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + h * (0.5 - vui * 1.15), x1, y);
      c.strokeStyle = mau.vien; c.lineWidth = 3.8; c.lineCap = 'round'; c.stroke();
      return;
    }
    const run = (): void => { for (let i = 2; i < line.length; i += 2) c.lineTo(line[i]!, line[i + 1]!); };
    c.save();
    c.beginPath(); c.moveTo(line[0]! - 14, line[1]! - 90); c.lineTo(line[0]! - 14, line[1]!); c.lineTo(line[0]!, line[1]!); run();
    c.lineTo(x1 + 14, line[line.length - 1]!); c.lineTo(x1 + 14, line[1]! - 90); c.closePath(); c.clip();
    const tf = c.getTransform(); eye(); c.fillStyle = c.strokeStyle = mau.cam; c.lineWidth = Math.max(1.6, 2.8 / Math.hypot(tf.a, tf.b)); c.fill(); c.stroke();
    c.restore();
    c.beginPath(); c.moveTo(line[0]! - 1.5, line[1]! - 0.5); run(); c.lineTo(x1 + 1.5, line[line.length - 1]! - 0.5); c.stroke();
    c.restore();
  }

  /** Điểm mốc trên đầu, tính từ gốc cổ, trộn giữa hai hướng. */
  private mocDau(k: string, s: Doan): [number, number] | null {
    const p = this.tranh.goc[s.a].moc[k], q = this.tranh.goc[s.b].moc[k], na = this.neck[s.a], nb = this.neck[s.b];
    if (p && q) return [mix(p[0]!, q[0]!, s.u), mix(p[1]! - na, q[1]! - nb, s.u)];
    const r = s.u < doiNet(s) ? p : q;
    return r ? [r[0]!, r[1]! - (r === p ? na : nb)] : null;
  }
  private dienTich(l: Layer, q: Path): number { let s = 0; for (let i = q.a, j = q.b - 1; i < q.b; j = i++) s += l.pts[2 * j]! * l.pts[2 * i + 1]! - l.pts[2 * i]! * l.pts[2 * j + 1]!; return Math.abs(s) / 2; }
  private mieng(c: CanvasRenderingContext2D, s: Doan, v: Khung, l: Layer): void {
    const a = this.mocDau('k1', s), b = this.mocDau('k2', s), { mau } = this.tranh, mo = clamp(v[K.mo]!);
    const bu = clamp(v[K.buon]!); if (!a || !b || (mo < 0.03 && bu < 0.03)) return;
    const dx = v[K.nx]! * 0.95, dy = v[K.ny]! * 0.95, ngang = ['E', 'W', 'ESE', 'WSW'].includes(s.u < 0.5 ? s.a : s.b);
    const nghieng = Math.atan2(b[1] - a[1], b[0] - a[0]) * (ngang ? 0.25 : 1);
    let cx = (a[0] + b[0]) / 2 + dx, cy = (a[1] + b[1]) / 2 + dy;
    const w0 = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
    if (ngang) { cx -= Math.sign(cx) * mix(4, 9, bu); cy -= 1; }
    const goc0 = Math.atan2(b[1] - a[1], b[0] - a[0]);
    c.save();
    const xuoi = (q: Path): void => { c.moveTo(l.out[2 * q.a]!, l.out[2 * q.a + 1]!); for (let i = q.a + 1; i < q.b; i++) c.lineTo(l.out[2 * i]!, l.out[2 * i + 1]!); c.closePath(); };
    const vo = kinds(l.paths, 'D').reduce((m, q) => (this.dienTich(l, q) > this.dienTich(l, m) ? q : m));
    if (ngang) { c.beginPath(); xuoi(vo); c.clip(); }
    else for (const loai of ['L', 'C'] as const) { c.beginPath(); for (const q of kinds(l.paths, loai)) { if (loai === 'L' && this.dienTich(l, q) < 900) continue; xuoi(q); } c.clip(); }
    c.save(); c.translate((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy); c.rotate(goc0);
    c.strokeStyle = mau.kem; c.lineCap = 'round'; c.lineWidth = ngang ? 14 : 10; c.beginPath(); c.moveTo(-w0 - 5, -2); c.quadraticCurveTo(0, w0 * 0.8, w0 + 9, -5); c.stroke(); c.restore();
    // Nhìn ngang, nét cười chạm viền mõm: tô lại đúng đoạn viền vừa bị xoá.
    if (ngang) { c.beginPath(); c.arc((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy + w0 * 0.3, w0 + 9, 0, TAU); c.clip(); c.beginPath(); xuoi(vo); c.strokeStyle = mau.vien; c.lineWidth = V * 2; c.stroke(); }
    c.restore();
    c.save(); c.translate(cx, cy); c.rotate(nghieng); c.lineCap = 'round';
    // Xoá nét cười khép rồi mở miệng ngay trên nét đó. Chỉ xoá trong mảng kem, không lấn vào viền mõm.
    if (bu >= 0.03 && mo < 0.03) {
      // Dỗi: chính nét cười đó võng ngược lên.
      const w = w0 * mix(1, 0.72, bu), x1 = w * (ngang ? 0.6 : 1), y = 3.5 * bu; c.strokeStyle = mau.vien; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo((x1 - w) / 2, y + w0 * mix(0.75, -0.62, bu), x1, y); c.stroke(); c.restore(); return;
    }
    const o = clamp(v[K.tron]!), w = mix(w0 * 0.98, 8.5, o) * v[K.mw]! * (ngang ? 0.85 : 1), top = mix(w0 * 0.3, -5 * mo, o), h = mix(6 + 23 * mo, 21 * mo, o), sau = mix(w * 0.94, w, o);
    const hinh = (): void => {
      c.beginPath(); c.moveTo(-w, mix(0, 6, o)); c.bezierCurveTo(-w * 0.5, top, w * 0.5, top, w, mix(0, 6, o));
      c.bezierCurveTo(sau, h * 0.75, w * 0.55, h, 0, h); c.bezierCurveTo(-w * 0.55, h, -sau, h * 0.75, -w, mix(0, 6, o)); c.closePath();
    };
    hinh(); c.fillStyle = c.strokeStyle = mau.vien; c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke(); c.fill();
    hinh(); c.clip(); c.fillStyle = '#ee8f86'; c.beginPath(); c.ellipse(0, h * 1.02, w * 0.62, h * 0.42, 0, 0, TAU); c.fill();
    c.restore();
  }
  private tach(q: number): Doan {
    const r = ((q % 8) + 8) % 8, i = Math.floor(r + 1e-6);
    return { a: DIRS[i % 8]!, b: DIRS[(i + 1) % 8]!, u: Math.max(0, r - i) };
  }
  private tachDau(q: number): Doan {
    const r = (((q % 8) + 8) % 8) + 1e-6, n = VONG_DAU.length;
    let i = n - 1; while (VONG_DAU[i]![1] > r) i--;
    const a = VONG_DAU[i]!, b = VONG_DAU[(i + 1) % n]!;
    return { a: a[0], b: b[0], u: Math.max(0, r - 2e-6 - a[1]) / ((b[1] || 8) - a[1]) };
  }
  /** Chỉ để soi: ép dùng nét của hướng đầu (0) hay hướng sau (1). */
  ep: 0 | 1 | null = null;
  private nen = new Float64Array(DAI);
  /**
   * Vẽ một tư thế bất kỳ. Đứng yên thì thân dùng nét đo thẳng từ tranh; có cử động hoặc đang quay thì dùng khung.
   * mon: các món đang ở ngoài túi; tui = false thì đồ hiện thẳng trên tay. hieu: hiệu ứng, kèm độ hiện 0..1.
   */
  drawKhung(c: CanvasRenderingContext2D, body: number, head: number, v: Khung, tho: number, o: { bones?: boolean; scratch?: CanvasRenderingContext2D; mon?: MonVe[]; tui?: boolean; hieu?: HieuUng; hieuK?: number; t?: number; than?: 'tranh' | 'khung'; pha?: number } = {}): void {
    // Cuộn tròn: hơi thụp xuống trong khung thường, rồi chuyển sang khối quay được trong không gian.
    const om = clamp(v[K.om]!), VAO = 0.12;
    if (om >= VAO) {
      c.save(); c.translate(v[K.x]!, -v[K.cao]!); c.scale(v[K.sx]!, v[K.sy]!);
      veLon(c, this.tranh.mau, this.tranh.goc.S, v[K.lon]!, (om - VAO) / (1 - VAO), clamp(v[K.mi]!), wrap180(body * 45 - 270)); c.restore(); return;
    }
    if (om > 0) { v = v.slice(); v[K.hy] = v[K.hy]! + (18 * om) / VAO; }
    head += v[K.ngoanh]! / 45;
    const B = this.tach(body), H = this.tachDau(head), { mau } = this.tranh, phai = Math.cos(body * 45 * RAD) > -0.01;
    c.save();
    c.translate(v[K.x]!, -v[K.cao]!); c.scale(v[K.sx]!, v[K.sy]!);
    if (v[K.quay]) { c.translate(0, v[K.tam]!); c.rotate(v[K.quay]! * RAD); c.translate(0, -v[K.tam]!); }
    const than = tinhThan(v, tho), lung = than.lung, lech = dungHuong(body, this.nen);
    let d = 0;
    for (let i = 0; i < K.dx; i++) if (i !== K.tuiN) d = Math.max(d, Math.abs(v[i]! - lech[i]!) * (i === K.ls ? 100 : 1));
    const kk = o.than === 'tranh' ? 0 : 1;
    // Nhìn nghiêng thì hai tai cùng cụp ra sau; nhìn chếch từ sau thì xoè ít hơn, vì hai tai chồng nhau.
    const gd = head * 45 * RAD, cd = Math.cos(gd), ng = smooth(0.78, 0.98, Math.abs(cd)), mo2 = (v[K.taiP]! - v[K.taiT]!) / 2, chung = (v[K.taiP]! + v[K.taiT]!) / 2, xoe = mo2 * (1 - 0.55 * smooth(0.2, 0.7, Math.sin(gd)) * smooth(0.2, 0.7, Math.abs(cd))), cup = -Math.sign(cd) * mo2 * (1 - 0.4 * clamp(v[K.buon]!));
    const taiT = mix(chung - xoe, chung + cup, ng), taiP = mix(chung + xoe, chung + cup * 0.85, ng);
    const pose: Pose = { ...REST, tho, duoi: v[K.du]!, cuon: v[K.dc]!, taiT, taiP, mi: clamp(v[K.mi]!), vui: clamp(v[K.vui]!), xoay: clamp(v[K.xo]!), pha: o.pha ?? 0, matX: v[K.nx]!, matY: v[K.ny]!, ngoX: clamp(v[K.nx]! / 9, -1.1, 1.1), ngoY: clamp(v[K.ny]! / 7, -1.1, 1.1), buon: clamp(v[K.buon]!) };
    const q = o.scratch, xuong: number[][] = [];
    /** Vẽ qua lớp phụ với độ mờ. */
    const mo = (al: number, ve: (k: CanvasRenderingContext2D) => void): void => {
      if (al >= 0.995 || !q) { if (al > 0.5) ve(c); return; }
      if (al <= 0.005) return;
      q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, q.canvas.width, q.canvas.height); q.setTransform(c.getTransform());
      ve(q);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = al; c.drawImage(q.canvas, 0, 0); c.restore();
    };
    const lop = (name: LayerName, s: Doan, neckY: number, p: Pose): void => {
      const A = this.layers[s.a][name], Z = this.layers[s.b][name], still = s.u < 0.002, flip = name === 'duoi' && this.flips(s.a, s.b);
      const one = (k: CanvasRenderingContext2D, second: boolean): void => { const l = second ? Z : A; this.paint(k, l, this.skin(l, p, still ? null : second ? s.a : s.b, second ? 1 - s.u : s.u, neckY), p, !still); };
      // Đầu đổi nét đúng một lần ở giữa chặng, lúc hai hình đã uốn về cùng bóng, nên không bao giờ chồng mờ.
      const k = flip || name === 'dau' ? (name === 'dau' && this.ep !== null ? this.ep : s.u < doiNet(s) ? 0 : 1) : smooth(0.45, 0.55, s.u);
      if (still || k <= 0) one(c, false); else if (k >= 1) one(c, true); else { one(c, false); mo(k, (z) => one(z, true)); }
      if (o.bones && name !== 'than') {
        const l = k > 0.5 ? Z : A;
        for (const w of kinds(l.paths, 'xuong')) xuong.push(Array.from(l.out.subarray(w.a * 2, w.b * 2)));
      }
    };
    const veXuong = (ds: number[][], mauX: string): void => {
      for (const w of ds) {
        c.lineCap = c.lineJoin = 'round';
        for (const [col, r] of [['#fff', 7], [mauX, 3.4]] as const) { c.beginPath(); for (let i = 0; i < w.length; i += 2) c.lineTo(w[i]!, w[i + 1]!); c.strokeStyle = col; c.lineWidth = r; c.stroke(); }
        for (let i = 0; i < w.length; i += 2) { c.beginPath(); c.arc(w[i]!, w[i + 1]!, 4.6, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = mauX; c.lineWidth = 2.6; c.stroke(); }
      }
    };
    // Đuôi đi theo hông rồi xoay quanh gốc của nó.
    const goc = ((): [number, number] => { const a = this.layers[B.a].duoi.axis, b = this.layers[B.b].duoi.axis, k = this.flips(B.a, B.b) ? (B.u < 0.5 ? 0 : 1) : B.u; return [mix(a[0]!, b[0]!, k), mix(a[1]!, b[1]!, k)]; })();
    const datDuoi = (): void => {
      c.translate(v[K.hx]! + v[K.dx]! + goc[0], v[K.hy]! + v[K.dy]! + goc[1] - HONG);
      c.rotate(v[K.dr]! * RAD); c.scale(v[K.ds]!, v[K.ds]!); c.translate(-goc[0], -goc[1]);
    };
    // Đuôi đung đưa nhẹ dùng nét của tranh; quấn, dựng hay kéo lệch nhiều thì dùng ống đo từ chính cái đuôi đó.
    const doiBen = this.flips(B.a, B.b) ? smooth(0, 0.06, Math.min(B.u, 1 - B.u)) : 0;
    const dz = clamp(v[K.dz]!), quan = clamp(v[K.quan]!), truoc = quan > 0.42, om2 = quan > OM_XONG;
    const kd = o.than === 'tranh' ? 0 : 1;
    const ongD = (z: CanvasRenderingContext2D, nen = false): void => {
      const A = this.layers[B.a].duoi, Z = this.layers[B.b].duoi, k = B.u, truc = doiBen ? this.vungDuoi(A.axis, Z.axis, k) : A.axis.map((q, i) => mix(q, Z.axis[i]!, k));
      const o2 = ongDuoi(truc, A.be.map((q, i) => mix(q, Z.be[i]!, k)), v[K.dr]!, v[K.du]!, v[K.dc]!, v[K.ds]!, doiBen || v[K.gay]! > 0.3 ? 1e9 : HONG - v[K.hy]! - v[K.dy]!, quan > 0.001 ? { k: quan, phia: phai ? 1 : -1, duong: OM_NGU.map(([a, b, r]) => [a - (v[K.hx]! + v[K.dx]!) * (phai ? 1 : -1), b - (v[K.hy]! + v[K.dy]! - HONG), r] as const) } : undefined);
      z.save(); z.translate(v[K.hx]! + v[K.dx]!, v[K.hy]! + v[K.dy]! - HONG); 
      if (om2) veDuoiOm(z, o2, mau, phai); else (doiBen || truoc ? veOngTron : veOng)(z, o2, mau, !nen && (sau || truoc)); z.restore();
      if (om2) {
        // Gốc đuôi và hông là một khối: tô liền ruột thân ở quanh gốc, để chỉ còn đường viền ngoài chạy suốt.
        const gx = o2.x[0]! + v[K.hx]! + v[K.dx]!, gy = o2.y[0]! + v[K.hy]! + v[K.dy]! - HONG;
        z.save(); z.beginPath(); z.arc(gx, gy, 72, 0, TAU); z.clip(); veRuot(z, than, mau); z.restore();
        const n = smooth(0.7, 1, quan), g = phai ? 1 : -1; z.fillStyle = mau.vien;
        if (n > 0.02) for (const p of NEP_NGU) net(z, p.map((q, i) => (i % 2 ? q : q * g)), 4.8 * n, 2);
      }
      if (o.bones) { xuong.length = 0; ongXuong = [0, 10, 21, 32, 42].flatMap((i) => [o2.x[i]! + v[K.hx]! + v[K.dx]!, o2.y[i]! + v[K.hy]! + v[K.dy]! - HONG]); }
    };
    let ongXuong: number[] = [];
    const duoi = (): void => { if (kd < 0.995) { c.save(); datDuoi(); xuong.length = 0; lop('duoi', B, 0, pose); c.restore(); } if (kd > 0.005) mo(kd, (z) => ongD(z)); };
    const sau = BACK.has(B.u < 0.5 ? B.a : B.b);
    c.save();
    // Đuôi đang vòng ra trước: vẽ một lượt sau lưng lấy viền ngoài, rồi một lượt trước người.
    if (!sau && !truoc) duoi(); else if (truoc && !om2) ongD(c, true);
    const tv = o.t ?? 0, sm: 1 | -1 = phai ? 1 : -1, mieng = giuaMieng(than), coTui = o.tui !== false;
    // Quay lưng thì đồ khuất trước bụng.
    const mons = Math.sin(body * 45 * RAD) > 0.3 ? [] : (o.mon ?? []).filter((q) => q.k > 0.01);
    const nb0 = mix(this.neck[B.a], this.neck[B.b], B.u), co0 = lung.at(0, HONG - nb0), goD0 = lung.co.a + v[K.or]! * RAD;
    const dauO = (x: number, y: number): [number, number, number] => [co0[0] + v[K.ox]! + x * Math.cos(goD0) - y * Math.sin(goD0), co0[1] + v[K.oy]! + x * Math.sin(goD0) + y * Math.cos(goD0), goD0 / RAD];
    const dat = mons.map((q) => { if (!q.cu || !q.h) q.h = choCam(q.v, { than, t: q.t, s: sm, dau: dauO }, q.kieu); const d = datMon(q.h, q.k, [mieng[0] * sm, mieng[1]], coTui); q.o = { x: d.x * sm, y: d.y, r: d.r * sm * RAD }; return { q, d }; });
    /** Vẽ các món của một lớp, rồi bàn tay đang cầm chúng. */
    const veLop = (z: CanvasRenderingContext2D, lop: Giu['lop'] | 'trong'): void => {
      for (const { q, d } of dat) if ((d.trong ? 'trong' : d.lop) === lop) {
        const h = q.h!, vao = (k: CanvasRenderingContext2D): void => { k.scale(sm, 1); k.translate(d.x, d.y); k.rotate(d.r * RAD); if (h.lat) k.scale(-1, 1); };
        z.save(); z.globalAlpha *= d.mo; vao(z); veMon(z, q, d.s, mau, sm < 0); z.restore();
        if (d.trong || q.cu) continue;
        for (const [ten, i] of [['T', sm > 0 ? 1 : 0], ['S', sm > 0 ? 0 : 1]] as const) {
          const kieu = h[ten], t = than.tay[i]; if (!kieu || v[(i ? TUI.vaoL : TUI.vaoR)]! > 0.5) continue;
          if (kieu === 'nam') veTay(z, t, v, mau); else { const [w, g] = nuaCo(q.v, d.s); veNgon(z, t, mau, (k) => { const m = k.getTransform(); vao(k); k.beginPath(); k.rect(-w, -g, 2 * w, 2 * g); k.setTransform(m); k.clip(); }); }
        }
      }
    };
    const heTui = coTui ? heTheoMon(mons, v) : 0;
    if (kk < 0.995) lop('than', B, 0, pose);
    if (kk > 0.005) { veLop(c, 'sau'); mo(kk, (z) => veThan(z, than, mau, phai, (tho) => { veTui(z, than, v[K.tuiN]! > 0.5 ? heTui : 0, mau, () => { veLop(z, 'trong'); tho(); }); })); veLop(c, 'giua'); }
    if (sau || truoc) duoi();
    else if (dz > 0.01) mo(dz, (z) => ongD(z));
    if (o.bones) { if (ongXuong.length) veXuong([ongXuong], '#a23fd0'); else { c.save(); datDuoi(); veXuong(xuong.splice(0), '#a23fd0'); c.restore(); } xuong.length = 0; }
    // Đầu.
    const nb = mix(this.neck[B.a], this.neck[B.b], B.u), co = lung.at(0, HONG - nb);
    const goD = lung.co.a + v[K.or]! * RAD;
    c.save(); c.translate(co[0] + v[K.ox]!, co[1] + v[K.oy]!); c.rotate(goD);
    lop('dau', H, 0, pose);
    if (v[K.cam]! > 0.02) {
      const g = (i: number): [number, number] => { const a = this.tranh.goc[H.a].vong.dau, b = this.tranh.goc[H.b].vong.dau; return [mix(a[i * 14]!, b[i * 14]!, H.u), mix(a[i * 14 + 1]! - this.neck[H.a], b[i * 14 + 1]! - this.neck[H.b], H.u)]; };
      const a = g(0), b = g(10), al = clamp(v[K.cam]!);
      c.beginPath(); c.moveTo(a[0] - 9, a[1] - 3); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9, b[0] + 9, b[1] - 3); c.strokeStyle = mau.vien; c.lineWidth = V * al; c.lineCap = 'butt'; c.stroke();
    }
    this.mieng(c, H, v, this.layers[H.u < doiNet(H) ? H.a : H.b].dau);
    if (o.bones) veXuong(xuong.splice(0), '#2f6bff');
    c.restore();
    // Tay đang cầm đồ thì vai để hở cho liền với thân; tay che miệng, chống má thì viền kín như cũ.
    const camDo = (i: number): boolean => dat.some(({ q }) => q.h![(i === 1) === sm > 0 ? 'T' : 'S']);
    for (const i of phai ? [1, 0] as const : [0, 1] as const) { const t = than.tay[i]; if (v[t.k + T.zh]! >= 0.5) veTay(c, t, v, mau, !camDo(i)); }
    veLop(c, 'dau');
    c.restore();
    if (o.hieu && (o.hieuK ?? 1) > 0.02) {
      // Hiệu ứng đi theo đầu nhưng không xoay theo người.
      const a = lung.co.a + v[K.or]! * RAD, hx = co[0] + v[K.ox]! + Math.sin(a) * 78, hy = co[1] + v[K.oy]! - Math.cos(a) * 78;
      c.save(); if (v[K.quay]) { c.translate(0, v[K.tam]!); c.rotate(-v[K.quay]! * RAD); c.translate(0, -v[K.tam]!); }
      veHieu(c, o.hieu, v[K.quay] ? 0 : hx, v[K.quay] ? v[K.tam]! : hy, o.hieuK ?? 1, tv, phai, mau, [mieng[0] - hx, mieng[1] - hy], than.tay.map(({ o: o2 }) => { const n = o2.x.length - 1; return [o2.x[n]! - hx, o2.y[n]! - hy] as const; })); c.restore();
    }
    if (o.bones) {
      const l: number[] = []; for (const i of [0, 4, 8, 9]) l.push(lung.x[i]!, lung.y[i]!);
      veXuong([l, ...[...than.tay, ...than.chan].map((z) => [0, 10, 20].flatMap((i) => [z.o.x[i]!, z.o.y[i]!]))], '#00a39c');
    }
    c.restore();
  }
  headY(dir: Dir): number { return this.neck[dir] - 75; }
}
