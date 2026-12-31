/**
 * Tìm chỗ cho Taroo đứng trên trang thật: mép trên của thẻ, đầu đề, cạnh nút, góc trang.
 * Chỉ đọc vị trí và loại phần tử. Không bấm, không sửa, không lưu nội dung.
 */
export interface ChoDau {
  /** null: đứng ở mép dưới màn hình, ngang tại ox, cao hơn mép oy. */
  el: Element | null;
  /** Vị trí so với phần tử: phần của bề rộng, bề cao, rồi cộng thêm px. */
  ax: number; ay: number; ox: number; oy: number;
}
/** Phần tử người dùng đang cần dùng: không đứng đè lên. */
const CAN = 'a[href],button,input,select,textarea,label,summary,[role=button],[role=option],[role=tab],[role=switch],[role=radio],[contenteditable]:not([contenteditable=false])';
const NOI = 'dialog,[role=dialog],[role=menu],[role=listbox],[aria-live],iframe,embed,object,video';
const DAU = 'h1,h2,h3,article,section,aside,form,li,[class*=card],[class*=tile],[class*=btn],button';
const TRANG_TRI = 'img[alt=""],svg[aria-hidden=true],i[aria-hidden=true],[class*=badge]';

export interface TimCho {
  /** Đứng ở (x, y) thì che mất gì: 0 không gì, 2 phần trống của thẻ lớn bấm được, 3 chữ, 10 nút, ô nhập, thanh nổi hay hộp thoại. */
  che(x: number, y: number): number;
  noi(c: ChoDau): { x: number; y: number } | null;
  /** Các chỗ đậu được quanh (x, y), đã xáo thứ tự. */
  quanh(x: number, y: number, xaNhat: number): ChoDau[];
  /** Góc dưới còn trống nhất. */
  goc(): { x: number; y: number };
  trangTri(x: number, y: number): HTMLElement | null;
}
export const taoTimCho = (doc: Document, cao: () => number, day: () => number, chon = DAU): TimCho => {
  const win = doc.defaultView!;
  const dinh = (e: Element): boolean => { for (let q: Element | null = e, i = 0; q && q !== doc.body && i < 14; q = q.parentElement, i++) { const p = win.getComputedStyle(q).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  /** Có dòng chữ của chính phần tử này nằm trong ô không. */
  const coChu = (e: Element, l: number, t: number, r: number, b: number): boolean => {
    for (const n of e.childNodes) {
      if (n.nodeType !== 3 || !n.nodeValue?.trim()) continue;
      const g = doc.createRange(); g.selectNodeContents(n);
      for (const q of g.getClientRects()) if (q.right > l && q.left < r && q.bottom > t && q.top < b) return true;
    }
    return false;
  };
  const che = (x: number, y: number): number => {
    const h = cao(), l = x - h * 0.28, r = x + h * 0.28, t = y - h * 0.94, b = y - 3, xet = new Set<Element>(); let d = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      const e = doc.elementFromPoint(l + ((r - l) * i) / 2, t + ((b - t) * j) / 3); if (!e || xet.has(e)) continue; xet.add(e);
      if (e.closest(NOI)) return 10;
      const nut = e.closest(CAN); if (nut) { const q = nut.getBoundingClientRect(); if (q.width * q.height < 26000 || nut.matches('input,textarea,select')) return 10; d = Math.max(d, 2); }
      if (d < 3 && coChu(e, l, t, r, b)) d = 3;
      if (dinh(e)) return 10;
    }
    return d;
  };
  const noi = (c: ChoDau): { x: number; y: number } | null => {
    if (!c.el) return { x: c.ox, y: day() + c.oy };
    if (!c.el.isConnected) return null;
    const r = c.el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null;
    const x = r.left + c.ax * r.width + c.ox, y = r.top + c.ay * r.height + c.oy, h = cao();
    return y < h * 0.9 || y > win.innerHeight - 2 || x < h * 0.2 || x > win.innerWidth - h * 0.2 ? null : { x, y };
  };
  const quanh = (x: number, y: number, xaNhat: number): ChoDau[] => {
    const h = cao(), ra: ChoDau[] = [], W = win.innerWidth, H = win.innerHeight; let dem = 0;
    const ds = [...doc.querySelectorAll(chon)].sort(() => Math.random() - 0.5);
    for (const el of ds) {
      if (ra.length >= 3 || dem > 26) break;
      const r = el.getBoundingClientRect();
      if (r.width < 28 || r.height < 12 || r.bottom < 0 || r.top > H - 20 || r.right < 0 || r.left > W) continue;
      const nut = el.matches('button,[class*=btn]'), thu: ChoDau[] = [];
      if (nut) { if (r.width < 260) for (const b of [0, 1]) thu.push({ el, ax: b, ay: 1, ox: (b ? 1 : -1) * h * 0.46, oy: 0 }); }
      else if (r.width > h * 1.1) { const le = (h * 0.4) / r.width; for (const k of [0.12, 0.5, 0.88]) thu.push({ el, ax: Math.min(1 - le, Math.max(le, k)), ay: 0, ox: 0, oy: 1 }); }
      thu.sort(() => Math.random() - 0.5);
      for (const c of thu) {
        const p = noi(c); if (!p || Math.hypot(p.x - x, p.y - y) > xaNhat || Math.hypot(p.x - x, p.y - y) < h * 0.6) continue;
        dem++;
        // Phải nhìn thấy đúng phần tử đó ở dưới chân, và phía trên chân không che gì.
        const duoi = doc.elementFromPoint(p.x - c.ox * 1.4, p.y + (nut ? -r.height / 2 : 5)); if (!duoi || !(el.contains(duoi) || duoi.contains(el))) continue;
        if (che(p.x, p.y) < 3) { ra.push(c); break; }
      }
    }
    return ra;
  };
  return {
    che, noi, quanh,
    goc: () => {
      const h = cao(), W = win.innerWidth; let tot = { x: W - h * 0.5, y: day() }, d = Infinity;
      for (const len of [0, 60, 130, 200]) for (const x of [W - h * 0.45, h * 0.45]) { const y = day() - len, q = che(x, y) + len / 40; if (q < d) { d = q; tot = { x, y }; } }
      return tot;
    },
    trangTri: (x, y) => {
      const h = cao(); let tot: HTMLElement | null = null, xa = h * 1.9;
      for (const e of doc.querySelectorAll<HTMLElement>(TRANG_TRI)) {
        const r = e.getBoundingClientRect(); if (!r.width || r.width > 240 || r.height > 240) continue;
        const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < xa && typeof e.animate === 'function') { xa = d; tot = e; }
      }
      return tot;
    },
  };
};
