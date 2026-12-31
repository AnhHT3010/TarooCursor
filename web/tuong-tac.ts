import { lang } from './hieu-ung';
import { taoXe } from './xe';
import { doDuoc, type The, type ViecKeo } from '../nhan-vat/kieu';
/** Nối nhân vật với việc tay bạn đang làm: dây kéo cửa sổ, vòng sóng khi nhấn nút. Kéo tệp thì không vẽ gì thêm: macOS đã vẽ chính tệp của bạn dưới con trỏ, nhân vật chỉ chạy tới đỡ bên dưới. */
const V = '#46200f';
const CO_DAY = new Set<ViecKeo>(['cuaSo', 'coGian']);

export const tuongTac = (the: () => The | null, chuot: { x: number; y: number }) => {
  let viec: ViecKeo | null = null, raf = 0, day: SVGSVGElement | null = null, xe: ReturnType<typeof taoXe> | null = null;
  const xoa = (): void => { day?.remove(); day = null; xe?.bo(); xe = null; };
  const nhip = (n: number): void => {
    raf = 0; const t = the(), o = t?.o(); if (!viec || !o) { xoa(); return; }
    if (o.xe) (xe ??= taoXe()).ve(chuot.x, chuot.y, o.xe.ben, o.xe.day, n);
    if (day) {
      const ben = chuot.x < o.x ? -1 : 1, ax = o.day?.[0] ?? o.x + ben * o.cao * 0.2, ay = o.day?.[1] ?? o.y - o.cao * 0.36, d = Math.hypot(chuot.x - ax, chuot.y - ay), chung = o.day ? Math.max(3, o.cao * 0.42 - d * 0.3) : Math.max(4, o.cao * 0.75 - d * 0.28), mx = (ax + chuot.x) / 2, my = (ay + chuot.y) / 2 + chung + Math.sin(n / 90) * 1.5;
      day.innerHTML = `<g fill="none" stroke-linecap="round"><path d="M${ax} ${ay}Q${mx} ${my} ${chuot.x} ${chuot.y}" stroke="${V}" stroke-width="5.500"/><path d="M${ax} ${ay}Q${mx} ${my} ${chuot.x} ${chuot.y}" stroke="#f3b562" stroke-width="2.600"/></g><circle cx="${ax}" cy="${ay}" r="4.500" fill="#f3b562" stroke="${V}" stroke-width="2"/>`;
    }
    raf = requestAnimationFrame(nhip);
  };
  const batDau = (k: ViecKeo): void => {
    // Đã kéo món gì thì giữ nguyên tới lúc thả; chỉ đổi khi tưởng là bôi chữ, kéo cửa sổ mà hoá ra là kéo đồ.
    if (k === viec || doDuoc(viec)) return; xoa(); viec = k; const t = the(); if (!t) return; t.keo?.(k);
    if (CO_DAY.has(k) || t.o().day) { day = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); day.setAttribute('class', 'day-keo'); document.body.append(day); }
    if ((day || t.o().xe) && !raf) raf = requestAnimationFrame(nhip);
  };
  /** Vòng sóng và tia nhỏ ở chỗ con trỏ. */
  const song = (cx: number, cy: number, lon: number): void => { if (lang()) return; const e = document.createElement('div'); e.className = 'song'; e.style.cssText = `left:${cx}px;top:${cy}px;--r:${lon}px`; e.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="--g:${i * 60 + 20}deg"></i>`).join(''); document.body.append(e); setTimeout(() => e.remove(), 520); };
  /** Cú chạm vào chỗ bấm: sao nổ, vệt lực và bụi bay ra từ phía bị đá. ben: -1 nhân vật đứng bên trái, 1 bên phải. */
  const no = (cx: number, cy: number, r: number, ben: number): void => {
    if (lang()) return; const e = document.createElement('div'); e.className = 'no'; e.style.cssText = `left:${cx}px;top:${cy}px;--r:${r}px`;
    const sao = (n: number, a: number, b: number): string => Array.from({ length: n * 2 }, (_, i) => { const g = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? b : a * (i % 4 ? 0.84 : 1); return `${(Math.cos(g) * q).toFixed(1)},${(Math.sin(g) * q).toFixed(1)}`; }).join(' ');
    const huong = ben < 0 ? 0 : 180, tia = [-52, -26, 0, 26, 52].map((g, i) => `<i style="--g:${huong + g}deg;--d:${i % 2 ? 0.8 : 1}"></i>`).join(''), bui = [-1, 0, 1].map((k) => `<b style="--x:${-ben * r * (0.9 + Math.abs(k) * 0.35)}px;--y:${k * r * 0.6 + r * 0.25}px;--s:${0.7 + (k + 1) * 0.2}"></b>`).join('');
    e.innerHTML = `<svg viewBox="-34 -34 68 68"><polygon points="${sao(8, 31, 17)}" fill="#ffb02e" stroke="${V}" stroke-width="3" stroke-linejoin="round"/><polygon points="${sao(8, 18, 10)}" fill="#fff6dd"/></svg>${tia}${bui}`;
    document.body.append(e); setTimeout(() => e.remove(), 620);
  };
  /** Bấm phải: vòng mảnh toả ra cùng mấy ngôi sao bốn cánh lấp lánh. */
  const lapLanh = (cx: number, cy: number, r: number): void => {
    if (lang()) return; const e = document.createElement('div'); e.className = 'lanh'; e.style.cssText = `left:${cx}px;top:${cy}px;--r:${r}px`;
    e.innerHTML = [[-0.9, -0.8, 1], [0.95, -1, 0.75], [1.1, 0.45, 1.05], [-0.75, 0.75, 0.65]].map(([x, y, s], i) => `<svg viewBox="-12 -12 24 24" style="--x:${x! * r}px;--y:${y! * r}px;--s:${s};animation-delay:${i * 55}ms"><path d="M0-10Q1.500-1.500 10 0 1.500 1.500 0 10-1.500 1.500-10 0-1.500-1.500 0-10Z" fill="#7fd3ac" stroke="${V}" stroke-width="2" stroke-linejoin="round"/></svg>`).join('');
    document.body.append(e); setTimeout(() => e.remove(), 900);
  };
  const ketThuc = (): ViecKeo | null => {
    const k = viec; viec = null; const t = the(); t?.keo?.(null); xe?.xong(); xe = null; day?.remove(); day = null;
    if (k && !CO_DAY.has(k) && k !== 'boi') song(chuot.x, chuot.y, 26);
    return k;
  };
  return { batDau, ketThuc, song, no, lapLanh, get viec() { return viec; } };
};
