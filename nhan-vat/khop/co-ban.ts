/** Khuôn dáng và các nét chuyển động cơ bản, dùng chung cho mọi động tác của bộ khớp. */
export interface The2 { x: number; y: number; g: number; sx: number; sy: number; hx: number; hy: number; than: number; dau: number; dx: number; dy: number; nx: number; ny: number;
  vN: number; kN: number; vF: number; kF: number; aX: number; aY: number; aR: number; bX: number; bY: number; bR: number; duoi: number; cong: number; tai: number; /** Dài người ra (mèo vươn vai): 1 là thân và chân dài gấp rưỡi. */ gian: number }
export type Mat = 'thuong' | 'nham' | 'cuoi' | 'ngac' | 'gang' | 'chong';
/** Phần không trộn được: vẻ mặt, món đồ trên tay, tay xa nằm trước hay sau người. */
export interface Roi { mat: Mat; /** Cả hai tay nằm sau đầu: lúc rạp người, cằm gác trên tay. */ rap?: boolean; do?: string; xa: boolean; /** Món đồ nằm trong một tay (tay xa), không phải ôm hai tay. */ mot?: boolean; /** Lửa phản lực dưới ba lô, 0..1. */ lua?: number; /** Món hiện trên đầu. */ tren?: string; /** Đồ đặt cạnh người chứ không cầm trên tay, toạ độ theo người. sau: nằm sau lưng. */ vat?: Vat[]; /** Hai chân nằm trước thân: lúc ngồi, lúc đạp. */ chan?: boolean; hieu?: 'zzz' | 'sao' | 'mo-hoi' }
/** Đứng yên: hai tay đặt trước ngực. Góc tay 0 là buông thẳng, dương là đưa ra trước rồi lên. k là gập khuỷu. */
export const DUNG: The2 = { x: 0, y: 0, g: 0, sx: 1, sy: 1, hx: 0, hy: 0, than: 0, dau: 0, dx: 0, dy: 0, nx: 0, ny: 0, vN: -4, kN: 62, vF: 14, kF: 58, aX: 0, aY: 0, aR: 0, bX: 0, bY: 0, bR: 0, duoi: 0, cong: 0, tai: 0, gian: 0 };
export interface Vat { m: string; x: number; y: number; g?: number; kx?: number; ky?: number; sau?: boolean; /** Chỉ vẽ phần từ tỉ lệ bề cao này trở xuống. */ tu?: number; /** Vẽ sau cùng, đè lên cả đầu. */ tren?: boolean }
export interface Canh { t: number; giay: number; rieng: string; nhanh: number; /** Đang cuộn trang: số vòng đã lăn. */ lan?: number }

export const { sin, cos, PI, abs, max, min, exp, floor } = Math;
export const kep = (v: number, a = 0, b = 1): number => min(b, max(a, v));
/** Đi mượt từ 0 lên 1 trong khoảng a..b. */
export const em = (a: number, b: number, t: number): number => { const k = kep((t - a) / (b - a)); return k * k * k * (k * (6 * k - 15) + 10); };
/** Lên trong vao giây, giữ, rồi xuống hết đúng lúc b. */
export const giu = (t: number, a: number, b: number, vao: number, ra = vao): number => em(a, a + vao, t) * (1 - em(b - ra, b, t));
/** Nảy tắt dần sau lúc chạm. */
export const nay = (t: number, nhip = 15, tat = 7): number => (t < 0 ? 0 : exp(-t * tat) * cos(t * nhip) * em(0, 0.035, t));
export const quaDa = (a: number, b: number, t: number): number => { const k = kep((t - a) / (b - a)) - 1; return 1 + k * k * (2.7 * k + 1.7); };
/** Lúc chân, tay chạm vào chỗ bấm. */
export const CHAM = 0.34;
export type Lam = (v: The2, c: Canh, r: Roi) => void;
export const nhun = (v: The2, a: number): void => { v.hy += a * 62; v.sy *= 1 - a * 0.05; v.sx *= 1 + a * 0.05; v.dy += a * 16; };
export const co = (v: The2, k: number): void => { v.aX += k * 46; v.aY -= k * 96; v.aR -= k * 34; v.bX += k * 34; v.bY -= k * 78; v.bR -= k * 26; };
/** Hai chân chạy. A: sải chân, L: nhấc cao. */
export const chay = (v: The2, p: number, A: number, L: number): void => {
  const q = p * PI, chan = (o: number): [number, number, number] => { const s = q + o, len = max(0, -sin(s)); return [A * cos(s), -L * len ** 0.8, len * 66 * (0.6 - 0.4 * cos(s)) - 18 * max(0, cos(s)) * (1 - len)]; };
  [v.aX, v.aY, v.aR] = chan(0); [v.bX, v.bY, v.bR] = chan(PI);
  v.y -= 34 * (0.5 - 0.5 * cos(2 * q + 0.5)); v.hy += 16 * (0.5 + 0.5 * cos(2 * q + 0.5)); v.than += 3 * sin(2 * q); v.dy += 9 * cos(2 * q - 0.7); v.dau += 2.5 * sin(2 * q - 0.9); v.g += 1.5 * sin(q);
};
export const tay = (v: The2, k: number, vN: number, kN: number, vF: number, kF: number): void => { v.vN += (vN - v.vN) * k; v.kN += (kN - v.kN) * k; v.vF += (vF - v.vF) * k; v.kF += (kF - v.kF) * k; };

export interface DT { ten?: string; dai?: number; lam: Lam; vao?: number }
/** Các nhịp đánh: 1 đúng lúc chạm từng nhịp, 0 lúc nhấc lên. */
export const danh = (t: number, ds: number[], xuong = 0.08, giuLai = 0.05, len = 0.1): number => ds.reduce((m, a) => Math.max(m, em(a - xuong, a, t) * (1 - em(a + giuLai, a + giuLai + len, t))), 0);
