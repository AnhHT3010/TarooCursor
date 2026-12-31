import { doDuoc } from '../kieu';
import { taoBam } from '../bam';
import type { Cham, CaiDatNhanVat, LoaiNhanVat, LoiNoi, Man, Nguon, ViecKeo } from '../kieu';
import { BAM, taoKeo } from '../khop/keo';
import { CU, NET, type Cu } from '../khop/rieng';
import { HUONG_NHIN, LAN_TRON } from '../khop/nep';
import { DAI, dang, tam, TEN_TAM, type Dang } from './dang';

/** Cách vẽ một nhân vật: ảnh rời nghiêng ngả như rối giấy, hoặc dải khung vẽ tay (thư mục thu). Phần sống, chạy, bay, ngủ dưới đây dùng chung. */
export interface BoVe {
  DAI: Record<string, number>; dang: typeof dang; lan: string;
  hinh(n: Nguon, truoc: boolean): { el: HTMLElement; doi: (ten: string, t: number, giay: number, h: { vx: number; vy: number; lat?: number; huong?: number; lan?: number }) => void; co: (cao: number) => void; /** Điểm trên người lúc này; và điểm chạm của một động tác ở giây t. */ moc?: (ten: string) => [number, number]; cham?: (dongTac: string, t: number, ten: string) => [number, number] };
  /** Động tác khi bấm trái, bấm phải, chọc vào người, tự chơi. */
  bam: string; phai: string; choc: string[]; choi: string[];
  /** Nhân vật có khớp: dáng tự nối mượt, biết đạp nút, ngồi nghỉ; những cú nén, nghiêng thêm ở đây thì thôi. */
  khop?: (id: string) => boolean;
}

/** Nhân vật làm từ một tấm ảnh hay một emoji: cả hình nghiêng, nén, giãn, nhảy như một con rối giấy. */
const kep = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
/** Thân nhân vật: một ảnh, hoặc ảnh chính cộng các tấm dáng xếp chồng để đổi dáng không bị nháy. */
const taoHinh: BoVe['hinh'] = (n, truoc) => {
  const el = document.createElement('div'); el.className = 'nd-than';
  if (!n.hinh) { const e = document.createElement('span'); e.className = 'nd-chu'; e.textContent = n.emoji ?? '⭐'; el.append(e); return { el, doi: () => {}, co: () => {} }; }
  const co = new Map<string, HTMLImageElement>(); let nay = '?';
  const lay = (t: string): HTMLImageElement => { let i = co.get(t); if (!i) { i = new Image(); i.src = t ? n.hinh!.replace('.png', `-${t}.png`) : n.hinh!; i.alt = ''; i.draggable = false; i.className = 'nd-anh'; i.style.opacity = '0'; co.set(t, i); el.append(i); } return i; };
  if (n.dang && truoc) for (const t of ['', ...TEN_TAM]) lay(t);
  return { el, co: () => {}, doi: (ten, tt) => { const m = n.dang ? tam(ten, tt) : ''; if (m === nay) return; const cu = co.get(nay); lay(m).style.opacity = '1'; if (cu) cu.style.opacity = '0'; nay = m; } };
};
const ap = (el: HTMLElement, d: Dang, lat: number): void => { const c = (d.tam ?? 0) * 100; el.style.transform = `translate(${d.x * 100}%, ${-d.y * 100 - c}%) rotate(${d.g * lat}deg) translateY(${c}%) scale(${d.sx * lat}, ${d.sy})`; };
/** Chênh lệch hai góc, -180..180. */
const lech2 = (a: number, b: number): number => ((((a - b) % 360) + 540) % 360) - 180;
const S2 = Math.sin, giamDong = matchMedia('(prefers-reduced-motion: reduce)');

const ROI_GIAY: BoVe = { DAI, dang, lan: 'cuon', hinh: taoHinh, bam: 'vay', phai: 'chi', choc: ['giat', 'thaTim', 'xoay'], choi: ['nhay', 'vay', 'xoay', 'vui'] };

