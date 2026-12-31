/** Dấu vết từng con để lại ở chỗ bấm: vết cào, bụi giậm chân, cà rốt cắm, cờ, vòng quỹ đạo, nước, con dấu, chữ ký... */
import { chonTranh } from '../nhan-vat/khop/luoi';
import type { DoDung } from '../nhan-vat/khop/hinh';
declare const DO_KHOP: DoDung;
const V = '#46200f', giam = matchMedia('(prefers-reduced-motion: reduce)');
const VAO = 'cubic-bezier(.2,.9,.3,1)', NAY = 'cubic-bezier(.3,1.7,.5,1)';
type K = Keyframe[];
/** Người dùng tắt hiệu ứng, hoặc máy đang bật Giảm chuyển động. */
let tat = false;
export const datHieuUng = (b: boolean): void => { tat = !b; };
export const lang = (): boolean => tat || giam.matches;

const hop = (x: number, y: number, lau: number, html = ''): HTMLElement => { const e = document.createElement('div'); e.className = 'hu'; e.style.cssText = `left:${x}px;top:${y}px`; e.innerHTML = html; document.body.append(e); setTimeout(() => e.remove(), lau); return e; };
const svg = (r: number, trong: string): string => `<svg viewBox="-50 -50 100 100" style="width:${r * 2}px;height:${r * 2}px;margin:${-r}px">${trong}</svg>`;
const chay = (e: Element | null | undefined, k: K, duration: number, them: KeyframeAnimationOptions = {}): void => { e?.animate(k, { duration, fill: 'both', easing: VAO, ...them }); };
/** Món đồ trong tờ tranh chung, cao h px, neo ở (nx, ny) của món. */
export const mon = (ten: string, h: number, nx: number, ny: number): HTMLElement => {
  const m = DO_KHOP.mon[ten]!, [x, y, w, c] = m.o, k = h / c, e = document.createElement('div'); e.className = 'hu-mon';
  e.style.cssText = `width:${w * k}px;height:${h}px;margin:${-ny * h}px 0 0 ${-nx * w * k}px;background:url(${chonTranh('do', k * Math.min(3, Math.max(2, devicePixelRatio)))}) ${-x * k}px ${-y * k}px/${DO_KHOP.tam[0] * k}px ${DO_KHOP.tam[1] * k}px no-repeat;transform-origin:${nx * 100}% ${ny * 100}%`; return e;
};
/** Vài mẩu văng ra. goc: hướng giữa (độ, 0 là sang phải), xoe: bề rộng quạt. */
const vang = (e: HTMLElement, n: number, hinh: (i: number) => string, goc: number, xoe: number, xa: number, roi: number, lau: number): void => {
  for (let i = 0; i < n; i++) { const b = document.createElement('i'); b.innerHTML = hinh(i); e.append(b); const g = ((goc + (n > 1 ? (i / (n - 1) - 0.5) * xoe : 0)) * Math.PI) / 180, d = xa * (0.75 + ((i * 7) % 5) * 0.12), X = Math.cos(g) * d, Y = Math.sin(g) * d;
    chay(b, [{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${X * 0.7}px,${Y}px) scale(1)`, opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${X}px,${Y * 0.4 + roi}px) scale(.5)`, opacity: 0 }], lau, { delay: (i % 3) * 18 }); }
};
const cham = (mau: string, c: number): string => `<svg viewBox="-10 -10 20 20" style="width:${c}px;height:${c}px;margin:${-c / 2}px"><circle r="7.500" fill="${mau}" stroke="${V}" stroke-width="3"/></svg>`;
const giot = (c: number): string => `<svg viewBox="-10 -12 20 24" style="width:${c}px;height:${c * 1.2}px;margin:${-c * 0.6}px ${-c / 2}px"><path d="M0-10C5-3 7 1 7 4A7 7 0 0 1-7 4C-7 1-5-3 0-10Z" fill="#8fd3f4" stroke="${V}" stroke-width="2.600"/></svg>`;

