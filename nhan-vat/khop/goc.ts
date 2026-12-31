/** Góc nhìn. huong tính bằng độ: 0 quay mặt ra, 90 sang phải, 180 quay lưng, âm là sang trái (vẽ như bên phải rồi soi gương).
 *  Cứ 45 độ có một bộ tranh; ở giữa thì hai bộ biến hình vào nhau theo lưới đã tính sẵn (scripts/khop/noi.py). */
import { veBien, type Luoi } from './luoi';
type P2 = readonly [number, number];
interface Manh { o: [number, number, number, number]; truc: P2; k: number }
export interface Noi { n: number; m: number; a: number[]; b: number[] }
const { abs, min, max, sin, PI } = Math;
export interface Nhin { /** Cặp góc đang dùng và phần đã sang góc sau. */ i: number; u: number; /** 1 khi thấy trọn cử động ngang, 0 khi nhìn thẳng mặt hay thẳng lưng. */ s: number; /** Đang thấy lưng. */ lung: boolean; do: number }
export const nhin = (huong: number): Nhin => { const q = min(180, abs(huong)), i = min(3, Math.floor(q / 45 + 1e-6)), u = min(1, max(0, q / 45 - i)); return { i, u, s: q < 45 ? sin((q / 45) * PI / 2) : q > 135 ? sin(((180 - q) / 45) * PI / 2) : 1, lung: q > 90, do: q }; };
/** Tra bảng năm góc 0, 45, 90, 135, 180. */
export const tra = (b: readonly number[], n: Nhin): number => b[n.i]! + (b[n.i + 1]! - b[n.i]!) * n.u;
const kho = new WeakMap<Noi, Uint16Array>();
const tamGiac = (q: Noi): Uint16Array => { let r = kho.get(q); if (!r) { r = new Uint16Array(q.n * q.m * 6); let k = 0; for (let b = 0; b < q.m; b++) for (let a = 0; a < q.n; a++) { const s = b * (q.n + 1) + a; r[k++] = s; r[k++] = s + 1; r[k++] = s + q.n + 1; r[k++] = s + 1; r[k++] = s + q.n + 2; r[k++] = s + q.n + 1; } kho.set(q, r); } return r; };
const kep = (v: number, a: number, b: number): number => min(b, max(a, v));
/** Vẽ mảnh ở giữa hai góc A và B. u: phần của B. doi: đưa điểm của mảnh (đơn vị, gốc ở trục) lên hình. */
export const veNoi = (duong: string, tam: P2, q: Noi, A: Manh, B: Manh, u: number, M: readonly number[], doi: (x: number, y: number) => readonly [number, number], toi = 1): void => {
  const n = q.a.length / 2, d = new Float32Array(n * 6), uv = (m: Manh, x: number, y: number, o: number): void => { d[o] = (m.o[0] + kep(x / m.k + m.truc[0], -9, m.o[2] + 9)) / tam[0]; d[o + 1] = (m.o[1] + kep(y / m.k + m.truc[1], -9, m.o[3] + 9)) / tam[1]; };
  for (let i = 0; i < n; i++) { const ax = q.a[i * 2]!, ay = q.a[i * 2 + 1]!, bx = q.b[i * 2]!, by = q.b[i * 2 + 1]!, [X, Y] = doi(ax + (bx - ax) * u, ay + (by - ay) * u); d[i * 6] = X; d[i * 6 + 1] = Y; uv(A, ax, ay, i * 6 + 2); uv(B, bx, by, i * 6 + 4); }
  // Phần đậm nhạt chuyển gọn ở giữa, còn hình dạng thì đổi suốt.
  const v = kep((u - 0.22) / 0.56, 0, 1); veBien(duong, { d, i: tamGiac(q) } as Luoi, M, v * v * (3 - 2 * v), toi);
};
