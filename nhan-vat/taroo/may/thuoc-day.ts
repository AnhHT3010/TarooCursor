import { clamp, mix } from './toan';

/** Hình học thước dây trong tọa độ màn hình. Không giữ nội dung vùng chọn. */
export interface DiemThuoc { x: number; y: number }
export interface Khoi { left: number; right: number; top: number; bottom: number }
/** Một đoạn thước dưới chân một dòng, theo chiều từ đầu móc về phía hộp: a -> b. */
export interface DoanThuoc { a: number; b: number; y: number }
export const demTu = (s: string): number => s.trim().split(/\s+/u).filter(Boolean).length;

/** Gom các mảnh chữ đang chọn (theo thứ tự đọc) thành từng dòng. Hai cột cạnh nhau không bị nối làm một. */
export const gomDong = (ds: readonly Khoi[]): Khoi[] => {
  const ra: Khoi[] = [];
  for (const r of ds) {
    const h = r.bottom - r.top; if (h < 2 || r.right - r.left < 0.5) continue;
    const q = ra.at(-1), chung = q ? Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) : 0;
    if (q && chung > 0.5 * Math.min(h, q.bottom - q.top) && r.left < q.right + h * 1.5 && r.right > q.left - h * 1.5) { q.left = Math.min(q.left, r.left); q.right = Math.max(q.right, r.right); q.top = Math.min(q.top, r.top); q.bottom = Math.max(q.bottom, r.bottom); }
    else ra.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
  }
  return ra;
};
/** Mỗi dòng một đoạn, dài đúng bằng phần chữ được chọn, nằm sát mép dưới. nguoc: kéo từ dưới lên. */
export const duongThuoc = (dong: readonly Khoi[], nguoc: boolean): DoanThuoc[] => {
  const ds = dong.map((d) => ({ a: d.left, b: d.right, y: d.bottom + 1.5 }));
  return nguoc ? ds.reverse().map(({ a, b, y }) => ({ a: b, b: a, y })) : ds;
};
export const dai = (ds: readonly DoanThuoc[]): number => ds.reduce((s, d) => s + Math.abs(d.b - d.a), 0);
/** Rút bớt từ đầu móc đi một quãng, dọc theo đúng các đoạn: thước chạy về phía hộp chứ không co cả hình. */
export const rut = (ds: readonly DoanThuoc[], bot: number): DoanThuoc[] => {
  const ra: DoanThuoc[] = [];
  for (const d of ds) { const l = Math.abs(d.b - d.a); if (bot >= l) { bot -= l; continue; } ra.push({ ...d, a: d.a + Math.sign(d.b - d.a) * bot }); bot = 0; }
  return ra;
};

export interface UngVien { x: number; y: number; che: number; them?: number }
/** Chọn chỗ đứng: ít che chữ là chính, rồi mới tới gần điểm cuối. Chỗ đang đứng được ưu ái để không nhảy qua nhảy lại. */
export const chonCho = (ds: readonly UngVien[], toi: DiemThuoc, H: number, cu: number): number => {
  let tot = 0, it = Infinity;
  ds.forEach((d, i) => { const g = (d.che >= 10 ? 7 : d.che) + Math.hypot(d.x - toi.x, d.y - toi.y) / H * 0.5 + (d.them ?? 0) - (i === cu ? 0.9 : 0); if (g < it) { it = g; tot = i; } });
  return tot;
};

/** Dây nối gắn vào đầu nào của đoạn cuối gần hộp hơn, để không chạy đè lại dưới phần đã đo. */
export const quayVeHop = (ds: readonly DoanThuoc[], hop: DiemThuoc | undefined): readonly DoanThuoc[] => {
  const q = ds.at(-1); return q && hop && Math.abs(hop.x - q.a) < Math.abs(hop.x - q.b) ? [...ds.slice(0, -1), { a: q.b, b: q.a, y: q.y }] : ds;
};
/** thu: 0..1, phần dây nối đã chạy vào hộp sau khi hết thước. bot: quãng đã rút, px. hop: miệng hộp trên tay Taroo; chưa rút hộp ra thì chưa có dây nối. */
export const veDayThuoc = (c: CanvasRenderingContext2D, goc: readonly DoanThuoc[], bot: number, thu: number, hop: DiemThuoc | undefined, mau: string): void => {
  const ds = quayVeHop(goc, hop), p = rut(ds, bot), cuoi = ds.at(-1); if (!cuoi) return;
  c.lineJoin = c.lineCap = 'round';
  if (hop) {
    // Dây nối trơn, mảnh, không có vạch: phần này không tính vào số đo.
    const s = Math.sign(hop.x - cuoi.b) || 1, xa = Math.abs(hop.x - cuoi.b), cao = hop.y - cuoi.y, doc = Math.abs(cao) > xa * 0.8, tay = clamp(xa * 0.5, 6, 60);
    // Hộp ở ngang dòng thì dây chạy ngang dưới chữ; hộp ở dưới hay trên đoạn thì dây thả dọc rồi mới vòng vào hộp, không qua mặt Taroo.
    const day = (): void => { c.beginPath(); c.moveTo(cuoi.b, cuoi.y); if (doc) c.bezierCurveTo(cuoi.b, cuoi.y + cao * 0.7, cuoi.b, hop.y, hop.x, hop.y); else c.bezierCurveTo(cuoi.b + s * tay, cuoi.y, hop.x - s * tay, hop.y, hop.x, hop.y); };
    if (thu < 1) { if (thu > 0) { const L = Math.hypot(xa, cao) * 1.15; c.setLineDash([L * (1 - thu), L * 2]); c.lineDashOffset = -L * thu; } day(); c.strokeStyle = mau; c.lineWidth = 3; c.stroke(); day(); c.strokeStyle = '#f6c04d'; c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); }
  }
  if (!p.length) return;
  const net = (): void => { c.beginPath(); for (const d of p) { const s = Math.sign(d.b - d.a) || 1, le = Math.min(2.2, Math.abs(d.b - d.a) / 2); c.moveTo(d.a + s * le, d.y); c.lineTo(d.b - s * le, d.y); } };
  net(); c.strokeStyle = mau; c.lineWidth = 4.8; c.stroke();
  net(); c.strokeStyle = '#f6c04d'; c.lineWidth = 3; c.stroke();
  // Vạch chia chạy liền mạch qua các dòng, tính từ đầu móc.
  c.strokeStyle = mau; c.lineWidth = 0.7; c.lineCap = 'butt'; c.beginPath();
  let qua = 0;
  for (const d of p) { const l = Math.abs(d.b - d.a); for (let i = Math.floor(qua / 8) + 1; i * 8 < qua + l; i++) { const u = i * 8 - qua; if (u < 2.5 || l - u < 2.5) continue; const x = mix(d.a, d.b, u / l); c.moveTo(x, d.y - 1.5); c.lineTo(x, d.y + (i % 5 ? 0 : 1.5)); } qua += l; }
  c.stroke();
  // Móc nhỏ ở điểm bắt đầu, nằm gọn trong bề ngang vùng chọn.
  const m = p[0]!, s = Math.sign(m.b - m.a) || 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(m.a + s, m.y - 4); c.lineTo(m.a + s, m.y + 2.4); c.strokeStyle = mau; c.lineWidth = 2; c.stroke();
};
