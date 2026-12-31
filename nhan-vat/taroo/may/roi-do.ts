import type { DoVat } from './dong-tac';
import { veMon } from './do-vat';
import type { Mau } from './kieu';
import { clamp, TAU } from './toan';
import { CO_MON, laDo, nuaCo, type TenDo } from './tui';

/**
 * Đồ rơi dưới đất khi Taroo tuột tay hoặc vấp ngã: vật lý nhẹ (rơi, nảy, lăn) và lớp vẽ riêng.
 * Lớp vẽ không nhận chuột, nằm dưới Taroo, chỉ rộng bằng khoảng đồ có thể văng tới.
 */
export interface MonRoi {
  v: DoVat; x: number; y: number; vx: number; vy: number;
  /** Góc xoay và tốc độ xoay, radian. */
  r: number; w: number;
  /** Nửa bề ngang, nửa bề cao khi nằm trên đất, px màn hình; co: cỡ so với tranh. */
  hw: number; hh: number; co: number;
  nam: boolean; /** Đang bị hút về túi: 0 chưa, tới 1 thì mất. */ hut: number;
}
/** Món lăn được trên đất. */
const TRON = new Set<DoVat>(['cuonGiay', 'bongDen', 'coc']);
/** Những món hay ở trong túi, dùng khi túi đổ ra. */
export const DO_TUI: readonly TenDo[] = ['giayCu', 'mayAnh', 'cuonGiay', 'coc', 'bongDen', 'conDau', 'hop', 'the', 'ongNhom', 'phaoGiay', 'banDo', 'denPin'];
/** Dưới đất món nào cũng gọn cỡ bàn chân, để không chắn nội dung trang. */
const TO = 92;
export const monRoi = (v: DoVat, x: number, y: number, vx: number, vy: number, r: number, w: number, scale: number): MonRoi => {
  let co = laDo(v) ? CO_MON[v] : 1; const n = nuaCo(v, 1), to = Math.max(n[0], n[1]) * 2 * co; if (v !== 'ongNhom' && to > TO) co *= TO / to; if (v === 'ongNhom') co = TO / 219;
  const [hw, hh] = v === 'ongNhom' ? [219 * co / 2, 183 * co / 2] : laDo(v) ? nuaCo(v, co) : [n[0] * co, n[1] * co];
  return { v, x, y, vx, vy, r, w, hw: hw * scale, hh: hh * scale, co, nam: false, hut: 0 };
};
/** Từ tâm món xuống điểm thấp nhất của nó, theo góc đang xoay. */
const cao = (m: MonRoi): number => (TRON.has(m.v) ? Math.min(m.hw, m.hh) * 0.35 + 0.65 * (Math.abs(m.hw * Math.sin(m.r)) + Math.abs(m.hh * Math.cos(m.r))) : Math.abs(m.hw * Math.sin(m.r)) + Math.abs(m.hh * Math.cos(m.r)));
/** Một bước rơi. dat: mặt đất; trai, phai: hai mép; H: chiều cao Taroo, mọi tốc độ tính theo nó để cỡ nào cũng rơi như nhau. */
export const buocRoi = (ds: MonRoi[], dt: number, dat: number, trai: number, phai: number, H: number): void => {
  const n = Math.max(1, Math.ceil(dt / 0.009)), h = dt / n;
  for (const m of ds) for (let i = 0; i < n; i++) {
    if (m.hut) continue;
    if (!m.nam) { m.vy += 15 * H * h; m.y += m.vy * h; }
    m.x += m.vx * h; m.r += m.w * h;
    if (m.x < trai + m.hw || m.x > phai - m.hw) { m.x = clamp(m.x, trai + m.hw, phai - m.hw); m.vx *= -0.5; m.w *= -0.6; }
    const day = dat - cao(m), tron = TRON.has(m.v);
    if (m.nam || m.y >= day) {
      if (!m.nam && m.vy > 1.3 * H) { m.vy *= -0.42; m.vx *= 0.74; m.w = m.w * 0.45 + (m.vx / Math.max(m.hw, m.hh)) * 0.5; m.y = day; continue; }
      // Nằm hẳn: món tròn lăn thêm một đoạn, món vuông đổ về cạnh gần nhất rồi trượt dừng.
      m.nam = true; m.vy = 0; m.vx *= Math.exp(-h * (tron ? 2.2 : 7));
      if (tron && Math.abs(m.vx) > 0.12 * H) m.w = m.vx / Math.max(m.hh, 1);
      else { const nghi = Math.round(m.r / (TAU / 4)) * (TAU / 4); m.w += ((nghi - m.r) * 130 - m.w * 15) * h; }
      m.y = dat - cao(m);
    }
  }
};
/** Đồ văng ra từ miệng túi: chia đều hai bên để không chồng lên nhau. so: 6 đến 10 món; ngau: nguồn số ngẫu nhiên. */
export const vangTui = (x: number, y: number, H: number, so: number, ngau: () => number, tam = 2.3): MonRoi[] => {
  const ds = [...DO_TUI]; for (let i = ds.length - 1; i > 0; i--) { const j = Math.floor(ngau() * (i + 1)); [ds[i], ds[j]] = [ds[j]!, ds[i]!]; }
  return ds.slice(0, clamp(so, 6, 10)).map((v, i, a) => {
    const u = ((i + 0.5) / a.length) * 2 - 1, xa = (Math.sign(u) || 1) * (0.35 + Math.abs(u) * 0.75) * tam * H;
    return monRoi(v, x + u * H * 0.12, y, xa * 1.25, -(4.6 + ngau() * 2.4) * H, (ngau() - 0.5) * 2, (Math.sign(xa) || 1) * (5 + ngau() * 9), H / 440);
  });
};
export const veRoi = (c: CanvasRenderingContext2D, ds: readonly MonRoi[], scale: number, mau: Mau): void => {
  for (const m of ds) { const k = 1 - m.hut; c.save(); c.translate(m.x, m.y); c.rotate(m.r); c.scale(scale * k, scale * k); veMon(c, { v: m.v, k: 1, t: 0, dat: true, net: Math.max(3.3, 1 / scale) }, m.co, mau, false); c.restore(); }
};

