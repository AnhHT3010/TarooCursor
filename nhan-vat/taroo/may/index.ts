import { coThat, docCaiDat, HANH_DONG, MAC_DINH, MAN_HEP, nhoCaiDat, type CaiDat, type CheDo, type HanhDong, type KieuDau } from './cai-dat';
import { taoTimCho, type ChoDau } from './cho-dau';
import { taoDau } from './con-tro';
import { taoBam } from '../../bam';
import { CHAM, DOI_TUI, DONG_TAC, gio, NHAT, TAM_NHAT, VANG, monLuc, TUI_KY, vongDi, type Canh, type HieuUng, type TenDongTac } from './dong-tac';
import type { Dir, LoiNoi, ManHinh, Mascot, MascotOptions, NeoNoi, ViecTrang } from './kieu';
import { ART_H, DIRS, Figure } from './hinh';
import { chot, DAI, dungHuong, DUNG, GAY, K, NET, T, TUI } from './khung';
import { clamp, RAD, TAU, wrap180 } from './toan';
import { layHopThuoc } from './do-vat';
import type { MonVe } from './tui';
import { chonCho, dai, demTu, duongThuoc, gomDong, veDayThuoc, type DoanThuoc, type Khoi } from './thuoc-day';
import { TRANH } from './tranh';
import { LopRoi, monRoi, vangTui, type MonRoi } from './roi-do';
import { VUNG } from './vung';

export type { CaiDat, CheDo, Dir, LoiNoi, ManHinh, HanhDong, KieuDau, Mascot, MascotOptions, NeoNoi, TenDongTac, ViecTrang };
export { ART_H, DIRS, docCaiDat, DONG_TAC, DUNG, Figure, HANH_DONG, MAC_DINH, nhoCaiDat, TRANH };
export { CO, coThat } from './cai-dat';
export { HINH_CHAM, HINH_CHAN } from './con-tro';
export { CHINH, khungLuc, monLuc, NGHICH, PHU, TUI_KY, VANG } from './dong-tac';
export { buocRoi, vangTui, veRoi } from './roi-do';
export { VUNG };

/** Thông số người dùng chỉnh. cach: từ con trỏ tới mép người, px. lech: đứng thấp (+) hay cao (-) hơn, px. toc, nghi, hieuDong: số lần nhanh hơn mặc định. toi: vừa đổi khoảng cách, đi tới chỗ mới ngay. */
export const TUY = { cach: 50, lech: 0, toc: 1, nghi: 1, hieuDong: 1, toi: false, mang: false, khoa: false };
let shared: Figure | null = null;
export const figure = (): Figure => (shared ??= new Figure(TRANH));

/** Lò xo giảm chấn: đuổi theo đích, có thể nảy nhẹ. */
class Spring {
  v = 0;
  constructor(public x: number, private k: number, private c: number) {}
  step(to: number, dt: number, push = 0): number {
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) { this.v += ((to - this.x) * this.k - this.v * this.c + push) * h; this.x += this.v * h; }
    return this.x;
  }
}
/** Khung vẽ quanh điểm chân, px của tranh: đủ cho động tác vẽ xa nhất (đo sẵn ở vung.ts), chừa thêm cho viền nở ở cỡ nhỏ và phần lắc lư. */
const HET = Object.values(VUNG), LE = 30;
export const PAD = { x: Math.max(...HET.map((q) => Math.max(-q[0], q[2]))) + LE, up: Math.max(...HET.map((q) => -q[1])) + LE, down: Math.max(...HET.map((q) => q[3])) + LE };
/** Động tác mở đầu bằng việc bị bấm: không để việc khác coi là đang rảnh. */
const DANG_NGHICH = new Set<TenDongTac>(['vap', 'tuotTay', 'nhatDo', 'omDo', 'phuiTay']);
/** Món to hay đang đội, đang đứng lên thì không tuột tay được. */
const KHONG_TUOT = new Set<string>(['van', 'bongBay', 'mu', 'bang', 'thuoc']);
/** Loại con trỏ của trang -> điệu bộ. */
const THEO_CON_TRO: readonly (readonly [RegExp, TenDongTac])[] = [
  [/^grab/, 'nam-keo'], [/^(move|all-scroll)$/, 'doi-cho'], [/resize$/, 'keo-gian'], [/^zoom/, 'soi'], [/^(wait|progress)$/, 'cho'],
  [/^(not-allowed|no-drop)$/, 'cam'], [/^help$/, 'hoi'], [/^(copy|alias)$/, 'chep'], [/^context-menu$/, 'menu'], [/^(crosshair|cell)$/, 'nham'],
];
/** Góc quay phải cuộn vòng khi nối hai động tác. */
const VONG = new Set<number>([K.quay, K.lon, ...[K.tayR, K.tayL].flatMap((o) => [o + T.a1, o + T.a2])]);
/** Những số chỉ được trôi thẳng về đích, không mang đà cũ: chiều dài, bề rộng, công tắc. */
const KHONG_DA = new Set<number>([K.ls, K.ds, K.sx, K.sy, K.om, K.mi, K.vui, K.mo, K.xo, K.buon, K.gay, TUI.mo, TUI.keo, TUI.vaoR, TUI.vaoL, ...[K.tayR, K.tayL].flatMap((o) => [o + T.l1, o + T.l2, o + T.z, o + T.zh])]);
/** Nút thật để Taroo đạp: nút bấm, và liên kết trông như nút. */
const NUT = 'button,[role=button],input[type=button],input[type=submit],input[type=reset],summary,a[class*=btn],a[class*=button]';
const KIEU_NUT = ['dap', 'dapTay', 'giam'] as const;
/** Ô tìm kiếm: gõ vào đây thì lấy ống nhòm thay vì cây bút. */
const O_TIM = 'input[type=search],[role=searchbox]';
/** Thả từ cao hơn mức này thì bung dù: hai thân rưỡi Taroo, và ít nhất ba phần mười chiều cao màn. */
export const caoDu = (H: number, man: number): number => Math.max(2.5 * H, 0.3 * man);
/** Việc trang báo -> động tác khi mở túi, và khi chủ tắt túi. */
const THEO_VIEC: Partial<Record<ViecTrang, readonly [TenDongTac, TenDongTac]>> = {
  duoc: ['phao', 'vui'], loi: ['mua', 'buon'], luu: ['dongDau', 'vui'], xoa: ['quet', 'vui'], taiLen: ['taiLen', 'vui'], taiXuong: ['taiXuong', 'vui'], tim: ['timKiem', 'soi'], giup: ['banDo', 'hoi'],
};
const BAM_DUOC = 'a[href],button,input,select,textarea,label,summary,[role=button],[contenteditable]:not([contenteditable=false])';
/** Bên dưới món đồ rơi có một trong những thứ này thì cú bấm là của trang, món đồ đứng yên. */
const BAM_THAT = `${BAM_DUOC},[role=link],[role=tab],[role=option],[role=menuitem],[role=switch],[role=checkbox],[role=radio],[role=slider],[tabindex]:not([tabindex="-1"]),video,audio,iframe`;
interface Dang { ten: TenDongTac; t: number; phai: boolean; het: number }

/**
 * Gắn Taroo vào trang. Lớp vẽ không nhận chuột nên không chặn bấm.
 * Không có root: Taroo chạy tự do trên trang. Có root: đứng trong khung đó và chỉ nhìn theo chuột.
 */
