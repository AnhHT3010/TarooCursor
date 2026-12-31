import type { KieuDau } from './cai-dat';

/** Bàn chân chuột túi: gót hẹp, lòng bàn dài, ngón giữa to vươn xa, ngón ngoài nhỏ. Mũi ngón giữa là điểm bấm (0, 0). */
export const HINH_CHAN = '<g transform="rotate(-28)"><path d="M0 0C3.2 1.6 4.3 5.4 3.6 9C3 12 -2.8 12 -3.3 9C-3.9 5.4 -3 1.6 0 0ZM6.6 7.4C9 7.6 9.8 10.6 9 13C8.3 15 5.9 14.8 5.5 12.8C5.1 10.8 5.2 8 6.6 7.4ZM-5.9 9.6C-7.7 9.9 -8.2 12.3 -7.4 14.1C-6.7 15.5 -4.9 15.2 -4.7 13.6C-4.5 12 -4.8 10 -5.9 9.6ZM-3.9 16.4C-1.6 14.4 3.2 14.4 5 16.6C6.4 20.4 4.8 28.4 3.2 33.8C2.2 37 -1.7 37 -2.8 33.8C-4.6 28.4 -5.4 20.6 -3.9 16.4Z"/></g>';
export const HINH_CHAM = '<circle r="5.5"/>';
const O_CHU = 'input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file],[type=image]),textarea,[contenteditable]:not([contenteditable=false])';
/** Phần tử ở lớp trên cùng của trình duyệt che mất dấu, nên ở đó để nguyên con trỏ thật. */
const LOP_TREN = 'dialog:modal,:popover-open,:fullscreen:not(:root)';

/** Chỗ kéo thả, khung nhúng, trình xem: con trỏ do nơi đó lo, không thay. */
const THAT = 'iframe,embed,object,video,[draggable=true],[data-con-tro-that]';

export interface Dau {
  dat(kieu: KieuDau, oChu: boolean, z: number): void;
  /** Loại con trỏ thật của trang ở chỗ đang trỏ. */
  loai(): string;
  readonly an: boolean;
  destroy(): void;
}
/** Dấu thay con trỏ. Con trỏ thật chỉ bị ẩn sau khi có chuột thật di chuyển, và luôn được trả lại khi tắt. */
export const taoDau = (doc: Document, them = ''): Dau => {
  const that = them ? `${THAT},${them}` : THAT, giu = `${LOP_TREN},${that}`;
  const win = doc.defaultView!, goc = doc.documentElement, LOP = 'taroo-an-con-tro';
  const css = doc.createElement('style');
  // Dòng đầu trả lại 'auto' cho gốc của vùng giữ con trỏ thật (cursor được thừa kế), nhưng nhẹ hơn mọi luật của trang.
  css.textContent = `:where(html.${LOP}) :where(${giu}){cursor:auto}html.${LOP}, html.${LOP} :not(:is(${giu}), :is(${giu}) *){cursor:none!important}html.${LOP} :is(${O_CHU}):not(#_){cursor:text!important}@media print{[data-taroo]{display:none!important}}`;
  const el = doc.createElement('div'); el.setAttribute('aria-hidden', 'true'); el.dataset.taroo = 'dau';
  Object.assign(el.style, { position: 'fixed', left: '0', top: '0', width: '0', height: '0', pointerEvents: 'none', visibility: 'hidden', willChange: 'transform' });
  let kieu: KieuDau = 'thuong', oChu = false, an = false, x = 0, y = 0, co = false, dich: Element | null = null, nhan = false, dangChu = false, dangTren = false;
  const nho = new WeakMap<Element, { v: string; t: number }>();
  const ve = (): void => {
    const hien = an && co && !dangTren && (!dangChu || oChu);
    el.style.visibility = hien ? 'visible' : 'hidden';
    // Ở ô chữ, dấu lùi sang bên để không che con trỏ chữ.
    el.style.transform = `translate3d(${x + (dangChu ? 9 : 0)}px,${y + (dangChu ? 7 : 0)}px,0)`;
    (el.firstElementChild as SVGElement | null)?.style.setProperty('transform', nhan ? 'scale(.84)' : 'none');
  };
  const doi = (): void => { const can = kieu !== 'thuong' && co; if (can === an) return; an = can; goc.classList.toggle(LOP, can); };
  const xet = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') { co = false; doi(); ve(); return; }
    co = true; x = e.clientX; y = e.clientY; doi();
    const t = e.target instanceof Element ? e.target : null;
    if (t !== dich) { dich = t; dangChu = !!t?.closest(O_CHU); let tren = false; try { tren = !!t?.closest(giu); } catch { /* Trình duyệt cũ. */ } dangTren = tren; }
    ve();
  };
  const ac = new AbortController(), o = { signal: ac.signal, passive: true, capture: true } as const;
  win.addEventListener('pointermove', xet, o);
  win.addEventListener('pointerdown', (e) => { nhan = true; xet(e); }, o);
  for (const k of ['pointerup', 'pointercancel'] as const) win.addEventListener(k, () => { nhan = false; ve(); }, o);
  doc.addEventListener('pointerout', (e) => { if (!e.relatedTarget) { co = false; dich = null; doi(); ve(); } }, o);
  // Đang kéo thả thật (kể cả file từ ngoài vào): trình duyệt tự vẽ con trỏ.
  for (const k of ['dragstart', 'dragenter', 'dragover'] as const) doc.addEventListener(k, () => { if (!co) return; co = false; dich = null; nhan = false; doi(); ve(); }, o);
  doc.head.append(css); doc.body.append(el);
  return {
    dat: (k, c, z) => {
      kieu = k; oChu = c; el.style.zIndex = String(z);
      el.innerHTML = k === 'thuong' ? '' : `<svg width="1" height="1" style="overflow:visible;display:block;transition:transform 90ms ease-out" stroke="#fff6ea" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke" fill="#46200f">${k === 'chan' ? HINH_CHAN : HINH_CHAM}</svg>`;
      doi(); ve();
    },
    loai: () => {
      if (!dich?.isConnected) return 'auto';
      const c = nho.get(dich), now = win.performance.now();
      if (c && now - c.t < 700) return c.v;
      // Tạm bỏ lớp ẩn trong lúc đọc để biết con trỏ thật của trang.
      if (an) goc.classList.remove(LOP);
      const v = win.getComputedStyle(dich).cursor.split(',').pop()!.trim();
      if (an) goc.classList.add(LOP);
      nho.set(dich, { v, t: now });
      return v;
    },
    get an() { return an; },
    destroy: () => { ac.abort(); an = false; goc.classList.remove(LOP); if (!goc.classList.length) goc.removeAttribute('class'); css.remove(); el.remove(); },
  };
};
