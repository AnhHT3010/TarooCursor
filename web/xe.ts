import { XE } from '../nhan-vat/khop/keo';
import { mon } from './hieu-ung';
/** Xe cà rốt của thỏ: thùng xe nằm dưới tệp bạn đang kéo nên tệp trông như ngồi trong xe; bánh lăn theo đúng quãng đường. */
const V = '#46200f';
export const taoXe = () => {
  const e = document.createElement('div'); e.className = 'xe-tho'; const day = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); day.setAttribute('class', 'day-keo');
  const lon = document.createElement('div'), than = document.createElement('div'), r = XE.banh, T = mon('xe', XE.dai * 0.43, 0.5, 1), b = [-1, 1].map((k) => { const m = mon('banh', r * 2, 0.5, 0.5); m.style.left = `${k * XE.dai * 0.25}px`; m.style.top = `${-r}px`; return m; });
  than.style.cssText = `position:absolute;left:0;top:${-r * 0.9}px`; than.append(T); lon.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0'; lon.append(than, ...b); e.append(lon); document.body.append(day, e);
  let cu = NaN, quang = 0, ngh = 0; const t0 = performance.now(); let truoc = t0;
  return {
    ve(x: number, y: number, ben: number, tay: [number, number], n: number): void {
      const dx = Number.isNaN(cu) ? 0 : x - cu, dt = Math.min(0.05, Math.max(0.001, (n - truoc) / 1000)); cu = x; truoc = n; quang += dx; ngh += (Math.max(-9, Math.min(9, (dx / dt) * -0.006)) - ngh) * (1 - Math.exp(-dt * 9));
      const k = Math.min(1, (n - t0) / 220), no = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, dat = y + XE.day, s = Math.max(-1, Math.min(1, ben * 2.2)), nay = Math.abs(Math.sin(quang / 17)) * Math.min(1, Math.abs(dx) / 4) * 1.8;
      e.style.translate = `${x}px ${dat}px`; lon.style.transform = `scale(${no})`; than.style.transform = `translateY(${-nay}px) rotate(${ngh}deg) scaleX(${Math.abs(s) < 0.12 ? 0.12 : s})`;
      for (const m of b) m.style.transform = `rotate(${(quang / r) * 57.3}deg)`;
      const ax = x + s * XE.dai * 0.45, ay = dat - r - XE.dai * 0.2, mx = (ax + tay[0]) / 2, my = (ay + tay[1]) / 2 + 7 + 3 * Math.sin(quang / 17), d = `M${ax} ${ay}Q${mx} ${my} ${tay[0]} ${tay[1]}`;
      day.innerHTML = `<g fill="none" stroke-linecap="round" opacity="${k}"><path d="${d}" stroke="${V}" stroke-width="5"/><path d="${d}" stroke="#a66bc4" stroke-width="2.200"/></g><circle cx="${ax}" cy="${ay}" r="4" fill="#ffc93c" stroke="${V}" stroke-width="2"/>`;
    },
    /** Thả tệp: xe nảy lên rồi thu nhỏ lại. */
    xong(): void { day.remove(); e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-10px) scale(1.06)', opacity: 1, offset: 0.35 }, { transform: 'translateY(0) scale(.2)', opacity: 0 }], { duration: 420, easing: 'ease-in-out', fill: 'both' }).onfinish = () => e.remove(); },
    bo(): void { day.remove(); e.remove(); },
  };
};