export const createMascot = (opt: MascotOptions = {}): Mascot => {
  const doc = opt.root?.ownerDocument ?? document, win = doc.defaultView!, inside = !!opt.root;
  const fig = figure(), cv = doc.createElement('canvas'), c = cv.getContext('2d')!, sc = doc.createElement('canvas'), s2 = sc.getContext('2d')!;
  const zIndex = opt.zIndex ?? (inside ? 1 : 2147482000);
  cv.setAttribute('aria-hidden', 'true'); cv.dataset.taroo = 'hinh';
  Object.assign(cv.style, { position: inside ? 'absolute' : 'fixed', pointerEvents: 'none', userSelect: 'none', zIndex: String(zIndex), ...(inside ? { left: '50%', bottom: '0', transform: 'translateX(-50%)' } : { left: '0', top: '0', willChange: 'transform' }) });
  (opt.root ?? doc.body).append(cv);

  let cd: CaiDat = { ...MAC_DINH, dau: inside ? 'thuong' : MAC_DINH.dau, co: opt.size ?? 0, ...opt.settings, hanh: { ...MAC_DINH.hanh, ...opt.settings?.hanh } };
  if (opt.size && !opt.settings?.co) cd.co = opt.size;
  /** Chiều cao đang dùng, px. */
  let H = coThat(cd.co, win.innerWidth), che: ManHinh = opt.screen ?? 'thuong';
  let bones = !!opt.bones, follow = opt.follow ?? true, on = true, dead = false, raf = 0, last = 0, seen = true, frames = 0, cost = 0, scale = 1, t = 0;
  const start = DIRS.indexOf(opt.facing ?? 'S') * 45;
  let want = start, wantHead = start, wait = 0;
  // Đầu quay trước, thân quay sau và nặng hơn.
  const head = new Spring(start, 210, 27), body = new Spring(start, 105, 20);
  const lookX = new Spring(0, 130, 21), lookY = new Spring(0, 130, 21), earA = new Spring(0, 150, 9), earB = new Spring(0, 128, 8.4), tail = new Spring(0, 52, 5.2), tilt = new Spring(0, 90, 15);
  let blinkAt = 1.6, blink = -1, twitchAt = 3.4;
  const media = win.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = media.matches;
  const dau = inside ? null : taoDau(doc, opt.conTroThat);

  // Vị trí hai bàn chân trên màn hình.
  let x = win.innerWidth - 90, y = win.innerHeight - 24, vx = 0, vy = 0, toc = 0, pha = 0, vong = 200, chay = false, di = false, ben = 1, dichX = x, dichY = y, huongDi = 0;
  const p = { x: 0, y: 0, co: false, cam: false, luc: -9, nhan: false };
  let yen = 0, nam: { dx: number; dy: number } | null = null, nhanLuc = -9, vuot = 0, vuotToi = -9, daoX = 0, daoLan: number[] = [], xa = 0, goToi = -9, chonToi = -9, lanToi = -9, lanGoc = 0, lanDich = 0, lanChieu = 1, lanV = 0, lanOn = false, dapLuc = -9, chayLuc = -9, loaiTu = 0, loaiTen: TenDongTac | null = null, daGai = false, cho = false;
  let nay: Dang = { ten: 'dung', t: 0, phai: true, het: Infinity }, mot: Dang | null = null;

  // Chỉ tọa độ và số từ tồn tại trong lượt đo, không giữ chuỗi đã chọn.
  const day = doc.createElement('canvas'), dc = day.getContext('2d')!;
  day.dataset.taroo = 'thuoc'; day.setAttribute('aria-hidden', 'true');
  Object.assign(day.style, { position: 'fixed', inset: '0', pointerEvents: 'none', userSelect: 'none', zIndex: String(zIndex + 1) });
  if (!inside) doc.body.append(day);
  let doChu: { doan: DoanThuoc[]; khoi: Khoi; cot: Khoi; nha: number; tu: number; local: boolean; ra: number; rut: boolean; cho: number; soat: number; x: number; y: number } | null = null;
  let keoChu = false, oNhap = false, henThuoc = 0;
  const xoaThuoc = (): void => { doChu = null; keoChu = false; chonToi = -9; win.clearTimeout(henThuoc); dc.clearRect(0, 0, day.width, day.height); };
  const duocDo = (): boolean => !inside && on && che !== 'an' && cd.hanh.chon && !cd.dung && !noi && !nam;
  /** Các mảnh chữ đang chọn, theo thứ tự đọc. Đo từng nút chữ, vì đo cả vùng thì khung của thẻ bao ngoài lẫn vào. */
  const manhChu = (r: Range): Khoi[] => {
    const goc = r.commonAncestorContainer, ra: Khoi[] = [], W = win.innerHeight; if (goc.nodeType === 3) return Array.from(r.getClientRects());
    const di2 = doc.createTreeWalker(goc, 4), q = doc.createRange(); let dem = 0;
    // Nhảy thẳng tới nút đầu của vùng chọn, không quét cả trang.
    di2.currentNode = r.startContainer; let n: Node | null = r.startContainer.nodeType === 3 ? r.startContainer : di2.nextNode();
    for (; n && dem < 600; n = di2.nextNode(), dem++) {
      if (r.comparePoint(n, 0) > 0) break; if (!n.nodeValue?.trim() || !r.intersectsNode(n)) continue;
      q.setStart(n, n === r.startContainer ? r.startOffset : 0); q.setEnd(n, n === r.endContainer ? r.endOffset : n.nodeValue.length);
      for (const k of q.getClientRects()) if (k.bottom > -40 && k.top < W + 40) ra.push(k);
    }
    return ra;
  };
  /** Thả chọn: thước chạy về hộp rồi mới biến mất. */
  const rutThuoc = (): void => {
    if (!doChu || doChu.local || reduced || cd.dung) { xoaThuoc(); return; }
    if (doChu.rut) return;
    doChu.rut = true; doChu.nha = win.performance.now() - 1200; keoChu = false; chonToi = -9; lam('cuonThuoc'); win.clearTimeout(henThuoc); henThuoc = win.setTimeout(xoaThuoc, 300);
  };
  const capNhatThuoc = (): void => {
    if (duocDo() && doc.activeElement?.matches('input,textarea,[contenteditable]:not([contenteditable=false])')) { xoaThuoc(); lam('doc', 1.2); return; }
    const q = doc.getSelection();
    if (!duocDo() || !q || q.isCollapsed || !q.anchorNode || !q.focusNode || !q.rangeCount) { const dangKeo = keoChu; if (duocDo()) rutThuoc(); else xoaThuoc(); if (p.nhan && duocDo()) keoChu = dangKeo; return; }
    // Đã nhả tay và đếm xong thì vùng chọn không đổi nữa, chỉ còn thước đang cuộn về.
    if (doChu?.rut && !keoChu) return;
    const g = q.getRangeAt(0), dong = gomDong(manhChu(g)), nguoc = g.startContainer !== q.anchorNode || g.startOffset !== q.anchorOffset;
    if (!dong.length) { xoaThuoc(); return; }
    const local = oNhap || che === 'yen' || reduced || !keoChu, cu = doChu && !doChu.rut ? doChu : null;
    const node = q.focusNode.nodeType === 1 ? q.focusNode as Element : q.focusNode.parentElement, cuoi = nguoc ? dong[0]! : dong.at(-1)!;
    const cot = node?.closest('p,li,h1,h2,h3,h4,blockquote,article,section,div')?.getBoundingClientRect() ?? cuoi;
    doChu = {
      doan: duongThuoc(dong, nguoc), cot: { left: Math.min(cot.left, ...dong.map((d) => d.left)), right: Math.max(cot.right, ...dong.map((d) => d.right)), top: cot.top, bottom: cot.bottom },
      khoi: cuoi, nha: p.nhan && keoChu ? Infinity : win.performance.now(), tu: 0, local, ra: cu?.ra ?? 0, rut: false, cho: cu?.cho ?? -1, soat: cu?.soat ?? -9, x: cu?.x ?? x, y: cu?.y ?? y,
    };
    chonToi = Infinity; yen = 0; mot = null; win.clearTimeout(henThuoc);
    if (local) { lam('doc', 1.2); chonToi = -9; henThuoc = win.setTimeout(xoaThuoc, 1200); wake(); return; }
    da = null; nhay = null; dau2 = null; daoToi = null; lanOn = false; nam = null; roi = null; di = false; toc = vx = vy = 0;
    if (doChu.nha !== Infinity) ketDo();
    wake();
  };
  const ketDo = (): void => {
    if (!doChu || doChu.rut || doChu.nha !== Infinity && doChu.tu) return;
    doChu.nha = win.performance.now();
    // Đọc chuỗi duy nhất ở đây để đếm; không lưu, ghi log hay gửi đi.
    doChu.tu = demTu(doc.getSelection()?.toString() ?? '');
    win.clearTimeout(henThuoc);
    henThuoc = win.setTimeout(() => { if (reduced) xoaThuoc(); else rutThuoc(); }, 1200);
  };
  /** Taroo đứng né sang bên: cạnh điểm cuối, ngoài hai lề của cột chữ, hoặc dưới đoạn; chỗ nào ít che chữ hơn thì chọn. */
  const buocThuoc = (dt: number): void => {
    if (!doChu || doChu.local || doChu.rut) return;
    const d = doChu, { a, b, y: day2 } = d.doan.at(-1)!, s = Math.sign(b - a) || 1, le = H * 0.45, ngang = clamp(day2 + H * 0.3, H + 4, dayDuoi());
    if (t > d.soat) {
      d.soat = t + 0.14;
      // Số cuối: phần cộng thêm cho chỗ kém tự nhiên. Đứng ngược phía kéo thì hơi gượng; đứng trên hay dưới thì dây nối phải băng qua dòng khác.
      const duoi = clamp(d.cot.bottom + H * 1.02, H + 4, dayDuoi()), nguoc = (sang: number): number => (sang === s ? 0 : 0.5);
      const thu2 = [[b + s * H * 0.62, ngang, 0], [b - s * H * 0.62, ngang, 0.5], [d.cot.right + H * 0.5, ngang, nguoc(1)], [d.cot.left - H * 0.5, ngang, nguoc(-1)], [b + s * H * 0.6, duoi, 1.6], [b + s * H * 0.6, d.cot.top - 4, 1.6]] as const;
      const ds = thu2.map(([x0, y0, them]) => { const lot = x0 < le || x0 > win.innerWidth - le || y0 < H * 0.9, x1 = clamp(x0, le, win.innerWidth - le), y1 = clamp(y0, H + 4, dayDuoi()); return { x: x1, y: y1, che: lot ? 9 : cho2?.che(x1, y1) ?? 0, them }; });
      d.cho = chonCho(ds, { x: b, y: ngang }, H, d.cho); d.x = ds[d.cho]!.x; d.y = ds[d.cho]!.y;
    }
    const k = 1 - Math.exp(-dt * 13); x += (d.x - x) * k; y += (d.y - y) * k;
    di = false; toc = vx = vy = 0; dichX = x; dichY = y;
  };
  const veThuoc = (dt: number): void => {
    if (inside || !doChu) return;
    if (doChu.local) { dc.clearRect(0, 0, day.width, day.height); return; }
    const dpr = clamp(win.devicePixelRatio || 1, 1, 3), w = Math.round(win.innerWidth * dpr), h = Math.round(win.innerHeight * dpr);
    if (day.width !== w || day.height !== h) { day.width = w; day.height = h; day.style.width = `${win.innerWidth}px`; day.style.height = `${win.innerHeight}px`; }
    dc.setTransform(dpr, 0, 0, dpr, 0, 0); dc.clearRect(0, 0, win.innerWidth, win.innerHeight);
    if (!hien() || cd.dung) return;
    const point = layHopThuoc(c), co = mon.find((q) => q.v === 'thuoc')?.k ?? 0, box = cv.getBoundingClientRect(), hop = point && co > 0.6 ? { x: box.left + point.x * box.width / cv.width, y: box.top + point.y * box.height / cv.height } : undefined;
    // Thước chỉ chạy ra khi hộp đã nằm trên tay.
    if (hop && !doChu.rut) doChu.ra = Math.min(1, doChu.ra + dt / 0.24);
    const L = dai(doChu.doan), age = (win.performance.now() - doChu.nha) / 1000, cuon = doChu.rut ? clamp((age - 1.2) / 0.28) : 0, rutDay = clamp(cuon / 0.72);
    veDayThuoc(dc, doChu.doan, L * Math.max(1 - doChu.ra * (2 - doChu.ra), rutDay * rutDay), clamp((cuon - 0.72) / 0.28), hop, TRANH.mau.vien);
    if (hop && age >= 0 && age < 1.5 && doChu.tu) {
      const label = doChu.rut ? 'tách!' : `${doChu.tu} từ`; dc.font = '600 10px system-ui'; const w = dc.measureText(label).width + 8, ly = hop.y + H * 0.12;
      dc.beginPath(); dc.roundRect(hop.x - w / 2, ly, w, 14, 4); dc.fillStyle = '#fff4d4'; dc.fill(); dc.strokeStyle = TRANH.mau.vien; dc.lineWidth = 1; dc.stroke();
      dc.fillStyle = TRANH.mau.vien; dc.textAlign = 'center'; dc.fillText(label, hop.x, ly + 10.3);
    }
  };

  // Khi bị bấm vào người: đồ rơi dưới đất, và việc đang làm với chúng. nhat: món cuối cùng vừa nhặt.
  const lopRoi = inside ? null : new LopRoi(win, cv, zIndex);
  let don: { pha: 'vap' | 'tuot' | 'nhat' | 'phui'; muc: MonRoi | null; vang: boolean; nhieu: boolean; x0: number; x1: number } | null = null, nhat: MonVe['v'] | null = null, bamLuc: number[] = [], xen = 0, nhanX = 0, nhanY = 0, matCuoi = false;
  /** Hình trượt nhẹ vào trong khi đứng sát mép màn, để mây, pháo giấy không bị mép màn cắt. */
  let nhichX = 0, nhichY = 0;
  const boDo = (): void => { lopRoi?.xoa(); if (don) { don = null; di = false; toc = vx = vy = 0; dichX = x; dichY = y; if (mot && DANG_NGHICH.has(mot.ten)) mot = null; } };

  // Con lắc lúc bị xách: thân, tay, chân, đuôi; phần sau trễ hơn phần trước.
  const lac = { g: 0, v: 0, px: 0, pv: 0 }, treTay = new Spring(0, 95, 9), treChan = new Spring(0, 70, 7), treDuoi = new Spring(0, 46, 5);
  let roi: { vx: number; vy: number; dich: number; du: boolean; t: number; x: number; y0: number; ben: number } | null = null;
  /** Vừa đáp dù: đứng nghỉ dưới đất tới khi con trỏ rời chỗ cũ. */
  let nghiDat: { x: number; y: number } | null = null, xe: 'van' | 'bong' | null = null, goTim = false, khuyaLuc = -1e9;
  // Nút đang được để ý, và cú đạp đang diễn ra.
  let phanh = false;
  let nutRe: HTMLElement | null = null, nutTu = 0, kieuCu = -1;
  let da: { el: HTMLElement; kieu: (typeof KIEU_NUT)[number]; q: Dang; x0: number; y0: number; ben: number; cham: boolean } | null = null;

  // Đang nói: đứng yên nhìn chủ. Nép: màn hẹp hết chỗ trống thì nhỏ lại, ló nửa người ở mép (1 phải, -1 trái).
  let noi: LoiNoi | null = null, neoX = NaN, neoY = NaN, nep: 0 | 1 | -1 = 0, thu = 1, xetRa = false, noiCho = false;
  const hep = (): boolean => !inside && win.innerWidth < MAN_HEP;
  const datNep = (v: 0 | 1 | -1): void => { nep = v; const k = v ? 0.8 : 1; if (k !== thu) { thu = k; fit(); } };
  const baoNeo = (): void => { if (!noi?.neo) return; const ax = Math.round(x + nhichX), ay = Math.round(y + nhichY - H); if (ax === neoX && ay === neoY) return; neoX = ax; neoY = ay; noi.neo({ x: ax, y: ay, cao: H }); };

  const hien = (): boolean => on && che !== 'an';
  const fit = (): void => {
    const dpr = clamp(win.devicePixelRatio || 1, 1, 3); H = coThat(cd.co, win.innerWidth) * thu; scale = H / ART_H;
    const w = Math.ceil(PAD.x * 2 * scale), h = Math.ceil((PAD.up + PAD.down) * scale);
    cv.style.width = `${w}px`; cv.style.height = `${h}px`; cv.width = sc.width = Math.round(w * dpr); cv.height = sc.height = Math.round(h * dpr);
    if (inside) cv.style.bottom = `${-(PAD.down - 40) * scale}px`;
  };
  const datCho = (): void => { if (inside) return; cv.style.transform = `translate3d(${x + nhichX - PAD.x * scale}px,${y + nhichY - PAD.up * scale}px,0)`; baoNeo(); };
  const dayDuoi = (): number => win.innerHeight - 6;
  const giuTrong = (): void => { const w = H * 0.32; if (!nep) x = clamp(x, w, Math.max(w, win.innerWidth - w)); y = clamp(y, Math.min(H + 4, dayDuoi()), dayDuoi()); };
  /** Tâm đầu trên màn hình. */
  const dauO = (): [number, number] => { if (!inside) return [x + nhichX, y + nhichY - H * 0.57]; const r = cv.getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - (PAD.down + 250) * scale]; };
  /** Con trỏ có đang ở trên người Taroo không. */
  const tren = (): boolean => { const [hx, hy] = dauO(); return Math.abs(p.x - hx) < H * 0.25 && p.y > hy - H * 0.4 && p.y < hy + H * 0.58; };

  /** Chơi một động tác một lượt (hoặc giây, với loại lặp). */
  const lam = (ten: TenDongTac, giay?: number): void => {
    if (dead || cd.dung || TUY.khoa) return;
    const D = DONG_TAC[ten]; mot = { ten, t: 0, phai: ten === 'tiepDu' || ten === 'cuonThuoc' ? nay.phai : phiaPhai(), het: giay ?? (D.lap ? 2.4 : D.dai) };
    if (reduced) { still(); veDung(); } else wake();
  };
  const phiaPhai = (): boolean => (p.co ? p.x >= dauO()[0] : Math.cos(want * RAD) >= -0.1);
  const bat = (h: HanhDong): boolean => cd.hanh[h] && !cd.dung && (che !== 'yen' || h === 'vuot' || h === 'nghi');
  /** Đổi phản ứng cũ sang bản lấy đồ từ túi khi chủ đang bật. */
  const quaTui = (ten: TenDongTac): TenDongTac => (cd.hanh.tui ? DOI_TUI[ten] ?? ten : ten);
  /** Trò vặt lúc để yên: gãi tai, ngáp, lục túi lôi nhầm giày cũ; khuya thì đội mũ ngủ, thắp đèn lồng, mỗi nửa giờ một lần. */
  const troVat = (): TenDongTac => {
    const gio = new Date().getHours(), r = Math.random();
    if (cd.hanh.tui && (gio >= 22 || gio < 5) && t - khuyaLuc > 1800) { khuyaLuc = t; return 'khuya'; }
    return cd.hanh.tui && r < 0.45 ? 'lucTui' : r < 0.75 ? 'gai' : 'ngap';
  };
  const choi = (): boolean => cd.cheDo === 'choi' && !inside;
  /** Con trỏ cách tâm người bao xa, tính bằng số lần chiều cao. */
  const cach = (): number => (p.co ? Math.hypot(p.x - x, p.y - (y - H * 0.45)) / H : 99);
  const dangNghi = (): boolean => nay.ten === 'ngu' || nay.ten === 'nam' || nay.ten === 'ngoi';

  /** Chọn việc đang làm theo hoàn cảnh; động tác một lượt được ưu tiên. */
  const nghi = (): Dang => {
    if (roi) { const ten = roi.du ? 'roiDu' : 'roi'; return nay.ten === ten ? nay : { ten, t: 0, phai: phiaPhai(), het: Infinity }; }
    if (nam) return nay.ten === 'nhac' ? nay : { ten: 'nhac', t: 0, phai: phiaPhai(), het: Infinity };
    if (doChu && !doChu.local && !doChu.rut) { const dc2 = doChu.doan.at(-1)!.b - doChu.x, phai = dc2 > 0; if (nay.ten !== 'doc') return { ten: 'doc', t: 0, phai, het: Infinity }; if (Math.abs(dc2) > H * 0.2) nay.phai = phai; return nay; }
    if (mot) { if (mot.t >= mot.het) mot = null; else return mot; }
    let ten: TenDongTac = 'dung';
    if (lanOn) ten = 'lan';
    else if (noi && !nhay) ten = 'dung';
    else if (nhay) ten = nhay.t < LAY_DA ? 'rinh' : 'chay';
    else if (di) { ten = xe ?? (chay ? 'chay' : 'di'); if (xe && nay.ten === xe && Math.abs(vx) > 60) nay.phai = vx > 0; }
    else if (cd.dung || inside) ten = 'dung';
    else if (t < vuotToi) ten = 'vuot';
    else if (che === 'yen') ten = !bat('nghi') ? 'dung' : yen > 90 && !nep ? 'ngu' : 'ngoi';
    else if (choi() && !(t < goToi) && !cho) ten = viec.ten;
    else if (t < goToi) ten = goTim && cd.hanh.tui ? 'timKiem' : 'go';
    else if (t < chonToi) ten = 'doc';
    else if (cho) ten = 'cho';
    else if (yen > 46 && !nep && bat('nghi')) ten = 'ngu';
    else if (yen > 28 && !nep && bat('nghi')) ten = 'nam';
    else if (yen > 13 && bat('nghi')) ten = 'ngoi';
    else if (yen > 8 && !daGai && bat('nghi')) { daGai = true; lam(troVat()); return mot!; }
    else if (nutRe && !di && bat('nut') && t - nutTu > 0.12 && t - nutTu < 9) { const c2 = choNut(nutRe); ten = c2 ? 'rinh' : 'dung'; if (c2 && nay.ten !== 'rinh') return { ten, t: 0, phai: c2.ben < 0, het: Infinity }; }
    else if (bat('conTro') && p.co && !p.cam && dau) {
      const l = dau.loai(), k = THEO_CON_TRO.find(([r]) => r.test(l))?.[1] ?? null;
      if (k !== loaiTen) { loaiTen = k; loaiTu = t; }
      // Giữ điệu bộ một lúc rồi thôi, để không làm mãi một trò.
      if (k && t - loaiTu > 0.22 && t - loaiTu < 6.5) ten = quaTui(k);
    }
    return ten === nay.ten && nay !== mot && nay.het === Infinity ? nay : { ten, t: 0, phai: di && xe ? dichX > x : phiaPhai(), het: Infinity };
  };

  /** Chỗ đứng cạnh một nút: phía gần Taroo hơn nếu còn đủ chỗ. ben: -1 đứng bên trái nút, 1 bên phải. */
  const choNut = (el: HTMLElement, giu = 0): { r: DOMRect; ben: number; x: number; y: number } | null => {
    if (!el.isConnected) return null;
    const r = el.getBoundingClientRect(), can = H * 0.86; if (r.width < 8 || r.width > 460 || r.height < 8 || r.height > 150 || r.bottom < 0 || r.top > win.innerHeight) return null;
    let b = giu || (x < r.left + r.width / 2 ? -1 : 1); const trai = r.left, ph = win.innerWidth - r.right;
    if ((b < 0 ? trai : ph) < can && !giu) b = trai > ph ? -1 : 1;
    return { r, ben: b, x: (b < 0 ? r.left : r.right) + b * H * 0.5, y: clamp(r.top + r.height / 2 + H * 0.25, Math.min(H + 4, dayDuoi()), dayDuoi()) };
  };
  /** Bắt đầu một cú đạp. Không đụng gì tới cú bấm thật. */
  const gan = (el: Element): boolean => { const r = el.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - (y - H * 0.4)) < H * 3.4; };
  const dapNut = (el: HTMLElement): boolean => {
    if (nhay || roi?.du) return false; if (da && !da.cham && mot === da.q) return true; // Cú trước chưa chạm: để nó chạm nốt.
    const c2 = choNut(el); if (!c2) return false;
    do kieuCu = (kieuCu + 1) % 3; while (KIEU_NUT[kieuCu] === 'giam' && c2.r.top < H * 1.35);
    const kieu = KIEU_NUT[kieuCu]!, tiep = !!da; sauDap = null; lam(kieu); if (!mot) return false;
    mot.phai = c2.ben < 0; if (tiep) mot.t = 0.05; da = { el, kieu, q: mot, x0: x, y0: y, ben: c2.ben, cham: false }; di = false; toc = vx = vy = 0; roi = null; return true;
  };
  /** Nút lún rồi bật lại. Dùng hoạt ảnh cộng thêm của trình duyệt nên kiểu gốc của nút không hề bị ghi đè. */
  const lunNut = (el: HTMLElement, kieu: string, ben: number): void => {
    el.dispatchEvent(new CustomEvent('cham', { detail: { kieu, ben } }));
    if (!cd.lun || typeof el.animate !== 'function') return;
    const dx = kieu === 'dap' ? -ben * 2.5 : -ben, dy = kieu === 'dap' ? 0.5 : 3, k = kieu === 'giam' ? '1.01,.94' : '.98,.97';
    const chay = (): void => { if (el.isConnected && !dead) el.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${k})`, offset: 0.22, easing: 'ease-out' }, { transform: `translate(${-dx * 0.3}px,${-dy * 0.35}px) scale(1.008)`, offset: 0.6 }, { transform: 'none' }], { duration: 300, composite: 'add', easing: 'ease-out' }); };
    // Tay còn đang giữ nút thì đợi thả, để nút không trượt khỏi con trỏ giữa cú bấm.
    if (p.nhan) choLun = { chay, t }; else chay();
  };
  /** Phản ứng của trang (chép, gửi biểu mẫu...) tới giữa cú đạp thì đợi Taroo đáp xuống rồi mới làm. */
  let sauDap: { ten: TenDongTac; giay?: number } | null = null;
  /** Chào một cái khi trang đổi nội dung. */
  const trang = (): void => { if (bat('trang') && !nhay && !(choi() && dangNghi())) phanUng('haiTay'); };
  const phanUng = (goc: TenDongTac, lau?: number): void => { const ten = quaTui(goc), giay = ten === goc ? lau : undefined; if (noi || mot?.ten === ten || sauDap?.ten === ten) return; if (da && mot === da.q) sauDap = { ten, giay }; else { tinhDay(); lam(ten, giay); } };
  let choLun: { chay: () => void; t: number } | null = null;
  /** Đường bay của cú đạp: tới đúng mép nút lúc chạm, rồi về chỗ đứng cạnh nút. */
  const buocDap = (): void => {
    if (sauDap && (!da || mot !== da.q || da.q.t > 0.95)) { const p2 = sauDap; sauDap = null; if (!mot || mot === da?.q) { da = null; lam(p2.ten, p2.giay); } }
    if (!da) return; if (mot !== da.q) { da = null; return; }
    const q = da.q.t, c2 = choNut(da.el, da.ben); if (!c2) { da = null; return; }
    const { r, ben: b } = c2, m = b < 0 ? r.left : r.right, giua = r.top + r.height / 2;
    // Tầm với của từng kiểu, đo từ dáng lúc chạm (px của tranh): ngang tới mép nút, cao so với mặt đất.
    const [tx, ty] = da.kieu === 'dap' ? [m + b * 92 * scale, giua + 66 * scale] : da.kieu === 'dapTay' ? [m + b * 96 * scale, giua + 108 * scale] : [m - b * Math.min(r.width / 2, 46 * scale), r.top + 2];
    const cong = (x0: number, y0: number, x1: number, y1: number, k: number, h: number): void => { x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k - 4 * h * k * (1 - k); };
    const xa = Math.hypot(tx - da.x0, ty - da.y0), roiNut = da.kieu === 'giam' ? 0.62 : da.kieu === 'dap' ? CHAM + 0.06 : 0.6, dap = da.kieu === 'dapTay' ? 0.85 : da.kieu === 'dap' ? 0.92 : 0.95;
    if (q < CHAM) { const k = clamp((q - 0.1) / (CHAM - 0.1)); cong(da.x0, da.y0, tx, ty, da.kieu === 'dapTay' ? k * k * (3 - 2 * k) : k, da.kieu === 'dapTay' ? xa * 0.12 : Math.max(26 * scale * 3, xa * 0.22) * (da.kieu === 'giam' ? 1.2 : 0.5)); }
    else if (q < roiNut) { x = tx; y = ty; }
    else { const k = clamp((q - roiNut) / (dap - roiNut)); cong(tx, ty, c2.x, c2.y, da.kieu === 'dapTay' ? k * k * (3 - 2 * k) : k, da.kieu === 'dapTay' ? 6 : H * (da.kieu === 'dap' ? 0.62 : 0.4)); }
    if (q >= CHAM && !da.cham) { da.cham = true; lunNut(da.el, da.kieu, b); }
    dichX = x; dichY = y; yen = 0;
  };
  /** Con lắc treo ở con trỏ: tay kéo tăng tốc sang phải thì thân văng sang trái. */
  const buocLac = (dt: number): void => {
    const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n, vp = nam ? (p.x - lac.px) / Math.max(dt, 0.004) : 0; lac.px = p.x;
    const v0 = lac.pv; lac.pv += (vp - lac.pv) * (1 - Math.exp(-dt * 26)); const a = nam ? clamp((lac.pv - v0) / Math.max(dt, 0.004) / 170, -75, 75) : 0;
    for (let i = 0; i < n; i++) { const g = lac.g * RAD; lac.v += (-(nam ? 46 : 150) * Math.sin(g) - lac.v * RAD * (nam ? 2.6 : 16) + a * Math.cos(g)) / RAD * h; lac.g += lac.v * h; }
    if (Math.abs(lac.g) > 62) { lac.g = Math.sign(lac.g) * 62; lac.v *= -0.2; }
    treTay.step(lac.g, dt); treChan.step(lac.g, dt); treDuoi.step(lac.g, dt);
  };
  let soatBen = 0, ha = 0, mangK = 0, reLuc = -9;
  const bamTay = taoBam();
  /** Điểm đứng cạnh con trỏ: b là bên trái hay phải, h là hạ thấp thêm mấy phần thân. */
  const canhTro = (b: number, h = ha): { x: number; y: number } => {
    const w = H * 0.25 + TUY.cach; let tx = p.x + b * w; if (tx > win.innerWidth - H * 0.3) tx = p.x - w; else if (tx < H * 0.3) tx = p.x + w;
    return { x: tx, y: clamp(p.y + TUY.lech + H * (0.42 + h), Math.min(H + 4, dayDuoi()), dayDuoi()) };
  };
  /** Chọn chỗ đứng cạnh con trỏ và chạy tới đó. */
  const buocDi = (dt: number): void => {
    const bam = mot && !['tayTrai', 'tayPhai', 'haiTay', 'ngac'].includes(mot.ten);
    if (doChu && !doChu.local) { di = false; return; }
    if (nam || roi || da) { di = false; return; }
    if (TUY.mang && p.co) {
      [x, y] = bamTay.buoc(x, y, p, H, win.innerWidth, dayDuoi(), dt); vx = bamTay.v.x; vy = bamTay.v.y; toc = Math.hypot(vx, vy); dichX = x; dichY = y; xe = null; chay = false; phanh = false;
      di = toc > (di ? 25 : 60); if (!di) return;
      huongDi = bamTay.ben < 0 ? 0 : 180;
      // Chân bước nhanh vừa phải dù tay bạn vung nhanh tới đâu.
      vong = vongDi(huongDi); pha = (pha + Math.min((toc / scale) / vong, 3.4) * dt) % 1; return;
    }
    if (don) return;
    const nut = nutRe && !TUY.mang && bat('nut') && t - nutTu > 0.12 && t - nutTu < 9 ? choNut(nutRe) : null;
    if (nhay || daoToi !== null) return;
    if (follow && !noi && bat('theo') && !choi() && p.co && !p.cam && !bam && !lanOn && !(t < vuotToi) && !(nghiDat && Math.hypot(p.x - nghiDat.x, p.y - nghiDat.y) < H * 0.6)) {
      nghiDat = null;
      if (!di) { const s = Math.sign(x - p.x) || 1; if (Math.abs(x - p.x) > H * 0.2) ben = s; }
      let tx = canhTro(ben).x;
      // Chỗ sắp đứng đè lên nút hay ô nhập thì sang bên kia, hoặc đứng thấp xuống một chút.
      if (di && cho2 && !nut && t > soatBen) {
        soatBen = t + 0.15; const cu = ben; ha = 0;
        // Đè lên chữ thì chỉ đổi khi có chỗ thật trống; đè lên nút thì chỗ nào đỡ hơn cũng đổi.
        const d0 = cho2.che(tx, canhTro(cu).y);
        if (d0 >= 3) { const c2 = [[-cu, 0], [cu, 1.05], [-cu, 1.05]].map(([b, h]) => { const q = canhTro(b!, h); return { b: b!, h: h!, d: cho2.che(q.x, q.y) }; }).sort((a, b) => a.d - b.d)[0]!; if (c2.d < (d0 >= 10 ? 10 : 3)) { ben = c2.b; ha = c2.h; tx = canhTro(ben).x; } }
      }
      const ty = canhTro(ben).y, d = Math.hypot((nut ? (tx = nut.x) : tx) - x, (nut ? nut.y : ty) - y), xa0 = nut || TUY.toi ? 3 : H * 0.75; TUY.toi = false;
      // Con trỏ còn gần, hoặc đang rê trên người thì đứng yên cho vuốt.
      if (di || (d > xa0 && (nut || !tren()))) { dichX = tx; dichY = nut ? nut.y : ty; if (!di && d > xa0) { di = true; pha = 0; } phanh = false; }
    } else if (di && (bam || noi || lanOn || !bat('theo') || !p.co || choi())) { if (!phanh) { phanh = true; dichX = x + vx * 0.12; dichY = y + vy * 0.12; } }
    if (!di) { xe = null; return; }
    const dx = dichX - x, dy = dichY - y, d = Math.hypot(dx, dy);
    // Con trỏ ở rất xa: đi ngang thì trượt ván, lên cao thì bám bóng bay. Đã lên xe thì đi tới nơi mới xuống.
    if (!xe && cd.hanh.tui && d > Math.max(600, 7.5 * H)) xe = -dy > Math.abs(dx) * 0.9 ? 'bong' : 'van';
    // Xa thì phóng nhanh, gần thì chậm dần.
    // Con trỏ còn đang rê thì đi chậm lại theo nó, không dừng rồi chạy lại từng chặp.
    const dangRe = t - reLuc < 0.14, muon = Math.min(Math.max(d * 5.5, dangRe ? 20 : 120), 150 + d * 2.1, 1500) * TUY.toc, tang = (muon > toc ? 2600 : 5200) * TUY.toc;
    toc += clamp(muon - toc, -tang * dt, tang * dt);
    if (dangRe ? d < 0.5 : d < 2.5 || (d < 6 && toc < 130)) {
      if (dangRe) return; di = false; xe = null; toc = vx = vy = 0; chay = false; if (t - chayLuc < 0.5) dapLuc = t; yen = Math.min(yen, 1); return; }
    const k = Math.min(1, (toc * dt) / d); vx = (dx / d) * toc; vy = (dy / d) * toc; x += dx * k; y += dy * k;
    const a = (Math.atan2(-dy, dx) / RAD + 360) % 360;
    if (d > 14 && Math.abs(wrap180(a - want)) > 22.5 + 9) want = (Math.round(a / 45) * 45) % 360;
    if (d > 6) huongDi = a;
    const u = toc / scale; chay = chay ? u > 230 : u > 360; if (chay) chayLuc = t;
    // Mỗi bước nhảy dài theo tốc độ, nhịp chân gần như không đổi.
    vong = chay ? clamp(u / (2.3 + Math.min(1, u / 5200) * 0.9), 130, 2600) : vongDi(huongDi);
    pha = (pha + (u * dt) / vong) % 1;
  };

  // Tự đi: nhảy tới chỗ đậu, đậu theo phần tử, dạo quanh, nghỉ. Dùng chung cho chế độ tự đi chơi, màn đọc và màn cảm ứng.
  const LAY_DA = 0.32, cho2 = inside ? null : taoTimCho(doc, () => H, dayDuoi, opt.cho);
  let nhay: { x0: number; y0: number; toi: ChoDau; diem: { x: number; y: number }; t: number; T: number; h: number } | null = null;
  let dau2: ChoDau | null = null, daoToi: number | null = null, viec: { ten: TenDongTac; het: number; ngo: boolean } = { ten: 'dung', het: 2, ngo: false }, soatToi = 0, tranhToi = -9, giamEl: HTMLElement | null = null, ngoX = 0;
  const datDat = (cx: number): ChoDau => ({ el: null, ax: 0, ay: 0, ox: cx, oy: 0 });
  const nhayToi = (toi: ChoDau, diem = cho2!.noi(toi)): void => {
    if (!diem) return;
    const d = Math.hypot(diem.x - x, diem.y - y); if (d < 6) { dau2 = toi; return; }
    if (toi.el) datNep(0);
    mot = null; da = null; daoToi = null; dau2 = null; giamEl = null; yen = 0; vx = vy = toc = 0;
    nhay = { x0: x, y0: y, toi, diem, t: 0, T: clamp(0.42 + d / 950, 0.45, 1), h: Math.max(H * 0.45, Math.min(H * 1.5, d * 0.22)) };
    huongDi = Math.abs(diem.x - x) < H * 0.3 ? (diem.y < y ? 90 : 270) : diem.x > x ? 0 : 180; want = huongDi === 90 ? 45 : huongDi === 270 ? 315 : huongDi;
  };
  const nghiMot = (ten: TenDongTac, giay: number, ngo = false): void => { viec = { ten, het: t + giay / TUY.hieuDong, ngo }; };
  /** Chọn việc kế tiếp khi tự đi chơi. Nghỉ nhiều, đi ít. */
  const viecMoi = (): void => {
    // Vừa ngồi nghỉ xong thì ưu tiên đi đâu đó, không ngồi lại tiếp.
    const vuaNghi = viec.ten === 'ngoi', r = Math.random() * (vuaNghi ? 0.6 : 1), lau = (a: number, b: number): number => a + Math.random() * (b - a);
    want = [270, 315, 225][Math.floor(Math.random() * 3)]!; ngoX = Math.random() * 2 - 1;
    if (viec.ten === 'nam') { nghiMot('ngu', lau(25, 60)); return; }
    if (viec.ten === 'ngu') { lam('tinh'); nghiMot('dung', 5); return; }
    if (r < 0.3) { const c2 = cho2!.quanh(x, y, H * 7)[0] ?? cho2!.quanh(x, y, H * 14)[0]; if (c2) { nhayToi(c2); nghiMot('dung', lau(4, 8), Math.random() < 0.6); return; } if (dau2?.el) { const g = cho2!.goc(); nhayToi(gocDau(g), g); nghiMot('dung', lau(4, 8)); return; } }
    if (r < 0.46) {
      // Dạo dọc theo chỗ đang đứng, trong mép của nó và không giẫm lên thứ gì.
      const q = dau2?.el && dau2.ay === 0 ? dau2.el.getBoundingClientRect() : dau2?.el ? null : { left: 0, right: win.innerWidth }, b = Math.random() < 0.5 ? -1 : 1;
      if (q) for (const s of [b, -b]) { const to = clamp(x + s * lau(1, 3) * H, q.left + H * 0.4, q.right - H * 0.4); if (Math.abs(to - x) > H * 0.5 && cho2!.che(to, y) < 3) { daoToi = to; nghiMot('dung', 30); return; } }
    }
    if (r < 0.54) { giamEl = cho2!.trangTri(x, y); if (giamEl) { lam('giam'); nghiMot('dung', lau(4, 7), true); return; } }
    if (r < 0.66) { lam(troVat()); nghiMot('dung', lau(6, 10)); return; }
    if (r < 0.86) { nghiMot('ngoi', lau(8, 18)); return; }
    if (r < 0.95) { nghiMot('nam', lau(8, 14)); return; }
    nghiMot('dung', lau(4, 9), true);
  };
  const buocTuDi = (dt: number): void => {
    const tu = choi() || che === 'yen' || p.cam || !p.co || !bat('theo');
    if (don) { nhay = null; daoToi = null; return; }
    if (nam || roi || da || lanOn || cd.dung || !cho2) { nhay = null; daoToi = null; if (nam || roi || da) { dau2 = null; datNep(0); } return; }
    if (nhay) {
      nhay.t += dt; const k = clamp((nhay.t - LAY_DA) / nhay.T), dich = cho2.noi(nhay.toi) ?? nhay.diem;
      // Đích có thể trôi theo trang đang cuộn: bay tới chỗ hiện tại của nó.
      if (nhay.toi.el || k < 1) nhay.diem = dich;
      x = nhay.x0 + (dich.x - nhay.x0) * k; y = nhay.y0 + (dich.y - nhay.y0) * k - 4 * nhay.h * k * (1 - k); pha = 0.12 + 0.86 * k; vong = 420;
      if (k >= 1) { dau2 = nhay.toi; nhay = null; dapLuc = t; dichX = x; dichY = y; want = nep ? (nep > 0 ? 225 : 315) : Math.cos(huongDi * RAD) < -0.1 ? 225 : 315; soatToi = t + 1; if (noi?.dongTac && noiCho) lam(noi.dongTac, noi.giay); noiCho = false; }
      return;
    }
    if (!tu) { dau2 = null; daoToi = null; datNep(0); return; }
    if (di && daoToi === null) return;
    if (!dau2) dau2 = Math.abs(y - dayDuoi()) < 3 ? datDat(x) : null;
    if (dau2) {
      const q = cho2.noi(dau2);
      // Chỗ đậu bị cuộn mất hay biến mất: nhảy xuống đất.
      if (!q) { x = clamp(x, H * 0.4, win.innerWidth - H * 0.4); y = clamp(y, H * 0.5, win.innerHeight + H * 0.5); const g = che === 'yen' ? gocTot() : { x, y: dayDuoi() }; nhayToi(gocDau(g)); return; }
      if (daoToi === null) { x = q.x; y = q.y; } else y = q.y;
    } else if (!mot && choi()) { nhayToi(cho2.quanh(x, y, H * 5)[0] ?? datDat(x)); return; }
    if (noi) return;
    // Đang che thứ gì cần dùng, hoặc chuột tới gần chỗ đang che: tránh sang chỗ khác.
    if (t > soatToi && !p.nhan) {
      soatToi = t + 0.9;
      // Sang trang mới mà góc đã trống thì thôi nép.
      if (nep && xetRa) { const g = cho2.goc(); xetRa = false; if (cho2.che(g.x, g.y) < 2) { datNep(0); nhayToi(gocDau(g), g); return; } }
      const d = cho2.che(x, y), gan = cach() < 1.15;
      if (t > tranhToi && (d >= 10 || (d >= 3 && che === 'yen') || (d >= 2 && (gan || hep())))) {
        const c2 = che === 'yen' || !choi() ? undefined : cho2.quanh(x, y, H * 9).find((q) => { const o = cho2.noi(q)!; return Math.hypot(o.x - p.x, o.y - p.y) > H * 1.5; }), cu = nep, g = c2 ? { x, y } : gocTot();
        // Góc nào cũng vướng như nhau thì đứng yên, không nhảy qua nhảy lại.
        if (c2) { nhayToi(c2); nghiMot('dung', 5); tranhToi = t + 2; } else if (cho2.che(g.x, g.y) < d && Math.hypot(g.x - x, g.y - y) > H * 0.4) { nhayToi(gocDau(g), g); tranhToi = t + 2; } else { datNep(cu); tranhToi = t + 6; }
        return;
      }
    }
    if (daoToi !== null) {
      const s = Math.sign(daoToi - x), toi = Math.abs(daoToi - x); if (mot || toi < 2) { if (dau2) dau2 = dau2.el ? { ...dau2, ax: 0, ox: x - dau2.el.getBoundingClientRect().left } : datDat(x); daoToi = null; di = false; toc = 0; dichX = x; dichY = y; nghiMot('dung', 3 + Math.random() * 5, Math.random() < 0.5); want = 270 + s * 45; return; }
      di = true; chay = false; toc = Math.min(H * 0.62, toi * 3 + 8); x += s * Math.min(toi, toc * dt); vx = s * toc; vy = 0; huongDi = s > 0 ? 0 : 180; want = huongDi; vong = vongDi(huongDi); pha = (pha + ((toc / scale) * dt) / vong) % 1; dichX = x; dichY = y; return;
    }
    if (giamEl && mot?.ten === 'giam' && mot.t >= CHAM) { const e = giamEl; giamEl = null; if (cd.lun && e.isConnected) e.animate([{ transform: 'none' }, { transform: 'translateY(3px) rotate(-3deg)', offset: 0.25 }, { transform: 'translateY(-2px) rotate(2deg)', offset: 0.6 }, { transform: 'none' }], { duration: 420, composite: 'add', easing: 'ease-out' }); }
    if (choi() && che === 'thuong' && !mot && t > viec.het && !p.nhan && !(t < vuotToi)) viecMoi();
  };
  /** Bấm vào người. Bấm dồn thì vấp ngã đổ túi; đang cầm đồ thì tuột tay; còn lại giật mình và đập tay xen kẽ. */
  const biBam = (): void => {
    if (!bat('nghich') || che !== 'thuong' || noi || !lopRoi) return;
    if (reduced) { matCuoi = true; still(); win.clearTimeout(hen); hen = win.setTimeout(() => { matCuoi = false; mot = null; still(); }, 1600); return; }
    if (nay.ten === 'ngu') { yen = 0; lam('tinh'); return; }
    yen = 0; if (da || nhay || roi || lanOn || ['vap', 'nga', 'tinh', 'omDo'].includes(nay.ten)) return;
    // Đồ còn vương vãi: ôm lấy món vừa nhặt.
    if (lopRoi.con || don?.pha === 'nhat') { if (nhat) { lam('omDo'); if (don) don.muc = null; else don = { pha: 'nhat', muc: null, vang: true, nhieu: true, x0: x, x1: x }; di = false; } return; }
    if (don) return;
    bamLuc = [...bamLuc.filter((q) => t - q < 1.9), t]; goToi = vuotToi = -9; vuot = 0; di = false; toc = vx = vy = 0; dichX = x; dichY = y;
    if (bamLuc.length >= 4) { bamLuc = []; if (!cd.hanh.tui) { lam('nga'); return; } nhat = null; mon = mon.filter((m) => m.cu); lam('vap'); don = { pha: 'vap', muc: null, vang: false, nhieu: true, x0: x, x1: x }; return; }
    const cam = mon.filter((m) => !m.cu && !m.kieu && m.k > 0.7 && m.o && !KHONG_TUOT.has(m.v));
    if (cam.length) {
      const s = nay.phai ? 1 : -1; nhat = null; mon = mon.filter((m) => !cam.includes(m));
      lopRoi.tha(cam.map((m, i) => monRoi(m.v, x + nhichX + m.o!.x * scale, y + nhichY + m.o!.y * scale, s * (0.9 - i * 2.1) * H, -1.9 * H, m.o!.r, s * (4 - i * 9), scale)), x, y, H);
      lam('tuotTay'); if (mot) mot.phai = s > 0; don = { pha: 'tuot', muc: null, vang: true, nhieu: false, x0: x, x1: x }; return;
    }
    if (mot && (mot.ten === 'giatMinh' || mot.ten === 'dapTro') && mot.t < 0.3) return;
    lam(xen++ % 2 ? 'dapTro' : 'giatMinh');
  };
  /** Dọn đồ rơi: chạy tới từng món gần nhất, cúi nhặt, nhét vào túi. Quá tám giây thì phần còn lại tự bay về túi. */
  const buocDon = (dt: number): void => {
    if (!lopRoi || (!lopRoi.co && !don)) return;
    lopRoi.buoc(dt, [x, y - 108 * scale], TRANH.mau); if (lopRoi.tuoi > 8) lopRoi.hutHet();
    if (nam || roi || da || nhay || noi || cd.dung || (doChu && !doChu.local) || (mot && !DANG_NGHICH.has(mot.ten))) { if (don) { don = null; di = false; toc = vx = vy = 0; dichX = x; dichY = y; } return; }
    if (!don) { if (!lopRoi.con) return; don = { pha: 'nhat', muc: null, vang: true, nhieu: true, x0: x, x1: x }; }
    yen = 0; dichX = x; dichY = y;
    if (don.pha === 'vap') {
      if (!don.vang && nay.ten === 'vap' && nay.t >= VANG) { don.vang = true; lopRoi.tha(vangTui(x, y - 60 * scale, H, 6 + Math.floor(Math.random() * 3), Math.random), x, y, H); }
      if (!mot) don.pha = 'nhat'; else return;
    }
    if (don.pha === 'tuot') { if (mot) return; don.pha = 'nhat'; }
    if (don.pha === 'phui') { if (!mot) { don = null; } return; }
    if (mot?.ten === 'nhatDo') {
      x = don.x0 + (don.x1 - don.x0) * Math.min(1, mot.t / NHAT) ** 0.8;
      if (mot.t >= NHAT && don.muc) { nhat = don.muc.v; lopRoi.bo(don.muc); don.muc = null; }
      return;
    }
    if (mot) return;
    const ds = lopRoi.ds.filter((m) => !m.hut);
    if (!ds.length) { di = false; toc = vx = vy = 0; if (don.nhieu && nhat) { don.pha = 'phui'; lam('phuiTay'); } else don = null; return; }
    const nam2 = ds.filter((m) => m.nam); if (!don.muc || !ds.includes(don.muc)) don.muc = nam2.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null;
    const m = don.muc; if (!m) { di = false; toc = vx = vy = 0; return; }
    const tam = TAM_NHAT * scale, W = win.innerWidth, le = H * 0.3, dung = [m.x - tam, m.x + tam].filter((q) => q > le && q < W - le).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] ?? clamp(m.x, le, W - le), con = dung - x;
    if (Math.abs(con) > H * 0.42) {
      const s = Math.sign(con); if (!di) { di = true; pha = 0; toc = H * 2; } chay = true; toc = Math.min(toc + H * 45 * dt, H * 6.5); vx = s * toc; vy = 0; x += s * Math.min(toc * dt, Math.abs(con)); huongDi = s > 0 ? 0 : 180; want = huongDi; vong = 250; pha = (pha + ((toc / scale) * dt) / vong) % 1; return;
    }
    di = false; chay = false; toc = vx = vy = 0; lam('nhatDo'); if (mot) { (mot as Dang).phai = m.x > dung; don.x0 = x; don.x1 = dung; }
  };
  /** Vùng của động tác đang làm phải nằm trong màn: sát mép thì trượt hình vào vừa đủ. */
  const buocNhich = (dt: number): void => {
    const q = VUNG[nay.ten], W = win.innerWidth, cao2 = win.innerHeight; let gx = 0, gy = 0;
    if (!roi && !nhay && !da && !nep && !inside && !(doChu && !doChu.local)) {
      const tren2 = y + q[1] * scale - 3, duoi = y + q[3] * scale + 2; gy = tren2 < 0 ? -tren2 : duoi > cao2 ? cao2 - duoi : 0;
      // Đang chạy, đang bị xách hay đang với tới món đồ thì chỗ đứng ngang phải đúng.
      if (!di && !nam && nay.ten !== 'nhatDo') { const trai = x + (nay.phai ? q[0] : -q[2]) * scale - 3, phai = x + (nay.phai ? q[2] : -q[0]) * scale + 3; gx = trai < 0 ? -trai : phai > W ? W - phai : 0; }
    }
    const k = dt ? 1 - Math.exp(-dt * 9) : 1; nhichX += (gx - nhichX) * k; nhichY += (gy - nhichY) * k; if (!gx && Math.abs(nhichX) < 0.2) nhichX = 0; if (!gy && Math.abs(nhichY) < 0.2) nhichY = 0;
  };
  /** Góc trống nhất; màn hẹp mà góc nào cũng đè nội dung thì ló ra từ mép màn, trong lề trang. */
  const gocTot = (): { x: number; y: number } => {
    const g = cho2!.goc(), d = cho2!.che(g.x, g.y); if (!hep() || d < 2) { datNep(0); return g; }
    datNep(1); // Đo bằng cỡ lúc nép, nhỏ hơn cỡ thường.
    const W = win.innerWidth; let tot: { x: number; y: number; b: 1 | -1 } | null = null, it = d;
    for (const cao of [0, 60, 130, 200]) for (const b of [1, -1] as const) { const q = { x: b > 0 ? W : 0, y: dayDuoi() - cao, b }, o = cho2!.che(q.x, q.y); if (o < it) { it = o; tot = q; } }
    datNep(tot ? tot.b : 0); return tot ?? g;
  };
  /** Góc trang có thể phải đứng cao hơn mép dưới để chừa thanh dưới: giữ nguyên độ cao đó. */
  const gocDau = (g: { x: number; y: number }): ChoDau => ({ el: null, ax: 0, ay: 0, ox: g.x, oy: Math.min(0, g.y - dayDuoi()) });

  const S = new Float64Array(DAI), V = new Float64Array(DAI), lech = new Float64Array(DAI), lechV = new Float64Array(DAI), S1 = new Float64Array(DAI);
  let tronT = 1, tronD = 0.2, dtCu = 0.016, hieu: { h: HieuUng | undefined; k: number } = { h: undefined, k: 0 };
  // Những món đang ở ngoài túi. Món của động tác cũ tự về túi; động tác mới dùng lại đúng món đó thì giữ nguyên trên tay.
  let mon: MonVe[] = [];
  const buocMon = (dt: number): void => {
    const D = DONG_TAC[nay.ten], tg = D.lap ? nay.t : Math.min(nay.t, D.dai), ds = monLuc(nay.ten, tg, cd.hanh.tui), di2 = (a: number, b: number, v: number): number => a + clamp(b - a, -v * dt, v * dt);
    for (const q of ds) {
      // Món vừa nhặt: thay hình mẫu bằng đúng món thật, có mặt trên tay ngay lúc chạm.
      if (q.kieu) { const cu = mon.find((m) => m.kieu === q.kieu && !m.cu); if (!nhat || (q.kieu === 'nhat' && don?.muc)) continue; if (!cu) { if (q.k > 0.02) mon.push({ ...q, v: nhat, k: q.kieu === 'nhat' ? q.k : Math.min(q.k, 5 * dt) }); } else { cu.v = nhat; cu.t = q.t; cu.k = q.kieu === 'nhat' ? q.k : di2(cu.k, q.k, 5); } continue; }
      const cu = mon.find((m) => m.v === q.v && !m.kieu), ra = D.mon!.find((m) => m.v === q.v)!.ra; if (!cu) { if (q.k > 0) mon.push({ ...q, k: Math.min(q.k, 5 * dt) }); continue; }
      cu.k = di2(cu.k, tg < ra + 0.45 ? Math.max(cu.k, q.k) : q.k, 5); if (q.bung !== undefined) cu.bung = di2(cu.bung ?? 0, q.bung, 9); cu.t = q.t; cu.cu = false;
    }
    for (const m of mon) if (!ds.some((q) => (m.kieu || q.kieu ? q.kieu === m.kieu : q.v === m.v))) { m.cu = true; m.t += dt; if ((m.bung ?? 0) > 0.2) m.bung = Math.max(0, m.bung! - dt * 8); else m.k -= dt / 0.3; }
    mon = mon.filter((m) => m.k > 0 || !m.cu);
  };
  let hieuT = 0;
  const canh = (q: Dang): Canh => { const a = di || nhay ? huongDi * RAD : body.x * RAD; return { phai: q.phai, goc: ((body.x % 360) + 360) % 360, pha, vong, dx: Math.cos(a), dy: -Math.sin(a), tui: cd.hanh.tui, thuoc: doChu ? clamp(dai(doChu.doan) / 400) : 0, tro: q.ten === 'dapTro' && p.co ? { x: (p.x - x) / scale, y: (p.y - y) / scale } : undefined, lan: q.ten === 'lan' && q !== mot ? lanGoc : null, treo: inside || q === mot ? null : { than: lac.g, tay: treTay.x, chan: treChan.x, duoi: treDuoi.x } }; };
  /** Cỡ nhỏ thì nét viền của tranh mảnh quá: nở viền ngoài thêm cho đủ độ dày nhìn rõ. */
  const vienThem = (): void => {
    const px = cv.width / (PAD.x * 2 * scale), d = (1 - NET * scale) * px; if (d < 0.15) return;
    s2.setTransform(1, 0, 0, 1, 0, 0); s2.globalCompositeOperation = 'copy'; s2.drawImage(cv, 0, 0); s2.globalCompositeOperation = 'source-in'; s2.fillStyle = TRANH.mau.vien; s2.fillRect(0, 0, sc.width, sc.height); s2.globalCompositeOperation = 'source-over';
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 8; i++) c.drawImage(sc, Math.cos((i * TAU) / 8) * d, Math.sin((i * TAU) / 8) * d); c.globalCompositeOperation = 'source-over';
  };
  const paint = (tho: number, dt = 0): void => {
    const t0 = win.performance.now();
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    const k = cv.width / (PAD.x * 2);
    c.setTransform(k, 0, 0, k, cv.width / 2, cv.height - PAD.down * k);
    fig.drawKhung(c, body.x / 45, head.x / 45, S, tho, { bones, scratch: s2, mon, tui: cd.hanh.tui, hieu: hieu.h, hieuK: hieu.k, t: hieuT, pha: t * 6 });
    vienThem(); veThuoc(dt);
    frames++; cost += (win.performance.now() - t0 - cost) * (frames < 20 ? 1 / frames : 0.05);
  };
  /** Hướng và độ lệch của ánh nhìn, tính từ giữa đầu tới con trỏ. */
  const nhin = (D: (typeof DONG_TAC)[TenDongTac], q: Dang): { x: number; y: number } => {
    const dat = D.dat, nen = q.phai ? 315 : 225;
    if (noi && !nhay && !dat && q.ten !== 'lan' && q.ten !== 'nhac' && q.ten !== 'roi') { want = wantHead = 270; return { x: 0, y: 0 }; }
    if (dat && !nhay) want = wantHead = nen;
    // Lộn nhào thì quay mặt về người xem; bị xách thì ngơ ngác nhìn thẳng rồi quay đi dỗi.
    if (q.ten === 'lan' || q.ten === 'nhac' || q.ten === 'roi' || q.ten === 'tha') { want = wantHead = q.ten === 'lan' || (q.ten === 'nhac' && q.t < 0.8) ? 270 : nen; return { x: 0, y: 0 }; }
    if (D.dat && !dangNghiTen(q.ten)) return { x: 0, y: 0 };
    if (nhay) { wantHead = want; return { x: 0, y: 0 }; }
    // Tự đi chơi hay ngồi ở màn đọc: chuột lại gần mới liếc theo, còn lại nhìn vu vơ hoặc ngó xuống dưới chân.
    if ((choi() || che === 'yen') && cach() > (che === 'yen' ? 1.6 : 3.2)) { if (!dat) wantHead = want; return viec.ngo && choi() ? { x: ngoX * 0.7, y: 0.95 } : { x: Math.sin(t * 0.5 + ngoX * 3) * 0.35, y: 0 }; }
    if (TUY.mang) { want = wantHead = bamTay.ben < 0 ? 0 : 180; return { x: bamTay.ben < 0 ? 0.8 : -0.8, y: -0.3 }; }
    if (!p.co || !follow || cd.dung) { if (!dat) wantHead = want; return { x: 0, y: 0 }; }
    const [hx, hy] = dauO(), dx = p.x - hx, dy = p.y - hy, d = Math.hypot(dx, dy), a = d < H * 0.42 ? 270 : (Math.atan2(-dy, dx) / RAD + 360) % 360, k = clamp(d / (H * 1.1));
    if (dat) { if (q.ten === 'ngoi' || q.ten === 'nam') { const l = wrap180(a - nen); if (Math.abs(l) < 100) wantHead = nen + (Math.abs(l) > 30 ? Math.sign(l) * 45 : 0); } }
    else if (di) wantHead = want;
    else { if (Math.abs(wrap180(a - want)) > 22.5 + 7) want = (Math.round(a / 45) * 45) % 360; wantHead = want; }
    return { x: (dx / (d || 1)) * k, y: (dy / (d || 1)) * k };
  };
  const dangNghiTen = (n: TenDongTac): boolean => n === 'ngoi' || n === 'nam' || n === 'ngu';
  const near = (s: Spring, to: number): number => s.x + wrap180(to - s.x);

  /** Chế độ giảm chuyển động: không chạy, không lắc; chỉ đổi tư thế tĩnh khi có việc. */
  const still = (): void => {
    if (dead || !hien()) return;
    const q = mot ?? nay, D = DONG_TAC[q.ten], g = nhin(D, q);
    body.x = want; head.x = wantHead; dungHuong(body.x / 45, V);
    const tg = D.tinh ?? (D.lap ? D.dai * 0.3 : D.dai * 0.45); hieuT = tg; D.lam(V, tg, { ...canh(q), pha: 0 }); V[K.cao] = V[K.quay] = V[K.lon] = 0; if (q.ten === 'lan') V[K.om] = 0;
    V[K.nx] = V[K.nx]! + g.x * 5; V[K.ny] = V[K.ny]! + g.y * 4; if (matCuoi) { V[K.mo] = 0.7; V[K.mi] = V[K.vui] = 1; } S.set(chot(V));
    mon = monLuc(q.ten, tg, cd.hanh.tui).filter((m) => m.k > 0.02); hieu = { h: D.hieu, k: D.hieu && (!D.khi || (tg >= D.khi[0] && tg < D.khi[1])) ? 1 : 0 }; giuTrong(); nay = q; buocNhich(0); datCho(); paint(0);
  };
  let hen = 0;
  /** Trong chế độ giảm chuyển động, động tác một lượt giữ hình một lúc rồi về đứng. */
  const veDung = (): void => { win.clearTimeout(hen); if (mot) hen = win.setTimeout(() => { mot = null; still(); }, 1600); };

  const tick = (now: number): void => {
    raf = 0;
    if (dead || !hien() || doc.hidden || !seen || reduced) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    // Lúc nằm nghỉ chỉ cần nửa số khung hình.
    if (last && (dangNghi() || (choi() && viec.ten === nay.ten && !di && !nhay && cach() > 3.2)) && dt < 0.024 && tronT >= 1) { raf = win.requestAnimationFrame(tick); return; }
    last = now; t += dt;
    if (!inside) {
      yen = p.nhan || noi || t < goToi || di ? 0 : yen + dt * TUY.nghi;
      if (lanOn) {
        // Góc lộn đuổi theo quãng cuộn thật; ngừng cuộn thì trôi nốt cho tròn vòng rồi mới ngồi dậy.
        const het = t >= lanToi; if (het && lanDich % 360) lanDich = (lanChieu > 0 ? Math.ceil((lanDich - 40) / 360) : Math.floor((lanDich + 40) / 360)) * 360;
        const n = Math.ceil(dt / 0.006), h = dt / n, k = het ? 60 : 150, c0 = het ? 15.5 : 24; for (let i = 0; i < n; i++) { lanV += ((lanDich - lanGoc) * k - lanV * c0) * h; lanGoc += lanV * h; }
        if (het && Math.abs(lanDich - lanGoc) < 4 && Math.abs(lanV) < 60) { lanGoc = lanDich = 0; lanOn = false; lanV = 0; }
      }
      buocDap(); buocDon(dt);
      if (!doChu || doChu.local) buocTuDi(dt);
      buocDi(dt); buocThuoc(dt);
      if (nam || (roi && !roi.du) || (!roi && Math.abs(lac.g) > 0.2)) buocLac(dt);
      // Gáy nằm đúng ở con trỏ; lúc mới túm thì trượt nhanh về đó.
      if (nam) { const k = Math.exp(-dt * 16); nam.dx *= k; nam.dy *= k; x = p.x + nam.dx; y = p.y - GAY * scale + nam.dy; }
      if (roi?.du) {
        // Rơi tự do một nhịp trong lúc rút dù, dù bung thì hãm lại rồi hạ chậm đều, người đung đưa như con lắc dưới tán.
        // Hãm theo đồng hồ của động tác, để dù bung trên hình đúng lúc thì người mới chậm lại.
        roi.t += dt; const bung = (nay.ten === 'roiDu' ? nay.t : 0) - 0.42, mo2 = clamp(bung / 0.35), dua = mo2 * clamp((roi.dich - y) / (H * 0.8)), w = 2.5, g = 8.5 * Math.sin((roi.t - 0.42) * w) * dua * roi.ben;
        // Chưa bung thì không rơi quá nhanh, để thả sát ngưỡng dù vẫn kịp mở trước khi chạm đất.
        roi.vy = bung < 0 ? Math.min(roi.vy + 1100 * dt, Math.max(1.4 * H, (roi.dich - roi.y0) * 0.45)) : roi.vy + (Math.max(2.3 * H, (roi.dich - y) * 0.45) - roi.vy) * (1 - Math.exp(-dt * 6));
        roi.x += roi.vx * dt; roi.vx *= Math.exp(-dt * 2.2); y += roi.vy * dt; x = roi.x - Math.sin((roi.t - 0.42) * w - 0.5) * H * 0.16 * dua * roi.ben; x = clamp(x, H * 0.4, win.innerWidth - H * 0.4);
        lac.v = 0; lac.g += (g - lac.g) * (1 - Math.exp(-dt * 12)); treTay.step(lac.g, dt); treChan.step(lac.g * 1.4, dt); treDuoi.step(lac.g * 1.5, dt);
        if (y >= roi.dich) { y = roi.dich; roi = null; dichX = x; dichY = y; nghiDat = { x: p.x, y: p.y }; lam('tiepDu'); }
      } else if (roi) { roi.vy += 2900 * dt; x += roi.vx * dt; roi.vx *= Math.exp(-dt * 1.2); y += roi.vy * dt; if (y >= roi.dich) { y = roi.dich; roi = null; dichX = x; dichY = y; lam('tha'); } }
      if (choLun && !p.nhan) { if (t - choLun.t < 0.35) choLun.chay(); choLun = null; }
      vuot = Math.max(0, vuot - dt * H * 0.9);
      if (!nam && !roi && !da && !nhay && !dau2) giuTrong();
    }
    if (mot) mot.t += dt;
    const q = nghi(), D = DONG_TAC[q.ten];
    if (q !== nay) { tronD = D.vao ?? 0.2; if (nay.ten === 'ngu' || nay.ten === 'nam') tronD = Math.max(tronD, 0.3); if (nay.ten === 'lan' && q.ten !== 'lan') tronD = 0.42; if (TUI_KY.includes(nay.ten) && TUI_KY.includes(q.ten)) tronD = Math.max(tronD, 0.34); }
    const moi = q !== nay; nay = q; if (q !== mot) q.t += dt;
    const g = nhin(D, q), w0 = head.v;
    head.step(near(head, wantHead), dt);
    if (Math.abs(head.v) < 2 && Math.abs(near(head, wantHead) - head.x) < 0.3) { head.x = near(head, wantHead); head.v = 0; }
    // Thân chờ một nhịp rồi mới quay theo đầu; đang chạy thì quay ngay.
    const gap = Math.abs(wrap180(want - body.x)); wait = gap > 1 ? wait + dt : 0;
    if (di || D.dat || wait > 0.13 || Math.abs(body.v) > 1 || Math.abs(head.x - body.x) > 70) body.step(near(body, want), dt);
    if (Math.abs(body.v) < 2 && Math.abs(near(body, want) - body.x) < 0.3) { body.x = near(body, want); body.v = 0; }
    if (Math.abs(head.x) > 720 && Math.abs(head.v) < 1) { const m = Math.round(head.x / 360) * 360; head.x -= m; body.x -= m; }
    if (Math.abs(head.x - body.x) > 180) head.x += Math.round((body.x - head.x) / 360) * 360;

    dungHuong(body.x / 45, V); D.lam(V, D.lap ? q.t : Math.min(q.t, D.dai), canh(q));
    // Đẩy món đồ bạn đang kéo: hai tay vươn tới trước, người chồm theo, đè lên bất cứ dáng nào.
    mangK += ((TUY.mang ? 1 : 0) - mangK) * (1 - Math.exp(-dt * 13)); if (mangK > 0.01) { const m = canh(q); gio(V, 'R', m, mangK); gio(V, 'L', m, mangK); V[K.g0] = V[K.g0]! + Math.cos(body.x * RAD) * mangK * (4 + Math.min(9, toc * 0.012)); V[K.vui] = Math.max(V[K.vui]!, mangK * 0.6); }
    // Nối động tác: giữ nguyên hình và cả đà đang có, rồi để phần lệch tan dần. Không nhảy hình, và có quá đà nhẹ tự nhiên.
    if (moi && frames) {
      for (let i = 0; i < DAI; i++) {
        lech[i] = VONG.has(i) ? wrap180(S0[i]! - V[i]!) : S0[i]! - V[i]!;
        // Cẳng tay nối theo độ gập khuỷu, để tay đi đường ngắn chứ không quật vòng.
        for (const o of [K.tayR, K.tayL]) if (i === o + T.a2) lech[i] = lech[o + T.a1]! + wrap180(S0[i]! - S0[o + T.a1]!) - wrap180(V[i]! - V[o + T.a1]!);
        const v0 = KHONG_DA.has(i) ? 0 : clamp(VONG.has(i) ? wrap180(S0[i]! - S1[i]!) : S0[i]! - S1[i]!, -14, 14) / dtCu, l = Math.abs(lech[i]!) * 1.2 + 4; lechV[i] = clamp(v0 * tronD, -l, l);
      }
      tronT = 0;
    }
    if (tronT < 1) { tronT = Math.min(1, tronT + dt / tronD); const q2 = tronT, q3 = q2 ** 3, e = 1 - q3 * (10 - 15 * q2 + 6 * q2 * q2), e2 = q2 - q3 * (6 - 8 * q2 + 3 * q2 * q2); for (let i = 0; i < DAI; i++) V[i] = V[i]! + lech[i]! * e + lechV[i]! * e2; }
    chot(V); S1.set(S0); S0.set(V); S.set(V); dtCu = Math.max(dt, 0.004);

    // Lớp sống động phủ lên mọi động tác: thở, chớp mắt, ngó, tai và đuôi trễ nhịp.
    const nghiN = dangNghi() || nay.ten === 'nga' ? 0.35 : 1, acc = clamp((head.v - w0) / Math.max(dt, 0.004), -3000, 3000), len = (S[K.cao]! - caoCu) / Math.max(dt, 0.004); caoCu = S[K.cao]!;
    twitchAt -= dt; if (twitchAt < 0) { twitchAt = 3 + Math.random() * 5; if (Math.random() < 0.5) earA.v += 95; else earB.v -= 95; }
    blinkAt -= dt; if (blinkAt < 0 && blink < 0) blink = 0;
    let mi = 0;
    if (blink >= 0) { blink += dt; const b = blink / 0.24; mi = b < 0.36 ? Math.sin((b / 0.36) * Math.PI / 2) : b < 0.5 ? 1 : Math.cos(clamp((b - 0.5) / 0.5) * Math.PI / 2); if (b >= 1) { blink = -1; mi = 0; blinkAt = Math.random() < 0.18 ? 0.09 : 2.2 + Math.random() * 3.6; } }
    const add = (i: number, d: number): void => { S[i] = S[i]! + d; };
    lookX.step(g.x, dt); lookY.step(g.y, dt); const ngo = nay.ten === 'ngu' || nay.ten === 'nga' ? 0 : 1;
    add(K.nx, clamp(lookX.x, -1.2, 1.2) * 9 * ngo); add(K.ny, clamp(lookY.x, -1.2, 1.2) * 7 * ngo); add(K.ox, clamp(lookX.x, -1.2, 1.2) * 3.2 * ngo * nghiN); add(K.oy, (lookY.x * 2.4 * ngo + Math.sin((t / 3.3 - 0.09) * TAU) * 0.8) * nghiN);
    add(K.or, (tilt.step(g.x * 2.6 + clamp(body.v * 0.012, -4, 4), dt) * ngo + Math.sin((t / 5.3) * TAU) * 0.7) * nghiN);
    // Đang bay lên thì tai và đuôi bị kéo xuống, rơi thì hất lên.
    const keo = clamp(len, -1400, 1400) * 0.011;
    // Động tác làm đầu, hông xê dịch thì tai và đuôi đi sau một nhịp rồi mới tới.
    const h = dtCu, qd = clamp((V[K.or]! + V[K.g0]! + V[K.g1]! - quan.d) / h, -160, 160) * 0.05, qx = clamp((V[K.hx]! + V[K.ox]! - quan.x) / h, -260, 260) * 0.028, qy = clamp((V[K.hy]! + V[K.oy]! - quan.y) / h, -260, 260) * 0.03;
    quan.d = V[K.or]! + V[K.g0]! + V[K.g1]!; quan.x = V[K.hx]! + V[K.ox]!; quan.y = V[K.hy]! + V[K.oy]!; if (nay.ten === 'lan') quan.k = 0; else quan.k = Math.min(1, quan.k + dt * 4);
    const tre = clamp(qd + qx, -9, 9) * quan.k, xuoi = clamp(qy, -8, 8) * quan.k;
    add(K.taiT, earA.step(Math.sin((t / 3.3 - 0.16) * TAU) * 1.7 - g.y * 2 - keo - tre + xuoi, dt, -acc * 0.16)); add(K.taiP, earB.step(-Math.sin((t / 3.3 - 0.2) * TAU) * 1.7 + g.y * 2 + keo - tre - xuoi, dt, -acc * 0.16));
    const phia = Math.cos(body.x * RAD) >= -0.1 ? 1 : -1;
    add(K.du, tail.step((Math.sin((t / 4.4) * TAU) * 6.5 + Math.sin((t / 2.7) * TAU) * 1.6) * nghiN - keo * 0.8 * phia - tre * 0.9 + xuoi * 0.7 * phia, dt, clamp(body.v, -400, 400) * -1.1));
    // Chạy tới nơi thì nhún xuống một nhịp rồi mới đứng thẳng.
    const dq = t - dapLuc; if (dq < 0.6 && !di) { const e = Math.sin(dq * 15) * Math.exp(-dq * 7); add(K.hy, 20 * e); add(K.oy, 4 * e); S[K.sy] = S[K.sy]! * (1 - 0.025 * e); S[K.sx] = S[K.sx]! * (1 + 0.02 * e); }
    S[K.mi] = Math.max(S[K.mi]!, S[K.xo]! > 0.1 ? 0 : mi);
    // Đồ vật và hiệu ứng hiện dần, tắt dần cùng động tác.
    const con = nay.het - nay.t;
    hieuT = nay.t; buocMon(dt);
    if (D.hieu && (D.khi ? nay.t >= D.khi[0] && nay.t < D.khi[1] : con > 0.3 && nay.t > 0.16)) { if (hieu.h !== D.hieu) hieu = { h: D.hieu, k: 0 }; hieu.k = Math.min(1, hieu.k + dt * (D.khi ? 14 : 5)); } else hieu.k = Math.max(0, hieu.k - dt * 5);
    buocNhich(dt); chot(S); datCho(); paint(Math.sin((t / 3.3) * TAU) * (chay && di ? 0.2 : 1), dt);
    raf = win.requestAnimationFrame(tick);
  };
  const S0 = new Float64Array(DAI), quan = { d: 0, x: 0, y: 0, k: 0 }; let caoCu = 0;
  const wake = (): void => {
    if (dead) return;
    if (hien() && !doc.hidden && seen) { if (reduced) { still(); veDung(); } else if (!raf) { last = 0; raf = win.requestAnimationFrame(tick); } }
    else if (raf) { win.cancelAnimationFrame(raf); raf = 0; }
  };

  // Nghe sự kiện gõ, chọn và chép; chỉ đọc vùng chọn tại lúc nhả để đếm từ.
  const ac = new AbortController(), sig = { signal: ac.signal, passive: true, capture: true } as const;
  const tinhDay = (cham = false): void => {
    if (inside) return;
    // Tự đi chơi hay ngồi ở màn đọc: chỉ bị đánh thức khi chuột chạm tới người.
    if ((choi() || che === 'yen') && !cham) return;
    if (choi() && dangNghi()) nghiMot('dung', 5);
    if (nay.ten === 'ngu' && !mot) { yen = 0; lam('tinh'); }
    yen = 0; if (mot && ['gai', 'ngap', 'lucTui', 'khuya'].includes(mot.ten)) mot = null;
  };
  const move = (e: PointerEvent): void => {
    const cu = { ...p }; p.x = e.clientX; p.y = e.clientY; p.co = true; p.cam = e.pointerType === 'touch';
    const now = win.performance.now() / 1000, dx = p.x - cu.x, dy = p.y - cu.y, l = Math.hypot(dx, dy); p.luc = now; if (l > 0.5) reLuc = t;
    // Tay đang bận kéo hay giữ nút: chỉ ghi vị trí, không coi là lắc, vuốt hay nhấc.
    if (TUY.khoa) { yen = 0; daoLan = []; vuot = 0; nutRe = null; return; }
    if (!cu.co) { if (reduced) still(); return; }
    if (l > 1.5) { tinhDay(cach() < 0.6); daGai = false; }
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>(NUT) : null, dung = el && !p.cam && !(el as HTMLButtonElement).disabled ? el : null;
    if (dung !== nutRe) { nutRe = dung; nutTu = t; }
    if (keoChu && doChu && p.nhan) { capNhatThuoc(); return; }
    if (inside || reduced) { if (reduced && follow && on) still(); return; }
    // Lắc nhanh: đổi chiều ngang nhiều lần trong chưa đầy một giây.
    if (Math.abs(dx) > 2) { if (Math.sign(dx) !== Math.sign(daoX) && Math.abs(daoX) > 0) { if (xa > 45) daoLan.push(now); xa = 0; } daoX = dx; xa += Math.abs(dx); }
    daoLan = daoLan.filter((q) => now - q < 1); if (daoLan.length >= 5 && bat('lac') && !nam && mot?.ten !== 'nga' && mot?.ten !== 'tinh') { daoLan = []; di = false; toc = 0; da = null; lam('nga'); }
    if (p.nhan && !nam && bat('vuot') && nhanLuc > 0 && now - nhanLuc > 0.09 && Math.hypot(p.x - nhanX, p.y - nhanY) > 5 && !p.cam) { nam = { dx: x - p.x, dy: y - (p.y - GAY * scale) }; roi = null; da = null; Object.assign(lac, { g: 0, v: 0, px: p.x, pv: 0 }); treTay.x = treChan.x = treDuoi.x = 0; di = false; toc = vx = vy = 0; mot = null; doc.getSelection()?.removeAllRanges(); }
    // Đang cầm đồ thì phải vuốt lâu hơn, để rê chuột vào bấm không làm nó cất đồ mất.
    if (!nam && !di && !p.nhan && bat('vuot') && tren()) { vuot += l; if (vuot > H * (mon.some((m) => !m.cu && m.k > 0.3) ? 2.8 : 0.9) && mot?.ten !== 'nga') { vuotToi = t + 1.1; if (mot && !['tinh', 'nga'].includes(mot.ten)) mot = null; } }
  };
  win.addEventListener('pointermove', move, sig);
  win.addEventListener('pointerdown', (e) => {
    nhanX = e.clientX; nhanY = e.clientY; rutThuoc(); oNhap = e.target instanceof Element && !!e.target.closest('input,textarea,[contenteditable]:not([contenteditable=false])');
    keoChu = e.button === 0 && e.detail < 2 && e.pointerType !== 'touch';
    move(e); p.nhan = true; const el = e.target instanceof Element ? e.target : null; nhanLuc = !inside && tren() && !el?.closest(BAM_DUOC) ? win.performance.now() / 1000 : -9;
    // Bấm trúng món dưới đất thì nó nảy lên, trừ khi bên dưới là thứ bấm được. Không chặn cú bấm của trang.
    if (lopRoi?.con && e.button === 0 && el && !el.closest(BAM_THAT)) { const m = lopRoi.trung(p.x, p.y); if (m) { nhanLuc = -9; if (don?.muc === m && mot?.ten !== 'nhatDo') don.muc = null; lopRoi.nay(m, p.x); return; } }
    if (inside || reduced || noi || nhanLuc > 0 || lanOn || mot?.ten === 'nga' || mot?.ten === 'tinh') return;
    const nut = el?.closest<HTMLElement>(NUT); if (nut && !(nut as HTMLButtonElement).disabled && bat('nut') && (!choi() || gan(nut)) && dapNut(nut)) return;
    // Đang mải nhặt đồ thì không ngẩng lên chỉ trỏ theo cú bấm vào chỗ trống.
    if (don || lopRoi?.con) return;
    if (doChu?.rut || !bat('bam') || (choi() && cach() > 3)) return;
    if (mot && mot.ten.startsWith('tay') && mot.t < 0.45) return;
    // Vung cánh tay ở phía con trỏ.
    const phai = p.x >= dauO()[0], g = ((want % 360) + 360) % 360, lung = g > 20 && g < 160, ngang = g < 20 || g > 340 ? 'tayPhai' : Math.abs(g - 180) < 20 ? 'tayTrai' : null;
    lam(ngang ?? (phai !== lung ? 'tayTrai' : 'tayPhai'));
  }, sig);
  const nha = (): void => { if (doChu?.nha === Infinity) ketDo(); keoChu = false; p.nhan = false; nhanLuc = -9; if (nam) { nam = null; di = false; mot = null; const du = cd.hanh.tui && !cd.dung && dayDuoi() - y > caoDu(H, win.innerHeight), vx0 = clamp(lac.pv, -900, 900) * 0.45;
    roi = { vx: vx0, vy: 0, dich: du || choi() || che === 'yen' ? dayDuoi() : Math.max(Math.min(H + 4, dayDuoi()), Math.min(y + H * 0.5, dayDuoi())), du, t: 0, x, y0: y, ben: vx0 < 0 ? -1 : 1 }; } if (p.cam) p.luc = -9; };
  win.addEventListener('pointerup', (e) => { const bam = e.button === 0 && nhanLuc > 0 && !nam && win.performance.now() / 1000 - nhanLuc < 0.4 && Math.hypot(e.clientX - nhanX, e.clientY - nhanY) < 6; nha(); if (bam) biBam(); }, sig);
  win.addEventListener('popstate', boDo, sig); win.addEventListener('pointercancel', () => { xoaThuoc(); nha(); }, sig);
  // Chỉ khi cả cửa sổ mất tiêu điểm: nút hay ô nhập mất tiêu điểm vì cú bấm vào Taroo cũng báo blur tới đây.
  win.addEventListener('blur', (e) => { if (e.target !== win) return; xoaThuoc(); nha(); }, sig);
  doc.addEventListener('scroll', () => { xoaThuoc(); if (lopRoi?.co || don) boDo(); }, sig);
  doc.addEventListener('dblclick', () => { keoChu = false; xoaThuoc(); capNhatThuoc(); }, sig);
  doc.addEventListener('pointerout', (e) => { if (!e.relatedTarget && !p.cam) { p.co = false; nha(); } }, sig);
  // Đang nhấc Taroo thì không để trang bôi đen chữ.
  doc.addEventListener('selectstart', (e) => { if (nam || nhanLuc > 0) e.preventDefault(); }, { signal: ac.signal, capture: true });
  if (!inside) {
    let cuonY = win.scrollY, cuonGom = 0, cuonLuc = -9;
    win.addEventListener('scroll', () => {
      const d = win.scrollY - cuonY; cuonY = win.scrollY; if (reduced || noi || !bat('cuon') || !d || nam || roi || da || nhay || dau2?.el || mot?.ten === 'nga') return;
      cuonGom = t - cuonLuc < 0.25 ? cuonGom + d : d; cuonLuc = t; if (!lanOn && Math.abs(cuonGom) < 6) return;
      tinhDay(); if (mot) mot = null; if (!lanOn) { lanGoc = lanDich = lanV = 0; lanOn = true; }
      // Cuộn hết khoảng ba thân Taroo thì lộn một vòng. Cuộn quá nhanh thì không cộng dồn, để hình không bị loá.
      lanToi = t + 0.16; lanChieu = Math.sign(d); lanDich = clamp(lanDich + (d * 360) / (3.2 * H), lanGoc - 400, lanGoc + 400); di = false; toc = vx = vy = 0;
    }, { signal: ac.signal, passive: true });
    doc.addEventListener('keydown', (e) => { if (!e.shiftKey && !e.ctrlKey && !e.metaKey) rutThuoc(); if (e.isComposing || (e.key.length === 1 && !e.ctrlKey && !e.metaKey) || e.key === 'Backspace') { if (!bat('go') || !(e.target instanceof Element) || !e.target.closest('input,textarea,[contenteditable]')) return; tinhDay(); goTim = e.target.matches(O_TIM); goToi = t + (goTim ? 2.2 : 1.3); } }, sig);
    doc.addEventListener('selectionchange', capNhatThuoc, sig);
    doc.addEventListener('select', (e) => { if (e.target instanceof Element && e.target.matches('input,textarea') && duocDo()) { xoaThuoc(); lam('doc', 1.2); } }, sig);
    for (const k of ['copy', 'cut'] as const) doc.addEventListener(k, () => { if (bat('chep')) { phanUng('chep', 1.8); } }, sig);
    let loi = 0; doc.addEventListener('invalid', () => { if (!bat('bieuMau') || t - loi < 1) return; loi = t; phanUng('buon'); }, sig);
    // Chọn hay thả tệp vào trang: mở túi nhận tệp. Bấm link tải: lấy hộp hàng. Chỉ nhìn có tệp hay không, không đọc tên hay nội dung.
    const tep = (n: number | undefined): void => { if (n && bat('tui') && che === 'thuong') phanUng('taiLen'); };
    doc.addEventListener('change', (e) => { if (e.target instanceof HTMLInputElement && e.target.type === 'file') tep(e.target.files?.length); }, sig);
    doc.addEventListener('drop', (e) => tep(e.dataTransfer?.files.length), sig);
    doc.addEventListener('click', (e) => { if (e.target instanceof Element && e.target.closest('a[download]') && bat('tui') && che === 'thuong') phanUng('taiXuong'); }, sig);
    win.addEventListener('hashchange', () => { boDo(); trang(); }, sig);
  }
  win.addEventListener('resize', () => { xoaThuoc(); boDo(); fit(); if (nep && cho2) { const g = gocTot(); x = g.x; y = g.y; dau2 = gocDau(g); } giuTrong(); datCho(); wake(); }, sig);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { xoaThuoc(); boDo(); } wake(); }, sig);
  media.addEventListener('change', () => { xoaThuoc(); boDo(); matCuoi = false; nam = null; if (roi) { y = roi.dich; roi = null; } reduced = media.matches; mot = null; mon = []; nay = { ten: 'dung', t: 0, phai: nay.phai, het: Infinity }; wake(); }, sig);
  const io = new win.IntersectionObserver((e) => { seen = e[e.length - 1]!.isIntersecting || !inside; wake(); });
  io.observe(cv);
  // Tính sẵn các phép uốn lúc trang rảnh.
  const g = fig.warm();
  const warm = (): void => { const t0 = win.performance.now(); while (win.performance.now() - t0 < 6) if (g.next().done || dead) return; win.setTimeout(warm, 12); };
  win.setTimeout(warm, 60);

  const apDung = (moi: Partial<CaiDat>): void => {
    xoaThuoc(); boDo(); const coCu = cd.co, cheCu = cd.cheDo; cd = { ...cd, ...moi, hanh: { ...cd.hanh, ...moi.hanh } };
    if (cd.co !== coCu) { fit(); giuTrong(); datCho(); }
    if (cd.cheDo !== cheCu && !inside) { di = false; toc = vx = vy = 0; daoToi = null; nhay = null; dau2 = null; mot = null; da = null; yen = 0; datNep(0); nghiMot('dung', 1.5); }
    if (cd.dung) { mot = null; di = false; toc = 0; nam = null; roi = null; da = null; lanToi = vuotToi = goToi = chonToi = -9; lanOn = false; nhay = null; daoToi = null; }
    dau?.dat(hien() && !cd.dung && !choi() ? cd.dau : 'thuong', cd.oChu, cd.tren ? Math.max(zIndex + 1, 2147482001) : zIndex - 1);
    if (!raf) wake();
  };
  fit(); if (cho2) { const g = gocTot(); x = dichX = g.x; y = dichY = g.y; dau2 = gocDau(g); } giuTrong(); datCho(); apDung({}); cv.style.visibility = hien() ? '' : 'hidden'; still(); wake();

  return {
    destroy: () => { dead = true; xoaThuoc(); lopRoi?.huy(); day.remove(); ac.abort(); io.disconnect(); win.clearTimeout(hen); if (raf) win.cancelAnimationFrame(raf); raf = 0; dau?.destroy(); cv.remove(); },
    khoa: (v) => {
      TUY.khoa = v; if (!v) return;
      xoaThuoc(); boDo(); mot = null; da = null; sauDap = null; roi = null; nhay = null; daoToi = null; dau2 = null; xe = null; lanOn = false; lanGoc = lanDich = lanV = 0; vuotToi = goToi = chonToi = -9; nhanLuc = -9; vuot = 0; yen = 0; nutRe = null; daoLan = []; loaiTen = null; bamTay.dau(); wake();
    },
    setEnabled: (v) => { on = v; cv.style.visibility = hien() ? '' : 'hidden'; apDung({}); wake(); },
    setSize: (px) => { apDung({ co: px }); if (!raf) still(); },
    setBones: (v) => { bones = v; if (!raf) still(); },
    setFollow: (v) => { follow = v; },
    face: (d: Dir) => { want = wantHead = DIRS.indexOf(d) * 45; p.co = false; if (!raf) still(); },
    setSettings: apDung,
    say: (l) => {
      if (inside && l) { lam(l.dongTac ?? 'dung', l.giay); return; }
      noi = l; neoX = neoY = NaN; yen = 0;
      if (!l) { if (reduced) { still(); } wake(); return; }
      tinhNgay(); mot = null; daoToi = null; lanOn = false; lanGoc = lanDich = lanV = 0; lanToi = -9; cho = false;
      // Đang nép ở mép thì bước hẳn ra để nói.
      if (nep && cho2) { const b = nep; datNep(0); const g = { x: b > 0 ? win.innerWidth - H * 0.45 : H * 0.45, y }; if (reduced) { x = g.x; dau2 = gocDau(g); } else nhayToi(gocDau(g), g); }
      noiCho = !!nhay; if (l.dongTac && !nhay) lam(l.dongTac, l.giay); else if (reduced) still();
      baoNeo(); wake();
    },
    play: (ten, giay) => { tinhNgay(); lam(ten, giay); },
    react: (k) => { if (k === 'trang') { boDo(); xetRa = true; if (reduced && cho2) { const g = gocTot(); x = g.x; y = g.y; dau2 = gocDau(g); } } if (inside ? false : che !== 'thuong') { cho = false; return; } if (k === 'trang') trang(); else if (k === 'chep') { if (bat('chep')) phanUng('chep', 1.8); } else if (k === 'cho') { cho = true; } else { cho = false; const v = THEO_VIEC[k]; if (v && bat('bieuMau')) { vuotToi = goToi = chonToi = -9; phanUng(v[cd.hanh.tui ? 0 : 1]); } } if (reduced) { still(); veDung(); } },
    setScreen: (m) => {
      if (m === che || inside) return; const cu = che; che = m; xoaThuoc(); boDo(); cho = false; goToi = chonToi = -9; mot = null; sauDap = null; loaiTen = null;
      cv.style.visibility = hien() ? '' : 'hidden';
      if (m === 'yen' && cho2) { yen = 0; const g = gocTot(); if (cu === 'an' || reduced) { x = g.x; y = g.y; dau2 = gocDau(g); nhay = null; datCho(); } else nhayToi(gocDau(g), g); }
      if (m === 'thuong') { nghiMot('dung', 3); dau2 = null; }
      apDung({}); wake();
    },
    dat: (x1, y1) => { boDo(); nhay = null; daoToi = null; dau2 = null; da = null; roi = null; di = false; xe = null; toc = vx = vy = 0; x = x1; y = y1; if (!nam) giuTrong(); dichX = x; dichY = y; datCho(); wake(); },
    anchor: () => { const [hx, hy] = dauO(); return { x: hx, y: hy - H * 0.43 }; },
    get enabled() { return on; },
    get settings() { return { ...cd, hanh: { ...cd.hanh } }; },
    inspect: () => ({ dir: DIRS[((Math.round(want / 45) % 8) + 8) % 8]!, body: body.x, head: head.x, running: raf !== 0, reduced, frames, frameMs: cost, action: (reduced && mot ? mot : nay).ten, x, y, speed: toc }),
  };
  function tinhNgay(): void { xoaThuoc(); boDo(); yen = 0; da = null; sauDap = null; vuotToi = goToi = chonToi = -9; }
};
