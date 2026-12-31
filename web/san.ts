/** Sân: trang trong suốt phủ màn hình. App Swift báo chuột, cuộn, cửa sổ...; ở đây đổi thành sự kiện DOM cho nhân vật. */
import { coXuong, tim } from '../nhan-vat/danh-sach';
import type { Cham, CaiDatNhanVat, Man, Nguon, The, ViecGan, ViecKeo } from '../nhan-vat/kieu';
import { datHieuUng, hieuUng } from './hieu-ung';
import { tuongTac } from './tuong-tac';

interface CauHinh { nguon: Nguon; macDinh: Partial<Record<ViecGan, string>>; doMo: number; batChuot: boolean; hieuUng?: boolean; caiDat: CaiDatNhanVat }
declare global { interface Window { webkit?: { messageHandlers: { app: { postMessage(m: unknown): void } } }; San: typeof San } }
const bao = (m: unknown): void => window.webkit?.messageHandlers.app.postMessage(m);
const goc = document.documentElement, oGo = document.getElementById('go')!;

let the: The | null = null, id = '', ch: CauHinh | null = null, man: Man = 'thuong';
const kep = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const p = { x: -1, y: -1, co: false, nhan: false };
const tay = tuongTac(() => the, p);
let loaiTro = 'default', dangGiu = false, henGiu = 0;
let nhe = false;
const duoi = (x: number, y: number): Element => document.elementFromPoint(x, y) ?? goc;

/* ---------- Nhịp vẽ ---------- */
// Nhân vật thức thì vẽ đủ nhịp màn hình. Chỉ khi ngủ, hoặc chạy pin, mới vẽ thưa: bỏ qua trọn số nhịp của màn hình, không dùng hẹn giờ,
// vì hẹn giờ lệch với nhịp màn (nhất là màn 100 Hz) làm hình lúc nhanh lúc chậm, nhìn ra giật. Khoảng thưa giữ dưới 50 ms, là bước thời gian lớn nhất bộ máy chấp nhận.
const NGU = new Set(['nam', 'ngu']), veThat = window.requestAnimationFrame.bind(window), thoiThat = window.cancelAnimationFrame.bind(window);
let dongLuc = 0, veLuc = 0, soVe = 0, viecMs = 0, veDem = 0, ketDo: unknown = null; const doiVe = new Map<number, () => void>();
const dong = (): void => { dongLuc = performance.now(); };
/** Việc đang đợi vẽ, theo hàm. Một vòng vẽ bị đánh thức giữa lúc đang vẽ sẽ tự đặt lịch hai lần rồi nhân đôi mãi, nên cùng một hàm thì mỗi khung chỉ nhận một lần. */
const dangCho = new Map<FrameRequestCallback, number>();
window.requestAnimationFrame = (f) => {
  const co = dangCho.get(f); if (co !== undefined) return co;
  const ma = ++soVe, ngu = the && !bong && performance.now() - dongLuc > 4000 && NGU.has(the.o().dongTac), thua = ngu || nhe ? 28 : 0; dangCho.set(f, ma);
  const ve = (): void => { const r = veThat((n) => {
    if (n !== veLuc && n - veLuc < thua - 3) { ve(); return; } veLuc = n; const t0 = performance.now(); xaDi(); if (!doiVe.has(ma)) return;
    doiVe.delete(ma); dangCho.delete(f); f(n); viecMs += performance.now() - t0; veDem++;
  }); doiVe.set(ma, () => { thoiThat(r); dangCho.delete(f); }); };
  ve(); return ma;
};
window.cancelAnimationFrame = (ma) => { doiVe.get(ma)?.(); doiVe.delete(ma); };