/** Lớp đồ rơi trên trang. */
export class LopRoi {
  ds: MonRoi[] = []; /** Giây kể từ lần rơi đầu. */ tuoi = 0;
  private cv: HTMLCanvasElement; private c: CanvasRenderingContext2D; private x0 = 0; private y0 = 0; private w = 0; private h = 0; private dat = 0; private H = 80; private dpr = 1;
  constructor(private win: Window, truoc: HTMLElement, z: number) {
    this.cv = win.document.createElement('canvas'); this.c = this.cv.getContext('2d')!; this.cv.dataset.taroo = 'roi'; this.cv.setAttribute('aria-hidden', 'true'); this.cv.width = this.cv.height = 1;
    Object.assign(this.cv.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', userSelect: 'none', zIndex: String(z), display: 'none' }); truoc.before(this.cv);
  }
  get con(): boolean { return this.ds.some((m) => !m.hut); }
  get co(): boolean { return this.ds.length > 0; }
  /** Thả thêm đồ. dat: ngang chân Taroo. */
  tha(ds: MonRoi[], x: number, dat: number, H: number): void {
    if (!this.ds.length) {
      const W = this.win.innerWidth; this.w = Math.min(W, Math.ceil(H * 9)); this.h = Math.ceil(H * 4.4); this.x0 = Math.round(clamp(x - this.w / 2, 0, W - this.w)); this.y0 = Math.round(dat + H * 0.2 - this.h);
      this.dat = dat; this.H = H; this.tuoi = 0; this.dpr = clamp(this.win.devicePixelRatio || 1, 1, 3); this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr);
      Object.assign(this.cv.style, { display: '', width: `${this.w}px`, height: `${this.h}px`, transform: `translate3d(${this.x0}px,${this.y0}px,0)` });
    }
    this.ds.push(...ds);
  }
  buoc(dt: number, tui: readonly [number, number], mau: Mau): void {
    if (!this.ds.length) return; this.tuoi += dt;
    buocRoi(this.ds, dt, this.dat, this.x0 + 2, this.x0 + this.w - 2, this.H);
    // Hết giờ thì phần còn lại bay về túi.
    for (const m of this.ds) if (m.hut) { m.hut = Math.min(1, m.hut + dt / 0.32); const k = 1 - Math.exp(-dt * 11); m.x += (tui[0] - m.x) * k; m.y += (tui[1] - m.y) * k; m.r += dt * 9; }
    this.ds = this.ds.filter((m) => m.hut < 1); if (!this.ds.length) { this.xoa(); return; }
    this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.clearRect(0, 0, this.cv.width, this.cv.height); this.c.setTransform(this.dpr, 0, 0, this.dpr, -this.x0 * this.dpr, -this.y0 * this.dpr); veRoi(this.c, this.ds, this.H / 440, mau);
  }
  hutHet(): void { for (const m of this.ds) if (!m.hut) m.hut = 0.001; }
  /** Món nằm dưới điểm này. */
  trung(x: number, y: number): MonRoi | null { let t: MonRoi | null = null, d = 1e9; for (const m of this.ds) { const q = Math.hypot(x - m.x, y - m.y); if (!m.hut && q < Math.max(m.hw, m.hh, 9) + 3 && q < d) { d = q; t = m; } } return t; }
  nay(m: MonRoi, tu: number): void { const s = m.x >= tu ? 1 : -1; m.nam = false; m.vy = -5.4 * this.H; m.vx = s * 0.9 * this.H; m.w = s * 11; }
  bo(m: MonRoi): void { this.ds = this.ds.filter((q) => q !== m); if (!this.ds.length) this.xoa(); }
  xoa(): void { this.ds = []; this.tuoi = 0; this.cv.style.display = 'none'; this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.clearRect(0, 0, this.cv.width, this.cv.height); }
  huy(): void { this.ds = []; this.cv.remove(); }
}