export const taoLoai = (bo: BoVe): LoaiNhanVat => ({
  oNho(khung, _mau, n) {
    const { DAI, dang } = bo, { el, doi, co: chinh } = bo.hinh(n, false); el.classList.add('nd-o'); khung.append(el);
    let caoCu = 0; const co = (): void => { const h = khung.clientHeight * 0.8; if (h !== caoCu) { caoCu = h; el.style.setProperty('--cao', `${h}px`); chinh(h); } };
    co();
    return { ve(viec, giay) { co(); const nhin = (k: string): number | undefined => { const q = HUONG_NHIN[k]; return typeof q === 'object' ? q[n.id] : q; }; if (viec === 'cuon' && bo.khop?.(n.id) && !LAN_TRON.has(n.id)) { const d = dang('dung', giay, giay); doi('lan', giay, giay, { vx: 0, vy: 0, huong: nhin('lan') ?? 45, lan: giay * 0.45 }); ap(el, d, 1); return; } const mat = viec === 'mat', t = mat ? 'dung' : viec, g = DAI[t] ? giay % (DAI[t]! + 0.5) : giay * (t === 'chay' ? 3 : 1); doi(t, g, giay, { vx: 1, vy: 0, huong: mat ? 0 : nhin(t) }); const d = dang(t, g, giay); d.y *= 0.35; ap(el, d, 1); } };
  },
  tao(c0, dauLen, n) {
    const { DAI, dang } = bo; let c = c0, man: Man = 'thuong', H = c.co; const khop = !!bo.khop?.(n.id); let gocV = 45, vGoc = 0, dichGoc = 45, lanToi = 0, luotDap = Math.floor(Math.random() * 2), luotPhai = 0, choiVat = 0;
    /** Cú đánh vào chỗ bấm: bay tới, chạm đúng nhịp, rồi bật ra về chỗ đứng. */
    let da: { ten: string; cu: Cu; t: number; dai: number; tc: number; x0: number; y0: number; px: number; py: number; ben: number; cham: Cham; nhip: number[]; nem: boolean; toi: [number, number]; tam: [number, number]; ve: [number, number] | null } | null = null;
    const vo = document.createElement('div'), { el, doi, co: chinh, moc, cham: diemCham } = bo.hinh(n, true), net = khop ? NET[n.id] : undefined, mang = net ? taoKeo(n.id) : null; vo.dataset.taroo = 'hinh'; vo.className = 'nd'; vo.append(el); document.body.append(vo);
    let x = innerWidth - 90, y = innerHeight - 6, vx = 0, vy = 0, lat = 1, pha = 0, t = 0, truoc = 0, raf = 0, yen = 0, di = false, roi = false, chet = false;
    const p = { x: 0, y: 0, co: false, nhan: false, nx: 0, ny: 0, luc: 0 };
    let nam: { dx: number; dy: number } | null = null, mot: { ten: string; t: number; dai: number } | null = null, noi: LoiNoi | null = null, goToi = 0, vuotToi = 0, vuot = 0, cuonGoc = 0, cuonDich = 0, ghe: Element | null = null, gheX = 0, viecToi = 2, dich: number | null = null, lac: number[] = [], huong = 0, xa = 0, toi = false, keo: ViecKeo | null = null, giuNut = false, giuTu = 0, lun = 0, lunV = 0, tocDi = 0, troLuc = -9, tenCu = '';
    const bamTay = taoBam(), n0 = n.id;
    let nhay: { x0: number; y0: number; toi: () => [number, number]; t: number; T: number; cao: number } | null = null;
    const day = (): number => innerHeight - 6;
    const bat = (k: string): boolean => c.hanh[k] !== false && (man !== 'yen' || k === 'vuot' || k === 'nghi');
    const lam = (ten: string, giay?: number): void => { if (keo || giuNut) return; mot = { ten, t: 0, dai: giay ?? DAI[ten] ?? 1.6 }; da = null; yen = 0; };
    const tren = (): boolean => Math.abs(p.x - x) < H * 0.4 && p.y < y && p.y > y - H;
    /** Đứng cạnh con trỏ, ở phía đang gần hơn. */
    const canh = (): [number, number] => { const w = H * 0.4 + c.cach; let tx = p.x + (x < p.x ? -w : w); if (tx < H * 0.4) tx = p.x + w; if (tx > innerWidth - H * 0.4) tx = p.x - w; return [kep(tx, H * 0.4, innerWidth - H * 0.4), kep(p.y + c.lech + H * 0.42, H + 4, day())]; };
    const hat = (chu: string, so: number): void => {
      if (giamDong.matches) return;
      for (let i = 0; i < so; i++) { const e = document.createElement('i'); e.className = 'nd-hat'; e.textContent = chu; e.style.cssText = `left:${x}px;top:${y - H * 0.8}px;font-size:${H * 0.24}px;color:hsl(${i * 67} 85% 65%)`; document.body.append(e);
        const a = -Math.PI / 2 + (i / Math.max(1, so - 1) - 0.5) * 1.9, r = H * (0.7 + (i % 3) * 0.2); e.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1)`, opacity: 1, offset: 0.55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.1}px), calc(-50% + ${Math.sin(a) * r * 0.7}px)) scale(.8)`, opacity: 0 }], { duration: 1100, delay: i * 35, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'backwards' }).onfinish = () => e.remove(); }
    };
    const dien = (ten: string): void => { if (ten === 'tha' && !net) ten = 'vui'; if (ten === 'cuon' && khop && !LAN_TRON.has(n0)) { if (!keo && !da && !nam) { mot = null; yen = 0; lanToi = t + 1.5; cuonDich = cuonGoc + 360; } return; } lam(ten); if (ten === 'thaTim') hat('♥', 5); if (ten === 'phao') hat('●', 10); if (ten === 'vui') hat('★', 4); };
    const bayToi = (toi: () => [number, number]): void => { const [a, b] = toi(), d = Math.hypot(a - x, b - y); ghe = null; dich = null; nhay = { x0: x, y0: y, toi, t: 0, T: kep(0.4 + d / 1000, 0.45, 1), cao: kep(d * 0.25, H * 0.5, H * 1.6) }; lat = a < x ? -1 : 1; };
    const timCuaSo = (): boolean => {
      const ds = [...document.querySelectorAll(dauLen)].sort(() => Math.random() - 0.5);
      for (const e of ds) { const r = e.getBoundingClientRect(), a = Math.max(r.left, 0) + H * 0.5, b = Math.min(r.right, innerWidth) - H * 0.5; if (r.top < H || r.top > day() - 20 || b < a) continue; const tx = a + Math.random() * (b - a); if (document.elementFromPoint(tx, r.top + 5) !== e) continue; const ox = tx - r.left; bayToi(() => { const q = e.getBoundingClientRect(); return [q.left + ox, q.top + 1]; }); setTimeout(() => { ghe = e; gheX = ox; }, 0); return true; }
      return false;
    };
    const buocChoi = (dt: number): void => {
      if (ghe) { const r = ghe.getBoundingClientRect(); if (!ghe.isConnected || r.top < H * 0.9 || document.elementFromPoint(r.left + gheX, r.top + 5) !== ghe) { ghe = null; const tx = kep(x, H, innerWidth - H); bayToi(() => [tx, day()]); return; } x = r.left + gheX; y = r.top + 1; }
      if (dich !== null) { const d = dich - x, b = Math.min(Math.abs(d), H * 0.9 * dt); x += Math.sign(d) * b; if (ghe) gheX += Math.sign(d) * b; lat = d < 0 ? -1 : 1; di = true; pha += dt * 2.2; if (Math.abs(d) < 2) { dich = null; di = false; } return; }
      if (mot || noi || t < viecToi || yen > c.ngu) return;
      viecToi = t + (3 + Math.random() * 6) / c.hieuDong; const r = Math.random();
      if (r < 0.35 && timCuaSo()) return;
      if (r < 0.75) { const q = ghe?.getBoundingClientRect(); dich = kep(x + (Math.random() - 0.5) * H * 6, Math.max(q?.left ?? 0, 0) + H * 0.5, Math.min(q?.right ?? innerWidth, innerWidth) - H * 0.5); return; }
      if (ghe && r < 0.85) { const tx = kep(x, H, innerWidth - H); bayToi(() => [tx, day()]); return; }
      dien(bo.choi[Math.floor(Math.random() * bo.choi.length)]!);
    };
    /** Đi tới chỗ bấm, đánh theo đúng kiểu của con này, rồi về chỗ đứng. Chỗ đứng lúc đánh tính ngược từ phần cơ thể phải chạm trúng điểm bấm. */
    const buocDap = (dt: number): void => {
      const q = da!, { cu, ben, tc, px, py } = q; q.t += dt; const [tx, ty] = q.toi, em = (k: number): number => k * k * (3 - 2 * k);
      const cong = (a: number, b: number, e: number, f: number, k: number, h: number): void => { x = a + (e - a) * k; y = b + (f - b) * k - 4 * h * k * (1 - k); };
      if (q.nem && cu.nem !== undefined && q.t >= cu.nem) { q.nem = false; q.cham('nem', [x - ben * H * 0.34, y - H * 0.42]); }
      if (!cu.dung) {
        const xa = Math.hypot(tx - q.x0, ty - q.y0), t0 = cu.len > 0.3 ? 0.12 : 0.04, k1 = kep((q.t - t0) / (tc - t0), 0, 1);
        if (cu.loi === 'quyDao' && q.t >= tc && q.t < cu.nga) {
          // Một vòng quanh chỗ bấm, đầu luôn hướng theo đường bay.
          const g = 2 * Math.PI * kep((q.t - tc) / (cu.nga - tc), 0, 1); x = px + ben * H * 0.78 * Math.cos(g); y = py - H * 0.78 * Math.sin(g) + H * 0.43;
        } else if (cu.loi === 'truot' && q.t >= tc && q.t < cu.nga) { const k = 1 - (1 - kep((q.t - tc) / (cu.nga - tc), 0, 1)) ** 2.2; x = tx - ben * H * 1.5 * k; y = ty; q.tam = [x, y]; }
        else if (q.t < tc) cong(q.x0, q.y0, tx, ty, cu.len > 0.3 ? k1 : em(k1), cu.len * Math.max(H * 0.5, Math.min(H * 0.9, xa * 0.35)));
        else if (q.t < cu.nga) { x = tx + (cu.luot ? cu.luot * H * em(kep((q.t - tc) / 0.56, 0, 1)) : 0); y = ty; }
        else { const [a, b] = cu.loi === 'truot' ? q.tam : [tx + (cu.luot ?? 0) * H, ty]; q.ve ??= canh(); cong(a, b, q.ve[0], q.ve[1], em(kep((q.t - cu.nga) / (cu.ve - cu.nga), 0, 1)), H * (cu.xuong ?? 0.2)); }
        y = Math.min(y, day());
      }
      lat = (ben < 0 ? 1 : -1) * (cu.quay ? -1 : 1); di = false; vx = vy = tocDi = 0; yen = 0;
      while (q.nhip.length && q.t >= q.nhip[0]!) { const lai = q.nhip.shift() !== tc; q.cham(cu.hieu, undefined, lai); }
      if (q.t >= q.dai) { da = null; xa2(); }
    };
    /** Hướng người, độ: 0 quay mặt ra, 90 sang phải, -90 sang trái, 180 quay lưng. Đích luôn là bội của 45 (chỗ có tranh), ở giữa thì quay mượt qua đường ngắn nhất. */
    const quay = (dt: number, ten: string): void => {
      const chay2 = di && !da && !keo && !nam && !roi && ten === 'chay'; let muon = 45 * lat;
      if (chay2 && Math.hypot(vx, vy) > 60) { const g = (Math.atan2(vx, vy) * 180) / Math.PI; muon = Math.abs(lech2(g, dichGoc)) > 29 ? Math.round(g / 45) * 45 : dichGoc; }
      else if (chay2) muon = dichGoc;
      else if (keo && di && (n0 === 'tho' || n0 === 'hamster')) muon = 90 * lat;
      else if (ten === 'dung' && yen > 2.2) muon = 0;
      else { const h = HUONG_NHIN[ten], g = typeof h === 'number' ? h : h?.[n0]; if (g !== undefined) muon = g * lat; }
      dichGoc = muon <= -180 ? 180 : muon; const lech = lech2(dichGoc, gocV), w = da || keo || giuNut ? 34 : 19, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; let con = Math.abs(Math.abs(lech) - 180) < 1 ? -Math.sign(gocV || 1) * 180 : lech; if (!vGoc && Math.abs(gocV) === 90 && Math.abs(lech) === 180) con = -2 * gocV;
      for (let i = 0; i < n; i++) { vGoc += (con * w * w - 2 * w * vGoc) * h; const b = vGoc * h; gocV += b; con -= b; }
      if (Math.abs(con) < 0.6 && Math.abs(vGoc) < 12) { gocV = dichGoc; vGoc = 0; } if (gocV > 180) gocV -= 360; else if (gocV < -180) gocV += 360;
    };
    const xa2 = (): void => { xa = p.x; toi = Math.hypot(canh()[0] - x, canh()[1] - y) > H * 0.5; };
    const nhip = (n: number): void => {
      raf = 0; if (chet || man === 'an' || document.hidden) return;
      const dt = Math.min(0.05, (n - (truoc || n)) / 1000); truoc = n; t += dt; yen = p.nhan || noi || di || keo || giuNut ? 0 : yen + dt; vuot = Math.max(0, vuot - dt * H);
      const theo = c.cheDo === 'theo' && man === 'thuong' && bat('theo');
      if (nam || roi || keo || giuNut || nhay) da = null;
      if (da) buocDap(dt);
      else if (nam) { x = p.x + nam.dx; y = p.y + nam.dy; nam.dx *= Math.exp(-dt * 12); nam.dy += (H * 0.9 - nam.dy) * (1 - Math.exp(-dt * 12)); }
      else if (roi) { vy += 2600 * dt; x = kep(x + vx * dt, H * 0.4, innerWidth - H * 0.4); y += vy * dt; if (y >= day()) { y = day(); if (vy > 500) { vy *= -0.38; vx *= 0.5; } else { roi = false; vx = vy = 0; lam('dap'); xa = p.x; } } }
      else if (nhay) { nhay.t += dt; const k = kep(nhay.t / nhay.T, 0, 1), [a, b] = nhay.toi(); x = nhay.x0 + (a - nhay.x0) * k; y = nhay.y0 + (b - nhay.y0) * k - 4 * nhay.cao * k * (1 - k); if (k >= 1) { nhay = null; lam('dap'); } }
      else if (doDuoc(keo) && man === 'thuong' && p.co) {
        // Đẩy món đồ thật đang nằm dưới con trỏ: chạy tới, áp tay vào góc rồi bám sát.
        ghe = null; dich = null; if (mang) { const q = mang.buoc(x, y, p, H, innerWidth, day(), dt, moc!(BAM[n0]!)); x = q.x; y = q.y; lat = q.lat; bamTay.v.x = mang.v.x; bamTay.v.y = mang.v.y; } else [x, y] = bamTay.buoc(x, y, p, H, innerWidth, day(), dt); const lo = 1 - Math.exp(-dt * 9); vx += (bamTay.v.x - vx) * lo; vy += (bamTay.v.y - vy) * lo;
        const v = Math.hypot(vx, vy); di = v > (di ? 18 : 45); if (di) pha += dt * kep(1.6 + v / 420, 1.8, 4.4); if (!mang) lat = bamTay.ben < 0 ? 1 : -1;
      }
      else if (theo && p.co && !noi) {
        ghe = null; const [a, b] = canh(), dx = a - x, dy = b - y, d = Math.hypot(dx, dy);
        if (!di && toi && d > 3) di = true; toi = false;
        if (!di && d > H * (keo ? 0.3 : 0.75) && !tren() && !(mot && mot.ten !== 'dap') && (y < day() - 1 || Math.abs(p.x - xa) > 12)) di = true;
        // Con trỏ còn đang đi thì không dừng hẳn, chỉ chậm lại theo; tốc độ đổi dần chứ không nhảy.
        if (di) { const dangRe = t - troLuc < 0.14, muon = Math.min(kep(d * 5.5, dangRe ? 0 : 60, 1500), 150 + d * 2.1) * c.tocDo; tocDi += kep(muon - tocDi, -7000 * dt, 4200 * dt); const v = tocDi, b2 = Math.min(d, v * dt); x += (dx / (d || 1)) * b2; y += (dy / (d || 1)) * b2; vx = (dx / (d || 1)) * v; vy = (dy / (d || 1)) * v; pha += dt * kep(1.1 + v / 420, 1.1, 4); if (Math.abs(dx) > 8) lat = dx < 0 ? -1 : 1; if (d < 3 && !dangRe) { di = false; if (tocDi > 90) lam('dap'); vx = tocDi = 0; } }
        else if (Math.abs(p.x - x) > H * 0.3) lat = p.x < x ? -1 : 1;
      } else if (c.cheDo === 'choi' && man === 'thuong') { di = false; buocChoi(dt); }
      else di = false;
      if (mot) { mot.t += dt; if (mot.t >= mot.dai) { const xongTha = mot.ten === 'tha'; mot = null; /* Vừa mang tệp xong thì còn đứng ngay dưới con trỏ: lùi ra chỗ đứng quen. */ if (xongTha) xa2(); } }
      // Để yên một lúc thì gãi đầu, ngáp cho đỡ đứng trơ, trước khi ngồi rồi ngủ.
      if (khop && !mot && !da && bat('nghi') && man === 'thuong') { const moc = [6.5, 0.62 * c.ngu + 4][choiVat]; if (yen < 1) choiVat = 0; else if (moc && yen > moc && yen < c.ngu) { const giu = yen; lam(choiVat++ ? 'ngap' : 'gai'); yen = giu; } }
      cuonGoc += (cuonDich - cuonGoc) * (1 - Math.exp(-dt * 10));
      const tron = !khop || LAN_TRON.has(n0), lan = Math.abs(cuonDich - cuonGoc) > 1 || (!tron && t < lanToi && !keo && !giuNut && !da && !nam), ten = dongTac(), d = mot ? dang(mot.ten, mot.t, t) : dang(ten, di ? pha : t, t);
      // Đang đẩy: người chồm về phía món đồ, đẩy nhanh thì chồm sâu hơn.
      if (khop) quay(dt, lan && !mot ? 'lan' : ten);
      if (khop) { if (net && (ten === 'mang' || ten === 'om')) { /* keo.ts đã lo độ nghiêng */ } else if (di && !mot) d.g += kep(Math.abs(vx) * 0.005, 0, 7); }
      else if (ten === 'mang') d.g += kep(5 + vx * lat * 0.011, 0, 15); else if (ten === 'om') d.g += 3 + S2(t * 3) * 1.2;
      else if (di && !mot) d.g += kep(vx * lat * 0.012, -4, 14);
      // Đổi dáng thì nhún một cái rất nhẹ, để hai tranh nối vào nhau chứ không nhảy bụp.
      if (ten !== tenCu) { if (tenCu && !giuNut && !khop) lunV += 3.2; tenCu = ten; }
      doi(lan && !mot ? (khop ? 'lan' : bo.lan) : ten, lan && !mot ? 9 : da ? da.t : mot ? mot.t : ten === 'an' ? t - giuTu : di ? pha : t, t, { vx: theo || keo ? vx : khop ? 0 : lat, vy: theo || keo ? vy : 0, lat: khop ? (gocV < 0 ? -1 : 1) : lat, huong: Math.abs(gocV), lan: cuonGoc / 360 });
      if (lan) { if (tron) { d.g += (cuonGoc % 360) * (khop && gocV < 0 ? -1 : khop ? 1 : lat); d.tam = 0.3; } } else if (cuonDich) { cuonGoc = cuonDich = 0; }
      // Dậm nút cùng bạn: lún xuống khi giữ, bật lên khi thả, run nhẹ nếu giữ lâu.
      { const nh = Math.min(dt, 0.02); for (let i = 0; i < Math.ceil(dt / 0.02); i++) { lunV += ((giuNut && !khop ? 1 : 0) - lun) * 520 * nh - lunV * (giuNut ? 26 : 13) * nh; lun += lunV * nh; } if (Math.abs(lun) > 0.002) { d.sy *= 1 - lun * 0.24; d.sx *= 1 + lun * 0.17; if (lun < 0) d.y -= lun * 0.9; if (giuNut && t - giuTu > 0.5) d.x += S2(t * 55) * 0.012; } }
      if (giamDong.matches) Object.assign(d, dang('dung', 0, 0));
      const guong = gocV < 0 ? -1 : 1; ap(el, d, khop ? guong : lat); const xg = mang ? (keo && doDuoc(keo) && !nam ? mang.goc : mang.nghi(dt)) : 0, g0 = (xg * Math.PI) / 180; if (xg) el.style.transform = `rotate(${xg}deg) ${el.style.transform}`; vo.style.translate = `${x - H * 0.43 * Math.sin(g0)}px ${y + H * 0.43 * (Math.cos(g0) - 1)}px`; noi?.neo({ x: Math.round(x), y: Math.round(y - H), cao: H });
      raf = requestAnimationFrame(nhip);
    };
    const dongTac = (): string => nam ? 'nhac' : keo ? (doDuoc(keo) ? (di ? 'mang' : 'om') : keo === 'boi' ? (di ? 'chay' : 'go') : di ? 'chay' : 'day') : giuNut ? 'an' : da ? da.ten : roi ? 'roi' : mot ? mot.ten : nhay ? 'bay' : di ? 'chay' : t < vuotToi ? 'vuot' : t < goToi ? 'go' : bat('nghi') && yen > c.ngu ? 'ngu' : khop && bat('nghi') && yen > Math.min(14, c.ngu * 0.6) ? 'ngoi' : 'dung';
    const thuc = (): void => { if (!raf && !chet && man !== 'an') { truoc = 0; raf = requestAnimationFrame(nhip); } };
    const ac = new AbortController(), o = { signal: ac.signal, capture: true, passive: true } as const;
    addEventListener('pointermove', (e) => {
      const dx = e.clientX - p.x, l = Math.hypot(dx, e.clientY - p.y), cu = p.co; p.x = e.clientX; p.y = e.clientY; p.co = true; if (l > 0.5) troLuc = t; if (!cu) return;
      // Tay đang bận kéo hay giữ nút: chỉ ghi vị trí. Lắc chuột, rê qua người lúc này không phải là chơi với nhân vật.
      if (keo || giuNut) { yen = 0; lac = []; vuot = 0; return; }
      if (l > 1.5 && (c.cheDo === 'theo' || tren())) yen = 0;
      if (Math.abs(dx) > 2) { if (Math.sign(dx) !== huong) { huong = Math.sign(dx); if (xaLac > 45) lac.push(t); xaLac = 0; } xaLac += Math.abs(dx); lac = lac.filter((q) => t - q < 1); if (lac.length >= 5 && bat('lac') && !nam) { lac = []; di = false; lam('chong'); } }
      if (p.nhan && !nam && p.luc > 0 && bat('vuot') && Math.hypot(p.x - p.nx, p.y - p.ny) > 5) { nam = { dx: x - p.x, dy: y - p.y }; mot = null; nhay = null; roi = false; ghe = null; dich = null; }
      if (!nam && !di && !p.nhan && bat('vuot') && tren()) { vuot += l; if (vuot > H * 0.9) vuotToi = t + 1; }
    }, o);
    let xaLac = 0;
    addEventListener('pointerdown', (e) => { p.x = e.clientX; p.y = e.clientY; p.nx = p.x; p.ny = p.y; p.nhan = e.button === 0; p.co = true; p.luc = e.button === 0 && tren() ? 1 : 0; if (!p.luc && bat('bam') && !(c.cheDo === 'choi' && Math.hypot(p.x - x, p.y - y) > H * 3)) dien(e.button === 2 ? bo.phai : bo.bam); }, o);
    const nha = (): void => { p.nhan = false; if (nam) { nam = null; vx = 0; vy = 0; roi = true; xa = p.x; } p.luc = 0; };
    addEventListener('pointerup', () => { const bam = p.luc && !nam; nha(); if (bam && bat('nghich') && man === 'thuong') dien(bo.choc[Math.floor(Math.random() * bo.choc.length)]!); }, o);
    addEventListener('pointercancel', nha, o);
    document.addEventListener('pointerout', (e) => { if (!e.relatedTarget) { p.co = false; nha(); } }, o);
    let cuonY = scrollY; document.addEventListener('scroll', () => { const d = scrollY - cuonY; cuonY = scrollY; if (bat('cuon') && !nam && !roi && !nhay) { yen = 0; lanToi = t + 0.75; cuonDich = kep(cuonDich + (d * 360) / (3.2 * H), cuonGoc - 400, cuonGoc + 400); clearTimeout(hen); hen = window.setTimeout(() => { cuonDich = Math.round(cuonDich / 360) * 360; }, 160); } }, o);
    let hen = 0;
    document.addEventListener('keydown', () => { if (bat('go')) { yen = 0; goToi = t + 1.2; } }, o);
    document.addEventListener('copy', () => { if (bat('chep')) dien('chup'); }, o);
    document.addEventListener('visibilitychange', thuc, o);
    addEventListener('resize', () => { x = kep(x, H * 0.4, innerWidth - H * 0.4); y = kep(y, H, day()); }, o);
    const co = (): void => { H = c.co; vo.style.setProperty('--cao', `${H}px`); chinh(H); };
    co(); thuc();
    return {
      caiDat: (m) => { if (m.cheDo !== c.cheDo) { ghe = null; dich = null; di = false; viecToi = t + 1; } toi ||= m.cach !== c.cach || m.lech !== c.lech; c = m; co(); },
      man: (m) => { man = m; vo.style.visibility = m === 'an' ? 'hidden' : ''; if (m === 'yen' && !roi) bayToi(() => [innerWidth - H * 0.6, day()]); thuc(); },
      dat: (a, b) => { x = kep(a, H * 0.4, innerWidth - H * 0.4); y = kep(b, H + 4, day()); nhay = null; da = null; roi = false; ghe = null; dich = null; di = false; },
      keo: (k) => { if (k && !doDuoc(keo)) mang?.dau(lat); keo = k; da = null; bamTay.dau(); mot = null; nhay = null; yen = 0; vuotToi = goToi = 0; lac = []; cuonGoc = cuonDich = 0; if (k) { roi = false; ghe = null; } else { vx = vy = tocDi = 0; di = false; xa = p.x; } if (c.cheDo === 'choi' && k) { dich = null; } },
      an: (g) => { giuNut = g; if (g) da = null; giuTu = t; yen = 0; if (g) mot = null; },
      dap: (a, b, cham) => {
        if (!net || !bat('bam') || nam || roi || keo || noi || giamDong.matches || (c.cheDo === 'choi' && Math.hypot(a - x, b - y) > H * 3)) return false;
        // Cú trước chưa chạm thì để nó đánh cho trọn; bấm dồn dập cùng chỗ thì chuyển sang đòn nhanh.
        if (da && da.t < da.tc) return true; const dan = !!da && Math.hypot(a - da.px, b - da.py) < H * 0.5 && da.t < da.tc + 0.75;
        let ben = x < a ? -1 : 1; if (dan) ben = da!.ben; else if (ben < 0 ? a < H * 0.9 : innerWidth - a < H * 0.9) ben = -ben;
        let ten = net.don; if (!dan) { luotDap++; ten = net.bam[luotDap % net.bam.length]!; if (b < H * (CU[ten]!.cao ?? 0)) ten = net.bam[(luotDap + 1) % net.bam.length]!; }
        const cu = CU[ten]!, m = cu.moc ? diemCham!(ten, cu.tc, cu.moc) : [0, 0], huong = -ben * (cu.quay ? -1 : 1);
        const toi: [number, number] = cu.loi === 'quyDao' ? [a + ben * H * 0.78, b + H * 0.43] : cu.loi === 'truot' ? [a + ben * H * 0.5, b + H * 0.36] : cu.dat ? [a + ben * H * cu.dat[0], b + H * cu.dat[1]] : [a - huong * m[0]! * H - (cu.luot && ben > 0 ? cu.luot * H : 0), b - m[1]! * H];
        const tc = dan ? kep(0.06 + Math.hypot(toi[0] - x, toi[1] - y) / (H * 14), cu.tc, 0.16) : cu.tc;
        mot = null; nhay = null; ghe = null; dich = null; di = false; cuonGoc = cuonDich = 0; da = { ten, cu, t: 0, dai: DAI[ten] ?? 1, tc, x0: x, y0: y, px: a, py: b, ben, cham, nhip: [tc, ...(cu.nhip ?? [])], nem: cu.nem !== undefined, toi, tam: [x, y], ve: null }; return true;
      },
      phai: () => { if (bat('bam') && !(c.cheDo === 'choi' && Math.hypot(p.x - x, p.y - y) > H * 3)) { const ds = net?.phai ?? [bo.phai]; dien(ds[luotPhai++ % ds.length]!); } },
      dien, viec: () => { if (bat('trang')) dien('lac'); },
      noi: (l) => { noi = l; di = false; if (l?.dongTac) dien(l.dongTac); },
      o: () => ({ x, y, cao: H, ban: di || !!nhay || roi || !!da, bi: !!nam, dongTac: dongTac(), danh: !!da, ...(mang && doDuoc(keo) ? { lech: mang.lech } : {}), ...(n0 === 'hamster' && doDuoc(keo) ? { day: [x, y - H * 0.36] as [number, number] } : {}), ...(n0 === 'tho' && doDuoc(keo) && mang ? { xe: { ben: mang.ben, day: [x, y - H * 0.24] as [number, number] } } : {}) }),
      huy: () => { chet = true; ac.abort(); cancelAnimationFrame(raf); vo.remove(); },
    };
  },
});
export const nhanDan = taoLoai(ROI_GIAY);