/* ---------- Vùng bắt chuột ---------- */
// Cửa sổ sân không bao giờ nhận chuột. Chỉ những vùng báo ở đây mới được app đặt một ô nhỏ để bắt.
let vungCu = '';
const baoVung = (): void => {
  const ds: number[][] = [];
  // Đang kéo đồ thì không đặt ô bắt chuột, để tệp thả trúng chỗ bạn muốn.
  if (the && ch?.batChuot && man !== 'an' && p.co && !tay.viec) {
    const o = the.o(), xa = Math.hypot(p.x - o.x, p.y - (o.y - o.cao * 0.48));
    if (o.bi || (!o.ban && xa < o.cao * 1.3)) ds.push([o.x - o.cao * 0.25, o.y - o.cao * 0.95, o.cao * 0.5, o.cao * 0.95]);
  }
  if (bong) { const r = bong.el.getBoundingClientRect(); ds.push([r.left, r.top, r.width, r.height]); }
  const s = JSON.stringify(ds.map((q) => q.map(Math.round)));
  if (s !== vungCu) { vungCu = s; bao({ t: 'vung', ds: JSON.parse(s) }); }
};
setInterval(baoVung, 100);

/* ---------- Bong bóng nói ---------- */
let bong: { el: HTMLElement; hen: number; ma: string } | null = null;
const dongBong = (kq: string): void => { if (!bong) return; const { el, hen, ma } = bong; bong = null; clearTimeout(hen); el.remove(); the?.noi(null); bao({ t: 'dap', ma, kq }); baoVung(); };
const moBong = (ma: string, loi: string, dongTac?: string): void => {
  if (!the || man === 'an' || ban()) { bao({ t: 'dap', ma, kq: 'sau' }); return; }
  dongBong('sau');
  const el = document.createElement('div'), chu = document.createElement('p'), hang = document.createElement('div'); el.className = 'bong'; chu.textContent = loi; el.append(chu, hang);
  for (const [k, ten] of [['xong', 'Xong rồi'], ['sau', 'Để sau']] as const) { const b = document.createElement('button'); b.textContent = ten; if (k === 'sau') b.className = 'phu'; b.onclick = () => dongBong(k); hang.append(b); }
  document.body.append(el);
  bong = { el, ma, hen: window.setTimeout(() => dongBong('sau'), 25_000) };
  const w = el.offsetWidth, h = el.offsetHeight;
  the.noi({ dongTac, giay: 4, neo: (n) => {
    const x = Math.min(Math.max(n.x - w / 2, 8), innerWidth - w - 8), y = Math.max(8, n.y - h - 14);
    el.style.translate = `${Math.round(x)}px ${Math.round(y)}px`; el.style.setProperty('--goc', `${Math.min(Math.max(n.x - x, 22), w - 22)}px`); baoVung();
  } });
  baoVung();
};