const KIEU: Record<string, (x: number, y: number, H: number, ben: number, tu: [number, number] | undefined, lai: boolean) => void> = {
  /** Ba vết cào xé chéo. */
  cao(x, y, H, ben) {
    const e = hop(x, y, 720, svg(H * 0.42, [-15, 0, 15].map((d, i) => { const p = `M${-ben * -20 + d} ${-26 + Math.abs(i - 1) * 5}Q${d + ben * 4} 0 ${ben * -20 + d} ${26 - Math.abs(i - 1) * 5}`; return `<path pathLength="1" d="${p}" stroke="${V}" stroke-width="9"/><path pathLength="1" d="${p}" stroke="#ffb02e" stroke-width="3.500"/>`; }).join('')));
    e.querySelectorAll('path').forEach((p, i) => { p.setAttribute('class', 'net'); chay(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 130, { delay: (i >> 1) * 35 }); }); chay(e.firstElementChild, [{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], 700);
  },
  /** Vỗ nhẹ: vòng nhỏ và ba nét. */
  cham(x, y, H, _b, _t, lai) { const e = hop(x, y, 460, svg(H * (lai ? 0.26 : 0.32), `<circle r="20" fill="none" stroke="${V}" stroke-width="5"/>${[-60, 0, 60].map((g) => `<path d="M0-30V-42" transform="rotate(${g})" stroke="${V}" stroke-width="5"/>`).join('')}`)); chay(e.firstElementChild, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.1)', opacity: 0 }], 430); },
  /** Giậm mạnh: vòng chấn động dẹt và bụi dạt hai bên. */
  bui(x, y, H, _b, _t, lai) {
    const k = lai ? 0.62 : 1, e = hop(x, y, 720, `<svg viewBox="-60 -24 120 48" style="width:${H * 1.5 * k}px;height:${H * 0.6 * k}px;margin:${-H * 0.3 * k}px ${-H * 0.75 * k}px"><ellipse rx="50" ry="15" fill="none" stroke="${V}" stroke-width="4"/><ellipse rx="34" ry="9" fill="none" stroke="#ffb02e" stroke-width="3.500"/></svg>`);
    chay(e.firstElementChild, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.12)', opacity: 0 }], 520);
    vang(e, lai ? 2 : 4, () => cham('#f6e3c8', H * 0.16 * k), 0, 26, H * 0.62 * k, -H * 0.06, 560); vang(e, lai ? 2 : 4, () => cham('#f6e3c8', H * 0.16 * k), 180, 26, H * 0.62 * k, -H * 0.06, 560);
  },
  /** Củ cà rốt bay từ tay tới chỗ bấm. */
  nem(x, y, H, _b, tu) {
    const [a, b] = tu ?? [x, y], e = hop(0, 0, 260), m = mon('ca-rot', H * 0.18, 0.96, 0.55), s = x < a ? -1 : 1; e.append(m); const g = (k: number): string => { const X = a + (x - a) * k, Y = b + (y - b) * k - 4 * H * 0.35 * k * (1 - k), dx = x - a, dy = y - b - 4 * H * 0.35 * (1 - 2 * k); return `translate(${X}px,${Y}px) rotate(${Math.atan2(dy, dx)}rad) scaleY(${s})`; };
    chay(m, Array.from({ length: 13 }, (_, i) => ({ transform: g(i / 12) })), 230, { easing: 'linear' });
  },
  /** Cắm phập, đuôi rung bần bật rồi mờ đi. */
  carot(x, y, H, ben) {
    const e = hop(x, y, 1300), m = mon('ca-rot', H * 0.18, 0.96, 0.55), g = ben < 0 ? 38 : 142, s = ben < 0 ? 1 : -1; e.append(m); const o = (d: number, op = 1): Keyframe => ({ transform: `rotate(${g + d}deg) scaleY(${s})`, opacity: op });
    chay(m, [o(0), o(13), o(-10), o(7), o(-5), o(2), o(0), o(0), o(0), o(0, 0)], 1250, { easing: 'linear' }); vang(e, 5, () => cham('#ff9a1f', H * 0.09), -90, 150, H * 0.4, H * 0.22, 620);
  },
  /** Lá cờ đứng lại phấp phới một lúc. */
  co(x, y, H, ben) {
    const e = hop(x, y, 2100), m = mon('co', H * 0.42, 0.12, 0.98); e.append(m); const o = (r: number, k: number, op = 1): Keyframe => ({ transform: `rotate(${r}deg) scaleX(${-ben * k})`, opacity: op });
    chay(m, [o(9, 1), o(-7, 0.94), o(4, 1.03), o(-2, 0.95), o(2, 1.02), o(-1, 0.95), o(1, 1.02), o(0, 0.96), o(0, 1), o(0, 1, 0)], 2050, { easing: 'ease-in-out' }); vang(e, 3, () => cham('#e8e1d6', H * 0.12), 0, 30, H * 0.36, -H * 0.05, 520); vang(e, 3, () => cham('#e8e1d6', H * 0.12), 180, 30, H * 0.36, -H * 0.05, 520);
  },
  /** Chỗ bấm thành hành tinh nhỏ có vành, sao bật ra khi bay hết vòng. */
  quyDao(x, y, H) {
    const e = hop(x, y, 1100, svg(H * 0.36, `<g fill="none" stroke-width="5"><path d="M-36 8C-60 28 60-4 38-12" stroke="${V}" stroke-width="10"/></g><circle r="22" fill="#f7a04b" stroke="${V}" stroke-width="5"/><path d="M-19-4Q0 5 20-6" fill="none" stroke="#ffd9a0" stroke-width="6"/><path d="M-36 8C-50 26 52 10 38-12" fill="none" stroke="${V}" stroke-width="11"/><path d="M-36 8C-50 26 52 10 38-12" fill="none" stroke="#fff6dd" stroke-width="4.500"/>`));
    chay(e.firstElementChild, [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.1) rotate(4deg)', offset: 0.22 }, { transform: 'scale(1) rotate(0)', offset: 0.32 }, { transform: 'scale(1) rotate(8deg)', offset: 0.8 }, { transform: 'scale(0) rotate(40deg)' }], 1000);
    setTimeout(() => vang(hop(x, y, 700), 6, () => `<svg viewBox="-12 -12 24 24" style="width:${H * 0.17}px;height:${H * 0.17}px;margin:${-H * 0.085}px"><path d="M0-10 2.800-3.500 10-3 4.500 1.700 6.300 8.500 0 4.800-6.300 8.500-4.500 1.700-10-3-2.800-3.500Z" fill="#ffd23f" stroke="${V}" stroke-width="2.400" stroke-linejoin="round"/></svg>`, -90, 300, H * 0.5, 0, 620), 640);
  },
  /** Mổ: mấy hạt vụn nảy lên. */
  mo(x, y, H, ben, _t, lai) { const e = hop(x, y, 620, svg(H * 0.24, [-70, -25, 25, 70].map((g) => `<path d="M0-22V-40" transform="rotate(${g})" stroke="${V}" stroke-width="7"/>`).join(''))); chay(e.firstElementChild, [{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: 0.5 }, { transform: 'scale(1.15)', opacity: 0 }], 300); vang(e, lai ? 3 : 4, (i) => cham(i % 2 ? '#ffd23f' : '#f6e3c8', H * 0.09), -90 + ben * 16, 110, H * 0.42, H * 0.3, 540); },
  /** Nước toé. */
  nuoc(x, y, H, ben) {
    const e = hop(x, y, 900, `<svg viewBox="-60 -20 120 40" style="width:${H * 1.5}px;height:${H * 0.5}px;margin:${-H * 0.1}px ${-H * 0.75}px"><ellipse rx="52" ry="12" fill="#bfe6fa" fill-opacity=".7" stroke="${V}" stroke-width="3.500"/><ellipse rx="26" ry="5" fill="none" stroke="#fff" stroke-width="3"/></svg>`);
    chay(e.firstElementChild, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: 0.5 }, { transform: 'scale(1.2)', opacity: 0 }], 820); vang(e, 9, (i) => giot(H * (0.13 + (i % 3) * 0.03)), -90 - ben * 14, 130, H * 0.72, H * 0.34, 720);
  },
  /** Soi ra dấu vết: vòng kính quét rồi hiện dấu chấm than. */
  soi(x, y, H) {
    const e = hop(x, y, 1500, svg(H * 0.4, `<g class="v" fill="none"><circle r="34" stroke="${V}" stroke-width="5" stroke-dasharray="16 11"/></g><g class="c"><path d="M-6-24H6L3 6H-3Z" fill="#e5392c" stroke="${V}" stroke-width="4.500" stroke-linejoin="round"/><circle cy="18" r="5.500" fill="#e5392c" stroke="${V}" stroke-width="4.500"/></g>`));
    chay(e.querySelector('.v'), [{ transform: 'scale(.3) rotate(0)', opacity: 0 }, { transform: 'scale(1) rotate(50deg)', opacity: 1, offset: 0.2 }, { transform: 'scale(1) rotate(170deg)', opacity: 1, offset: 0.8 }, { transform: 'scale(1.2) rotate(200deg)', opacity: 0 }], 1350, { easing: 'linear' }); chay(e.querySelector('.c'), [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 300, { delay: 640, easing: NAY }); chay(e, [{ opacity: 1 }, { opacity: 0 }], 200, { delay: 1250 });
  },
  /** Dấu son đóng lại trên màn hình. */
  dau(x, y, H, _b, _t, lai) {
    document.querySelectorAll('.hu.dau').forEach((e) => { if (Math.hypot(parseFloat((e as HTMLElement).style.left) - x, parseFloat((e as HTMLElement).style.top) - y) < H * 0.5) e.remove(); });
    const e = hop(x, y, 1700, svg(H * 0.36, `<g transform="rotate(-12)" fill="none" stroke="#d8342b"><circle r="40" stroke-width="5.500"/><circle r="31" stroke-width="2.500"/><path d="M-15 1-4 13 17-12" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`)); e.classList.add('dau');
    chay(e.firstElementChild, [{ transform: 'scale(1.25)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: 0.06 }, { transform: 'scale(1)', opacity: 1, offset: 0.12 }, { transform: 'scale(1)', opacity: 1, offset: 0.75 }, { transform: 'scale(1)', opacity: 0 }], 1650); if (!lai) vang(e, 4, () => cham('#d8342b', H * 0.06), 0, 360, H * 0.42, 0, 380);
  },
  /** Chữ ký chạy theo ngòi bút. */
  ky(x, y, H, ben) {
    const p = 'M-6-6C-14-30 10-34 4-8S-16 22-6 10 14-14 16-2 12 12 20 4 28-10 30 0 28 10 38 2 52-8 58-4', e = hop(x, y, 2300, `<svg viewBox="-50 -50 130 100" style="width:${H * 0.86}px;height:${H * 0.66}px;margin:${-H * 0.33}px ${-H * (ben > 0 ? 0.62 : 0.33)}px"><path class="net" pathLength="1" d="${p}" stroke="#fff" stroke-width="9"/><path class="net" pathLength="1" d="${p}" stroke="#26356f" stroke-width="4.500"/><path class="net" pathLength="1" d="M-20 24Q20 16 62 20" stroke="#26356f" stroke-width="4"/></svg>`), ds = e.querySelectorAll('.net');
    chay(ds[0], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 430, { easing: 'linear' }); chay(ds[1], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 430, { easing: 'linear' }); chay(ds[2], [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 130, { delay: 440 }); chay(e, [{ opacity: 1 }, { opacity: 0 }], 350, { delay: 1900 });
  },
};
export const hieuUng = (kieu: string, x: number, y: number, H: number, ben: number, tu?: [number, number], lai = false): void => { if (!lang()) KIEU[kieu]?.(x, y, H, ben, tu, lai); };