/* ---------- Việc app gọi vào ---------- */
let cuonY = 0, nutNhan: Element | null = null;
Object.defineProperty(window, 'scrollY', { get: () => cuonY });
const con = (ten: string, x: number, y: number, nut: number, them: PointerEventInit = {}, vao = duoi(x, y)): void => {
  vao.dispatchEvent(new PointerEvent(ten, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, button: ten === 'pointermove' ? -1 : nut, buttons: p.nhan ? 1 : 0, pointerType: 'mouse', isPrimary: true, detail: 1, ...them } as PointerEventInit));
};
/** Nút vô hình đúng chỗ bấm, để cú đạp của Taroo có đích mà nhắm. */
const nutAo = (x: number, y: number, cham: () => void): Element => {
  const e = document.createElement('div'); e.setAttribute('role', 'button'); e.style.cssText = `position:fixed;left:${x - 13}px;top:${y - 11}px;width:26px;height:22px;opacity:0;pointer-events:none`;
  e.addEventListener('cham', cham, { once: true }); document.body.append(e); setTimeout(() => e.remove(), 1500); return e;
};
/** Chuột báo dày hơn màn hình vẽ: gộp lại, mỗi khung hình chỉ xử lý vị trí mới nhất. */
let coDi = false, henDi = 0;
/** Hiệu ứng ở chỗ bấm, theo kiểu đánh của từng con; Taroo không nói kiểu nên dùng sao nổ chung. */
const danhVao = (x: number, y: number, ben: number): Cham => (kieu, tu, lai) => { const H = ch?.caiDat.co ?? 80, r = kep(H * 0.26, 14, 34); if (!kieu || kieu === 'no') tay.no(x, y, r, ben); else hieuUng(kieu, x, y, H, ben, tu, lai); };
const xaDi = (): void => { if (!coDi) return; coDi = false; clearTimeout(henDi); con('pointermove', p.x, p.y, 0); baoVung(); };
const ban = (): boolean => !!tay.viec || dangGiu;
const khung: HTMLElement[] = [];
/* ---------- Trạng thái và động tác người dùng gán ---------- */
// Báo cho màn Cài đặt biết việc gì vừa xảy ra, để ô trạng thái tương ứng sáng lên.
const TU_DANG: Record<string, string> = { chay: 'theo', di: 'theo', van: 'theo', bong: 'theo', vuot: 'vuot', nhac: 'nhac', roi: 'nhac', roiDu: 'nhac', ngu: 'ngu', nam: 'ngu', nga: 'lac', chong: 'lac' };
let ttCu = '', ttLuc = 0;
const baoTT = (k: string): void => { const n = performance.now(); if (k === ttCu && n - ttLuc < 400) return; ttCu = k; ttLuc = n; bao({ t: 'tt', k }); };
setInterval(() => { if (the && man !== 'an' && !ban()) { const k = TU_DANG[the.o().dongTac]; if (k) baoTT(k); } }, 200);
const dienLuc: Partial<Record<ViecGan, number>> = {};
/** Trả về true khi người dùng đã gán động tác riêng cho việc này, nên không để nhân vật tự phản ứng nữa. */
const theoGan = (v: ViecGan): boolean => {
  baoTT(v); const g = ch?.caiDat.gan[v] ?? ch?.macDinh[v]; if (!g) return false;
  const n = performance.now(), nghi = v === 'cuon' || v === 'go' ? 1400 : 250;
  if (g !== 'khong' && man === 'thuong' && !bong && n - (dienLuc[v] ?? 0) > nghi) { dienLuc[v] = n; the?.dien(g); }
  return true;
};
const trenNguoi = (x: number, y: number): boolean => { const o = the?.o(); return !!o && !o.danh && Math.abs(x - o.x) < o.cao * 0.35 && y < o.y && y > o.y - o.cao; };
let henTro = 0, troLuc = 0;
const giupTay = (): boolean => man === 'thuong' && !bong && !!ch && ch.caiDat.hanh.keo !== false && (ch.caiDat.cheDo === 'theo' || !coXuong(ch.nguon.id));
const DANG_TRO: Record<string, string> = { pointer: 'chi', 'zoom-in': 'rieng', 'zoom-out': 'rieng', wait: 'ngu', text: 'go', grab: 'vuot', grabbing: 'giat', crosshair: 'chi', 'not-allowed': 'lac', 'ew-resize': 'phong', 'ns-resize': 'phong' };
const San = {
  caiDat(c: CauHinh): void {
    ch = c; goc.style.setProperty('--mo', String(c.doMo)); datHieuUng(c.hieuUng !== false);
    const ma = JSON.stringify(c.nguon);
    if (!the || id !== ma) { const cu = the?.o(); dongBong('sau'); the?.huy(); id = ma; the = tim(c.nguon.id).tao(c.caiDat, '.cua-so', c.nguon); if (cu) the.dat(cu.x, cu.y); the.man(man); } else the.caiDat(c.caiDat);
    baoVung();
  },
  chuot(k: 'di' | 'nhan' | 'nha' | 'ra', x: number, y: number, nut = 0): void {
    if (k === 'ra') { if (p.co) { p.co = false; goc.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse' })); baoVung(); } return; }
    dong(); p.x = x; p.y = y; p.co = true;
    if (k === 'di') { if (!coDi) { coDi = true; henDi = window.setTimeout(xaDi, 40); } return; }
    xaDi();
    // Tay đang bận: cú bấm thêm không làm gì, chỉ nhận lúc thả.
    if (k === 'nhan' && ban()) return;
    {
      const el = duoi(x, y), b = el.closest('.bong button');
      if (el.closest('.bong')) { if (nut === 0) { if (k === 'nhan') { nutNhan = b; b?.classList.add('nhan'); } else { nutNhan?.classList.remove('nhan'); if (b && b === nutNhan) (b as HTMLElement).click(); nutNhan = null; } } return; }
      // Nhấn vào một nút (con trỏ đang là bàn tay): nhân vật dậm xuống cùng bạn, giữ bao lâu lún bấy lâu.
      if (k === 'nha') clearTimeout(henGiu);
      if (nut === 0 && k === 'nha' && dangGiu) { dangGiu = false; the?.an?.(false); tay.song(x, y, 22); return; }
      // Giữ lâu trên một nút thì sau cú đạp nhân vật đè xuống cùng bạn cho tới lúc thả.
      const giuNut = (): void => { if (the?.an && !tay.viec && giupTay()) { dangGiu = true; the.an(true); tay.song(p.x, p.y, 14); } };
      const laNut = nut === 0 && k === 'nhan' && loaiTro === 'pointer' && !trenNguoi(x, y) && !!the?.an && !ch?.caiDat.gan.bamTrai && giupTay(); if (laNut) { baoTT('nut'); clearTimeout(henGiu); henGiu = window.setTimeout(giuNut, 650); }
      if (k === 'nhan' && !trenNguoi(x, y) && theoGan(nut === 2 ? 'bamPhai' : 'bamTrai')) return;
      // Bấm vào đâu, nhân vật đạp, đập hay giậm vào đó. Đang ở chữ thì thôi, để bạn đặt con trỏ và bôi chữ.
      if (k === 'nhan' && !trenNguoi(x, y) && giupTay() && ch?.caiDat.hanh.bam !== false) {
        if (nut === 2 && the?.phai && !the.o().bi) { baoTT('bamPhai'); tay.lapLanh(x, y, 20); the.phai(); return; }
        if (nut === 0 && loaiTro !== 'text' && the && !the.o().bi) {
          const ben = the.o().x < x ? -1 : 1, cham = danhVao(x, y, ben);
          if (the.dap) { if (the.dap(x, y, cham)) return; }
          else { p.nhan = true; con('pointerdown', x, y, nut, {}, nutAo(x, y, () => cham())); baoVung(); return; }
        }
      }
      if (nut === 0) p.nhan = k === 'nhan';
      con(k === 'nhan' ? 'pointerdown' : 'pointerup', x, y, nut);
    }
    baoVung();
  },
  /** Bắt đầu kéo một thứ, hay thả ra (null). */
  keo(k: ViecKeo | null): void {
    dong(); xaDi(); clearTimeout(henGiu); if (k) { if (!giupTay() || the?.o().bi) return; if (dangGiu) { dangGiu = false; the?.an?.(false); } baoTT(k === 'cuaSo' || k === 'coGian' ? 'cuaSo' : k === 'boi' ? 'boi' : 'tep'); tay.batDau(k); baoVung(); return; }
    const cu = tay.ketThuc(); goc.style.cursor = loaiTro; if (cu && giupTay()) the?.dien(coXuong(JSON.parse(id).id) ? 'haiTay' : cu === 'boi' ? 'chi' : cu === 'cuaSo' || cu === 'coGian' ? 'vay' : 'tha');
  },
  cuon(dy: number): void { dong(); if (ban()) return; if (theoGan('cuon')) return; cuonY += dy; document.dispatchEvent(new Event('scroll', { bubbles: true })); },
  go(): void { dong(); if (ban()) return; if (theoGan('go')) return; oGo.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true })); },
  space(): void { dong(); if (ban()) return; theoGan('space'); },
  viec(v: 'chep' | 'doiApp'): void { dong(); if (ban()) return; if (v === 'doiApp') the?.viec(v); else if (!theoGan('chep')) document.dispatchEvent(new Event('copy')); },
  /** Cửa sổ thật, từ trên xuống dưới. */
  cuaSo(ds: [number, number, number, number, number][]): void {
    const cu = new Map(khung.map((e) => [e.dataset.ma, e])); khung.length = 0;
    ds.forEach(([ma, x, y, w, h], i) => {
      let e = cu.get(String(ma)); if (e) cu.delete(String(ma)); else { e = document.createElement('div'); e.className = 'cua-so'; e.dataset.ma = String(ma); document.body.append(e); }
      e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${ds.length - i}`; khung.push(e);
    });
    for (const e of cu.values()) e.remove();
  },
  /** Loại con trỏ hệ thống đang hiện, theo tên của CSS. */
  conTro(ten: string): void {
    loaiTro = ten; if (ban()) { clearTimeout(henTro); return; } goc.style.cursor = ten;
    // Taroo tự đọc loại con trỏ; nhân vật nhãn dán thì đổi dáng ở đây.
    clearTimeout(henTro); const d = DANG_TRO[ten]; if (!d || performance.now() - troLuc < 2500) return;
    henTro = window.setTimeout(() => { if (the && man === 'thuong' && !bong && !ban() && !p.nhan && !the.o().ban && !tay.viec && !coXuong(JSON.parse(id).id) && ch?.caiDat.hanh.conTro !== false) { troLuc = performance.now(); the.dien(d); } }, 450);
  },
  man(m: Man): void { man = m; if (m === 'an') dongBong('sau'); the?.man(m); baoVung(); },
  /** Sang màn hình khác: bước vào từ mép gần con trỏ nhất. */
  vao(x: number, y: number): void {
    window.dispatchEvent(new Event('resize'));
    const c = ch?.caiDat.co ?? 80, d = [x, innerWidth - x, y, innerHeight - y], i = d.indexOf(Math.min(...d));
    the?.dat(i === 0 ? c * 0.4 : i === 1 ? innerWidth - c * 0.4 : x, i === 2 ? c + 6 : i === 3 ? innerHeight - 6 : y + c * 0.4);
  },
  goiLai(x: number, y: number): void { the?.dat(x + (x > innerWidth / 2 ? -1 : 1) * (ch?.caiDat.co ?? 80), y); the?.dien('haiTay'); },
  /** Diễn thử một việc của tay, từ hàng trạng thái trong Sân chơi. */
  thu(k: 'nut' | 'tep' | 'cuaSo'): void {
    if (k === 'nut') { if (the?.dap?.(p.x, p.y, danhVao(p.x, p.y, the.o().x < p.x ? -1 : 1))) return; if (the && !the.an) { San.chuot('nhan', p.x, p.y); San.chuot('nha', p.x, p.y); return; } the?.an?.(true); tay.song(p.x, p.y, 14); setTimeout(() => { the?.an?.(false); tay.song(p.x, p.y, 22); }, 700); return; }
    San.keo(k); setTimeout(() => San.keo(null), 2200);
  },
  /** Đo độ mượt (để kiểm): khoảng cách giữa các khung hình, việc mỗi khung tốn bao lâu, và nhân vật đi có đều không. */
  doMuot(giay: number): void {
    const kc: number[] = [], buoc: number[] = []; let truoc = 0, xT = NaN, yT = NaN, ve = 0, hinh = ''; viecMs = 0; const tu = performance.now();
    const b = (n: number): void => {
      if (truoc) kc.push(n - truoc); truoc = n; const o = the?.o(); if (o) { if (!Number.isNaN(xT)) buoc.push(Math.hypot(o.x - xT, o.y - yT)); xT = o.x; yT = o.y; }
      if (n - tu < giay * 1000) { veThat(b); return; }
      const s = [...kc].sort((a, c) => a - c), q = (k: number): number => +(s[Math.floor(s.length * k)] ?? 0).toFixed(1); let giat = 0, tong = 0; for (let i = 1; i < buoc.length; i++) { giat += Math.abs(buoc[i]! - buoc[i - 1]!); tong += buoc[i]!; }
      ketDo = { khung: kc.length, p50: q(0.5), p95: q(0.95), max: q(0.999), rot: kc.filter((v) => v > 25).length, lo: kc.filter((v) => v > q(0.5) * 1.7).length, dai: s.slice(-5).map((v) => Math.round(v)), viecMs: +(viecMs / kc.length).toFixed(2), veNhanVat: veDem, lech: +(giat / Math.max(1, tong)).toFixed(3) }; void ve; void hinh;
    }; veDem = 0; ketDo = null; veThat(b);
  },
  /** Chạy pin: vẽ khoảng 30 tới 40 hình mỗi giây thay vì hết cỡ. */
  nhe(b: boolean): void { nhe = b; },
  dien(t: string): void { the?.dien(t); },
  noi: moBong,
  soi(): string { return JSON.stringify({ ...the?.o(), man, w: innerWidth, h: innerHeight, khung: khung.length, an: document.hidden, vung: vungCu, bong: !!bong, px: p.x, py: p.y, muot: ketDo, day: !!document.querySelector('.day-keo') }); },
};
window.San = San;
bao({ t: 'san-sang' });
