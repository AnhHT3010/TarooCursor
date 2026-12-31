/** Ráp các mảnh tranh vào bộ khớp rồi vẽ một dáng. Đơn vị: cả người đứng cao 1000, gốc ở giữa hai chân, y đi xuống. */
import { batDau, chep, luoi, sanSang, veLuoi, type Luoi, type O } from './luoi';
import { nhin, tra, veNoi, type Noi } from './goc';
import { DONG_TAC, DUNG, em, type Mat, type Roi, type The2, type Vat } from './dong-tac';

type P2 = readonly [number, number];
export interface Manh { o: [number, number, number, number]; truc: P2; k: number }
/** Bộ khớp của một con, do scripts/khop/ghep.py ghi ra. moc: chỗ gắn từng mảnh, tính từ đáy thân (y âm là lên). */
export interface BoKhop {
  tam: P2; than: Manh; tay: Manh; chan: Manh; duoi?: Manh; dau: Record<Mat, Manh>;
  hong: P2; caoThan: number; co: P2; vaiN: P2; vaiF: P2; haN: P2; haF: P2; gocDuoi: P2;
  /** Bề dài tính từ khớp: tới giữa bàn tay, tới đế chân; mat ca: từ đế lên cổ chân. */
  daiTay: number; daiChan: number; coChan: number; daiDuoi: number;
  /** Độ cong đuôi lúc đứng yên, tính bằng độ từ gốc tới chóp, và góc ở gốc (0 là chỉ xuống, 90 ra trước, -90 ra sau). */
  duoiGoc: number; duoiCong: number; duoiTruoc?: boolean;
  /** Đầu: từ độ cao này trở lên thì mềm (tai, tóc, mũ); mem: mềm bao nhiêu. Tâm và bán kính vùng mặt để quay mặt. */
  taiY: number; taiCao: number; mem: number; mat: [number, number, number, number];
  dung?: Partial<The2>;
  /** Các góc nhìn khác góc chếch: mảnh tranh `<tên>@<góc>` và lưới biến hình giữa hai góc kề nhau. */
  goc?: Record<string, Manh>; noi?: { dau: Noi[]; than: Noi[]; chan: Noi[] }; /** Đuôi chỉ lên (180) hay xuống (0) khi nhìn thẳng; đuôi đã vẽ sẵn trên tranh lưng thì thôi. */ duoiThang?: number; duoiSan?: boolean;
}
export interface DoDung { tam: P2; mon: Record<string, Manh & { goc?: number; lech?: P2 }> }

const { sin, cos, PI, abs, min, max, hypot, acos, atan2, exp } = Math, R = PI / 180;
const kep = (v: number, a: number, b: number): number => min(b, max(a, v));
const CO = Object.keys(DUNG) as (keyof The2)[];
/** Vùng vẽ quanh gốc: trái, trên, rộng, cao. */
export const VUNG = [-820, -1720, 1640, 2160] as const;
const o4 = (m: Manh): O => ({ x: m.o[0], y: m.o[1], w: m.o[2], h: m.o[3] });

/** Đường xương cong: các đoạn thẳng nối nhau bằng chỗ gập mềm. Trả về điểm và hướng ở quãng s. */
const duongCong = (x: number, y: number, dai: number, goc: (s: number) => number, n = 28): { X: Float64Array; Y: Float64Array; G: Float64Array; b: number } => {
  const X = new Float64Array(n + 1), Y = new Float64Array(n + 1), G = new Float64Array(n + 1), b = dai / n; X[0] = x; Y[0] = y; G[0] = goc(0);
  for (let i = 1; i <= n; i++) { const g = goc((i - 0.5) * b) * R; X[i] = X[i - 1]! + sin(g) * b; Y[i] = Y[i - 1]! + cos(g) * b; G[i] = goc(i * b); } return { X, Y, G, b };
};
const tren = (d: ReturnType<typeof duongCong>, s: number, n: number): [number, number] => {
  const L = d.X.length - 1, f = s / d.b, i = kep(Math.floor(f), 0, L - 1), k = f - i, g = (f <= 0 ? d.G[0]! : f >= L ? d.G[L]! : d.G[i]! + (d.G[i + 1]! - d.G[i]!) * k) * R; let x: number, y: number;
  if (f <= 0) { x = d.X[0]! + sin(g) * s; y = d.Y[0]! + cos(g) * s; } else if (f >= L) { x = d.X[L]! + sin(g) * (s - L * d.b); y = d.Y[L]! + cos(g) * (s - L * d.b); } else { x = d.X[i]! + (d.X[i + 1]! - d.X[i]!) * k; y = d.Y[i]! + (d.Y[i + 1]! - d.Y[i]!) * k; }
  return [x + cos(g) * n, y - sin(g) * n];
};
const gap = (a: number, b: number, g0: number, g1: number) => (s: number): number => { const k = kep((s - a) / (b - a), 0, 1); return g0 + (g1 - g0) * k * k * (3 - 2 * k); };

export interface Song { cu: The2; lech: The2; ten: string; t: number; tu: number; vao: number; roi: Roi; tai: number; vTai: number; duoi: number; vDuoi: number; xT: number; yT: number; vxT: number; vyT: number; giay: number; dau: boolean; /** Góc nhìn đang vẽ, 0..180; xem goc.ts. */ huong: number; guong: number; /** Đồ đặt cạnh người: hiện và cất đều nở, thu dần. */ vat: Map<string, { w: Vat; k: number }> }
export const moSong = (): Song => ({ cu: { ...DUNG }, lech: { ...DUNG }, ten: '', t: 0, tu: 0, vao: 0.2, roi: { mat: 'thuong', xa: false }, tai: 0, vTai: 0, duoi: 0, vDuoi: 0, xT: 0, yT: 0, vxT: 0, vyT: 0, giay: 0, dau: true, huong: 45, guong: 1, vat: new Map() });
/** Người vừa quay qua hướng thẳng mặt hay thẳng lưng: hình soi gương đổi bên, nên tay chân trái phải trong dáng cũng đổi chỗ, mắt nhìn không thấy gì nhảy. */
const doiBen = (s: Song): void => { const c = s.cu; [c.vN, c.vF, c.kN, c.kF, c.aX, c.bX, c.aY, c.bY, c.aR, c.bR] = [c.vF, c.vN, c.kF, c.kN, c.bX, c.aX, c.bY, c.aY, c.bR, c.aR]; for (const k of ['x', 'g', 'hx', 'than', 'dau', 'dx', 'nx', 'duoi', 'cong', 'tai'] as const) c[k] = -c[k]; s.tai = -s.tai; s.vTai = -s.vTai; s.duoi = -s.duoi; s.vDuoi = -s.vDuoi; s.xT = -s.xT; s.vxT = -s.vxT; };

/** Tính dáng ở thời điểm này, nối mượt từ dáng đang có. */
export const tinh = (s: Song, B: BoKhop, id: string, ten: string, t: number, giay: number, vx: number, vy: number, lat: number, huong = 45, lan?: number): The2 => {
  const D = DONG_TAC[ten] ?? DONG_TAC.dung!, v: The2 = { ...DUNG, ...B.dung }, roi: Roi = { mat: 'thuong', xa: false }, dt = kep(giay - s.giay, 0, 0.05); s.giay = giay;
  D.lam(v, { t, giay, rieng: id, nhanh: hypot(vx, vy), lan }, roi); const moi = s.dau; s.huong = huong; const lat2 = lat !== s.guong && !s.dau; if (lat2) doiBen(s); s.guong = lat;
  if (s.dau || lat2 || ten !== s.ten || (D.dai && t < s.t - 0.05)) {
    for (const k of CO) s.lech[k] = s.dau ? 0 : s.cu[k] - v[k]; s.lech.g -= Math.round(s.lech.g / 360) * 360; s.tu = giay; 
    // Dáng cũ càng xa dáng mới thì nối càng lâu, để đang lộn nhào mà bị ngắt cũng không giật.
    s.vao = max(D.vao ?? 0.2, abs(s.lech.g) / 480, ...(['vN', 'kN', 'vF', 'kF', 'aR', 'bR', 'than'] as const).map((c) => abs(s.lech[c]) / 1000), ...(['aX', 'aY', 'bX', 'bY', 'y', 'hy'] as const).map((c) => abs(s.lech[c]) / 1500)); s.ten = ten; if (s.dau) s.dau = false;
  }
  s.t = t; const k = 1 - em(0, s.vao, giay - s.tu); if (k > 0) for (const c of CO) v[c] += s.lech[c] * k;
  // Tai và đuôi trễ theo: lò xo nhận gia tốc của người, cả lúc chạy ngoài màn hình lẫn lúc nhún trong dáng.
  if (dt > 0) {
    const X = v.x + v.hx + v.than * 5 + v.dx, Y = v.y + v.hy + v.dy, nx = kep((X - s.xT) / dt, -4000, 4000) + vx * lat * 6, ny = kep((Y - s.yT) / dt, -4000, 4000) + vy * 6, ax = kep((nx - s.vxT) / dt, -26000, 26000), ay = kep((ny - s.vyT) / dt, -26000, 26000);
    s.xT = X; s.yT = Y; s.vxT = nx; s.vyT = ny; const h = dt / 4;
    for (let i = 0; i < 4; i++) { s.vTai += (-230 * s.tai - 15 * s.vTai - ax * 0.05 - ay * 0.022) * h; s.tai += s.vTai * h; s.vDuoi += (-150 * s.duoi - 11 * s.vDuoi + ax * 0.055 + ay * 0.045) * h; s.duoi += s.vDuoi * h; }
    s.tai = kep(s.tai, -26, 26); s.duoi = kep(s.duoi, -40, 40);
  }
  { const co = new Set<string>(); (roi.vat ?? []).forEach((w, i) => { const ma = w.m + i, q = s.vat.get(ma) ?? { w, k: moi ? 1 : 0 }; q.w = w; q.k += (1 - q.k) * (1 - exp(-dt * 17)); s.vat.set(ma, q); co.add(ma); }); for (const [ma, q] of s.vat) if (!co.has(ma)) { q.k *= exp(-dt * 20); if (q.k < 0.06) s.vat.delete(ma); } }
  Object.assign(s.cu, v); if (roi.mat === 'thuong') { const c = giay % 7.4; if (c > 3.1 && c < 3.23 || c > 6.6 && c < 6.72 || c > 6.86 && c < 6.97) roi.mat = 'nham'; } s.roi = roi; return v;
};

const luoiDai = (m: Manh, tam: P2, d: ReturnType<typeof duongCong>, a = 6, b = 18, them = 0, dai = 1): Luoi => luoi(o4(m), tam[0], tam[1], m.truc, a, b, (x, y) => tren(d, y * m.k + them * kep((y * m.k / dai - 0.1) / 0.55, 0, 1), x * m.k));
/** Vẽ vào khung riêng c (đã đúng cỡ điểm ảnh). he: điểm ảnh trên một đơn vị. */
export const ve = (c: CanvasRenderingContext2D, he: number, duong: string, B: BoKhop, duongDo: string, DO: DoDung, v: The2, s: Song): void => {
  const w = c.canvas.width, h = c.canvas.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); if (!batDau(w, h)) return;
  // Góc nhìn: 45 độ là dáng gốc. Càng nhìn thẳng thì cử động ngang càng thu lại, vai và hông xoè ra hai bên.
  const N = nhin(B.noi ? s.huong : 45), S = N.s, truocMat = !N.lung, thang = 1 - S, W = (n: number, f: number): number => (f - n) / 2;
  if (B.noi) { v = { ...v }; v.dy += thang * abs(v.than) * (truocMat ? 0.9 : -0.4); v.ny += thang * kep(v.dau / 40, -0.5, 0.5); for (const k of ['hx', 'than', 'dau', 'dx', 'nx', 'duoi', 'cong'] as const) v[k] *= S; v.x *= 0.3 + 0.7 * S; }
  /** Chỗ gắn tay, chân theo góc: bên gần đi từ trái (thẳng mặt) qua giữa (ngang) sang phải (thẳng lưng). */
  const cho = (n: P2, f: P2, gan: boolean): P2 => { if (N.do === 45) return gan ? n : f; const w = W(n[0], f[0]), y = gan ? n[1] : f[1], yg = (n[1] + f[1]) / 2, x = gan ? tra([-w * 1.06, n[0], -w * 0.14, w * 0.9, w * 1.06], N) : tra([w * 1.06, f[0], w * 0.14, -w * 0.9, -w * 1.06], N); return [x, y + (yg - y) * thang]; };
  const vN0 = cho(B.vaiN, B.vaiF, true), vF0 = cho(B.vaiN, B.vaiF, false), hN0 = cho(B.haN, B.haF, true), hF0 = cho(B.haN, B.haF, false), [mX, mY] = [B.co[0] * S, B.co[1]] as const;
  // Cả người: xoay quanh giữa thân, nén giãn từ chân.
  const g = v.g * R, tx = v.x, ty = v.y, cg = cos(g), sg = sin(g), TY = -430, a = cg * v.sx, b = sg * v.sx, cc = -sg * v.sy, d = cg * v.sy, ex = tx - cc * TY, ey = ty + TY - d * TY, ox = -VUNG[0], oy = -VUNG[1];
  const M = [a * he, b * he, cc * he, d * he, (ex + ox) * he, (ey + oy) * he] as const, T = B.tam;
  const hx = B.hong[0] + v.hx, hy = B.hong[1] + v.hy;
  // Thân uốn như một thanh mềm: hông gần như đứng yên, vai nghiêng nhiều nhất.
  const dT = 1 + 0.5 * v.gian, xuong = duongCong(hx, hy, B.caoThan * dT, (q) => 180 - v.than * (0.35 + 0.65 * min(1, max(0, q / (B.caoThan * dT))))), tuThan = (x: number, y: number): [number, number] => tren(xuong, -y * dT, -x);
  const chan = (goc: P2, cx0: number, cy0: number, r0: number, toi: number): void => {
    const r = r0 * S, cx = cx0 * S, cy = cy0 + cx0 * thang * (truocMat ? 0.2 : -0.12) - max(0, r0) * thang * 0.3;
    const [Hx, Hy] = tuThan(goc[0], goc[1]), th = -r, C = B.coChan, dai = (B.daiChan - C) * (1 + 0.9 * v.gian), L = dai / 2; let Ax = B.hong[0] + goc[0] + cx - sin(th * R) * C, Ay = cy - cos(th * R) * C, D = hypot(Ax - Hx, Ay - Hy); const xa = dai * 1.02; if (D > xa) { Ax = Hx + ((Ax - Hx) * xa) / D; Ay = Hy + ((Ay - Hy) * xa) / D; D = xa; }
    const dung = (px: number, py: number): ReturnType<typeof duongCong> => { const q = hypot(px - Hx, py - Hy), f = atan2(px - Hx, py - Hy) / R, al = acos(kep(q / dai, 0.12, 1)) / R, g1 = f + al, g2 = f - al, k1 = gap(L * 0.4, L * 1.6, g1, g2), k2 = gap(dai - C * 0.6, dai + C * 0.1, 0, 1); return duongCong(Hx, Hy, dai + C * 0.4, (u) => { const z = k2(u); return k1(u) * (1 - z) + th * z; }); };
    let l = dung(Ax, Ay); const [ex2, ey2] = tren(l, dai, 0); l = dung(Ax + (Ax - ex2) * 0.8, Ay + (Ay - ey2) * 0.8); 
    const g0 = B.goc?.['chan@0'], g4 = B.goc?.['chan@4'], cong2 = (x: number, y: number): [number, number] => tren(l, y, x);
    if (g0 && N.i === 0 && N.u < 1) veNoi(duong, T, B.noi!.chan[0]!, g0, B.chan, N.u, M, cong2, toi); else if (g4 && N.i === 3 && N.u > 0) veNoi(duong, T, B.noi!.chan[1]!, B.chan, g4, N.u, M, cong2, toi); else veLuoi(duong, luoiDai(B.chan, T, l, 6, 20, (B.daiChan - C) * 0.9 * v.gian, B.daiChan), M, toi);
  };
  const xuongTay = (goc: P2, vai: number, k: number): ReturnType<typeof duongCong> => { const [x, y] = tuThan(goc[0], goc[1]), L = B.daiTay * (1 + v.gian), g1 = vai - v.than * 0.55; return duongCong(x, y, L, gap(L * 0.28, L * 0.72, g1, g1 + k)); };
  /** Nhìn thẳng thì tay đưa ra trước thành ra khép vào bụng, tay giơ cao thành ra giơ sang bên. */
  const nghieng = (a: number, k: number, ben: number): [number, number] => { if (thang < 0.001) return [a, k]; const q = truocMat ? ben : -ben, f = 13 + abs(a) * (a > 0 ? 0.86 : 0.3 + 0.56 * kep((-a - 30) / 40, 0, 1)), kk = truocMat ? -k * 0.62 * (1 - kep((a - 60) / 60, 0, 1.5)) : k * 0.12; return [a * S + q * f * thang, k * S + q * kk * thang]; };
  const tN = xuongTay(vN0, ...nghieng(v.vN, v.kN, -1)), tF = xuongTay(vF0, ...nghieng(v.vF, v.kF, 1)), tay = (l: ReturnType<typeof duongCong>, toi = 1): void => veLuoi(duong, luoiDai(B.tay, T, l, 6, 18, B.daiTay * v.gian, B.daiTay), M, toi);
  const duoi = (): void => { if (!B.duoi || (B.duoiSan && N.do > 134)) return; const [x, y] = tuThan(B.gocDuoi[0] * tra([0, 1, 1, 0.55, 0], N), B.gocDuoi[1]), ngan = B.duoiThang === 0 ? 0.34 + 0.66 * S : 1, L = B.daiDuoi * ngan, th = B.duoiThang === undefined ? 0 : -B.duoiThang, g0 = th + (B.duoiGoc - th) * S + v.duoi - v.than * 0.5 + s.duoi * 0.6 * S, cg2 = B.duoiCong * S + v.cong + s.duoi * S; { const d = duongCong(x, y, L, (u) => g0 + cg2 * (u / L) ** 1.3), m = B.duoi; veLuoi(duong, luoi(o4(m), T[0], T[1], m.truc, 6, 26, (a, b) => tren(d, b * m.k * ngan, a * m.k)), M); } };
  const datMon = (q: DoDung['mon'][string], px: number, py: number, goc: number, sx = 1, sy = 1): void => { const c1 = cos(goc * R), s1 = sin(goc * R); veLuoi(duongDo, luoi(o4(q), DO.tam[0], DO.tam[1], q.truc, 1, 1, (x, y) => { const X = x * q.k * sx, Y = y * q.k * sy; return [px + X * c1 - Y * s1, py + X * s1 + Y * c1]; }), M); };
  if (s.roi.lua && s.roi.lua > 0.05 && DO.mon.lua) { const [x, y] = tuThan(B.gocDuoi[0] - 66, B.gocDuoi[1] - B.hong[1] + 62), n = s.giay * 47; datMon(DO.mon.lua, x, y, v.than * 0.5 + 4 * sin(n * 0.7), min(1, 0.6 + 0.5 * s.roi.lua), s.roi.lua * (1.15 + 0.2 * sin(n) + 0.1 * sin(n * 1.7))); }
  const duoiSau = N.do > 112, xa = s.roi.xa || N.do < 24 || N.do > 160, sauLung = N.do > 160; const vat = (q: (w: Vat) => boolean): void => { for (const { w, k } of s.vat.values()) if (q(w) && DO.mon[w.m]) datMon(w.tu ? duoiTu(DO.mon[w.m]!, w.tu) : DO.mon[w.m]!, w.x, w.y, w.g ?? 0, (w.kx ?? 1) * k, (w.ky ?? w.kx ?? 1) * k); }; vat((w) => !!w.sau); if (!B.duoiTruoc && !duoiSau) duoi();
  const haiChan = (): void => { chan(hF0, v.bX, v.bY, v.bR, 0.95 + 0.05 * thang); chan(hN0, v.aX, v.aY, v.aR, 1); }; if (!s.roi.chan || N.lung) haiChan(); if (!xa) tay(tF, 0.93 + 0.07 * thang); if (B.duoiTruoc && !duoiSau) duoi();
  // Cặp góc đang biến hình của một mảnh; đúng góc chuẩn thì vẽ thẳng tranh góc đó.
  const manhGoc = (ten: string, i: number): Manh => (i === 1 ? (ten === 'than' ? B.than : B.dau[ten as Mat] ?? B.dau.thuong) : B.goc![`${ten}@${i}`] ?? B.goc![`thuong@${i}`]!);
  const veGoc = (nhom: 'than' | 'dau', ten: string, doi: (x: number, y: number) => [number, number], a: number, b: number): void => {
    const i = N.u > 0.999 ? N.i + 1 : N.i; if (!B.noi || N.u < 0.001 || N.u > 0.999) { const m = B.noi ? manhGoc(ten, i) : manhGoc(ten, 1); veLuoi(duong, luoi(o4(m), T[0], T[1], m.truc, a, b, (x, y) => doi(x * m.k, y * m.k)), M); }
    else veNoi(duong, T, B.noi[nhom][N.i]!, manhGoc(ten, N.i), manhGoc(ten, N.i + 1), N.u, M, doi);
  };
  veGoc('than', 'than', tuThan, 8, 12);
  if (s.roi.chan && !N.lung) haiChan();
  if (duoiSau) duoi(); if (xa) tay(tF); if (sauLung || s.roi.rap) tay(tN);
  // Đầu: nghiêng theo cổ, mặt trượt nhẹ trong khuôn để như đang quay, tai và tóc mềm.
  const [cx, cy] = tuThan(mX, mY), gd = (v.than * 0.4 + v.dau) * R, cd = cos(gd), sd = sin(gd), [mx0, my, mr, ms] = B.mat, mx = tra([0, mx0, mx0 * 1.8, 0, 0], N), nhinMat = N.lung ? 0 : 1, taiG = (v.tai * 0.8 + s.tai) * B.mem;
  const doiDau = (X: number, Y: number): [number, number] => {
    let x = X, y = Y; const q = ((x - mx) / mr) ** 2 + ((y - my) / ms) ** 2; if (q < 1 && nhinMat) { const f = (1 - q) ** 2; x += v.nx * 46 * f; y += v.ny * 34 * f; }
    if (y < B.taiY) { const u = min(1.2, (B.taiY - y) / B.taiCao), dg = taiG * S * u * R; x += sin(dg) * B.taiCao * u; y += (1 - cos(dg)) * B.taiCao * u; }
    return [cx + v.dx + x * cd - y * sd, cy + v.dy + x * sd + y * cd];
  };
  const mon = s.roi.do ? DO.mon[s.roi.do] : undefined, monTruoc = (): void => {
    if (!mon) return; const [ax, ay] = tren(tN, B.daiTay * 0.96, 0), [bx, by] = tren(tF, B.daiTay * 0.96, 0), xa = !!s.roi.mot || s.roi.do === 'phao' || s.roi.do === 'kinh-to', hai = s.roi.xa && !xa;
    datMon(mon, (hai ? (ax + bx) / 2 : xa ? bx : ax) + (mon.lech?.[0] ?? 0), (hai ? (ay + by) / 2 : xa ? by : ay) + (mon.lech?.[1] ?? 0), (mon.goc ?? 0) + v.than * (THANG.has(s.roi.do!) ? 0 : 0.5));
  };
  veGoc('dau', s.roi.mat, doiDau, 14, 18); vat((w) => !w.sau && !w.tren); const goPhim = s.roi.do === 'phim'; if (mon && s.roi.xa && !goPhim) tay(tF); monTruoc(); if (!sauLung && !s.roi.rap) tay(tN); if (goPhim) tay(tF); vat((w) => !!w.tren);
  // Món hiện trên đầu: bật lên rồi nhún nhẹ.
  if (s.roi.tren && DO.mon[s.roi.tren]) { const n = 1 + 0.05 * sin(s.giay * 14); datMon(DO.mon[s.roi.tren]!, cx + v.dx + 20, cy + v.dy + B.taiY - B.taiCao - 6, 5 * sin(s.giay * 5), n, n); }
  chep(c, w, h); c.setTransform(he, 0, 0, he, ox * he, oy * he);
  if (s.roi.hieu) hieu(c, s.roi.hieu, s.giay, cx + v.dx, cy + v.dy + B.taiY);
};
const duoiTu = (m: Manh, k: number): Manh => ({ ...m, o: [m.o[0], m.o[1] + m.o[3] * k, m.o[2], m.o[3] * (1 - k)], truc: [m.truc[0], m.truc[1] - m.o[3] * k] });
/** Đồ cầm thẳng đứng, không ngả theo người. */
const THANG = new Set(['dau', 'but', 'co']);
/** Điểm trên đầu, tính từ cổ: chóp mỏ, đỉnh đầu (hoặc mũ), mép trước. */
const DAU: Record<string, Record<string, P2>> = { vit: { mo: [264, -150] }, 'mo-vit': { mo: [250, -120] }, capybara: { dinh: [0, -640] }, hamster: { mu: [330, -280] } };
/** Một điểm trên người ở dáng v, theo phần của bề cao, mặt quay phải, gốc ở chân. Dùng để đặt tay, đuôi, mỏ trúng chỗ. */
export const diem = (B: BoKhop, id: string, v: The2, ten: string, duoiLo = 0): [number, number] => {
  const hx = B.hong[0] + v.hx, hy = B.hong[1] + v.hy, xuong = duongCong(hx, hy, B.caoThan, (q) => 180 - v.than * (0.35 + 0.65 * min(1, max(0, q / B.caoThan)))), tuThan = (x: number, y: number): [number, number] => tren(xuong, -y, -x);
  const tay = (): [number, number] => { const [x, y] = tuThan(B.vaiF[0], B.vaiF[1]), g1 = v.vF - v.than * 0.55, L = B.daiTay; return tren(duongCong(x, y, L, gap(L * 0.28, L * 0.72, g1, g1 + v.kF)), L * 0.98, 0); };
  let p: [number, number];
  switch (ten) {
    case 'tay': p = tay(); break;
    case 'dau': { const q = tay(); p = [q[0], q[1] + 172]; break; }
    case 'but': { const q = tay(); p = [q[0], q[1] + 120]; break; }
    case 'kinh': { const q = tay(), g = (14 + v.than * 0.5) * R; p = [q[0] + sin(g) * 165, q[1] - cos(g) * 165]; break; }
    case 'chan': p = [B.hong[0] + (B.haN[0] + B.haF[0] + v.aX + v.bX) / 2 + 26, (v.aY + v.bY) / 2 + 4]; break;
    case 'chanF': p = [B.hong[0] + B.haF[0] + v.bX + 40, v.bY + 4]; break;
    // Hai bàn chân duỗi hết ra trước mặt: đế nằm cách hông đúng một chân dài.
    case 'banChan': { const [x, y] = tuThan(0, -110); p = [x + B.daiChan * 1.24, y + 10]; break; }
    case 'duoi': { const [x, y] = tuThan(B.gocDuoi[0], B.gocDuoi[1]), L = B.daiDuoi, g0 = B.duoiGoc + v.duoi - v.than * 0.5 + duoiLo * 0.6, c = B.duoiCong + v.cong + duoiLo; p = tren(duongCong(x, y, L, (u) => g0 + c * (u / L) ** 1.3), L * 0.82, 0); break; }
    case 'mo': case 'dinh': case 'mu': { const [cx, cy] = tuThan(B.co[0], B.co[1]), g = (v.than * 0.4 + v.dau) * R, [x, y] = DAU[id]?.[ten] ?? [0, -600]; p = [cx + v.dx + x * cos(g) - y * sin(g), cy + v.dy + x * sin(g) + y * cos(g)]; break; }
    case 'giua': p = [0, -430]; break;
    default: p = [0, 0];
  }
  const g = v.g * R, X = p[0] * v.sx, Y = p[1] * v.sy, T = -430; // cùng phép xoay, nén giãn như trong ve
  const a = cos(g) * X - sin(g) * (Y - T * v.sy), b = sin(g) * X + cos(g) * (Y - T * v.sy);
  return [(v.x + a) / 1000, (v.y + T + b) / 1000];
};
/** Điểm chạm của một động tác ở giây t, tính từ dáng gốc chứ không cần đang diễn. */
export const diemCham = (B: BoKhop, id: string, dt: string, t: number, ten: string): [number, number] => { const v: The2 = { ...DUNG, ...B.dung }; DONG_TAC[dt]!.lam(v, { t, giay: t, rieng: id, nhanh: 0 }, { mat: 'thuong', xa: false }); return diem(B, id, v, ten); };
/** Chữ z bay lên khi ngủ, sao quay quanh đầu khi chóng mặt. */
const hieu = (c: CanvasRenderingContext2D, k: NonNullable<Roi['hieu']>, t: number, x: number, y: number): void => {
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#46200f';
  if (k === 'zzz') for (let i = 0; i < 3; i++) { const q = (t / 2.6 + i / 3) % 1, r = 26 + 34 * q, X = x + 280 + 90 * q + 22 * sin(q * 7), Y = y + 110 - 330 * q; c.globalAlpha = min(1, q * 6) * (1 - max(0, q - 0.7) / 0.3); c.lineWidth = 27; c.beginPath(); c.moveTo(X - r, Y - r); c.lineTo(X + r, Y - r); c.lineTo(X - r, Y + r); c.lineTo(X + r, Y + r); c.stroke(); c.strokeStyle = '#fff6dd'; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#46200f'; }
  if (k === 'sao') for (let i = 0; i < 4; i++) { const q = t * 4.4 + (i * PI) / 2, X = x + 300 * cos(q), Y = y - 20 + 62 * sin(q), r = 40 + 12 * sin(q); c.globalAlpha = 0.65 + 0.35 * sin(q); c.lineWidth = 15; c.fillStyle = '#ffc93c'; c.beginPath(); for (let j = 0; j < 10; j++) { const u = (j * PI) / 5 - PI / 2 + t * 2, p = j % 2 ? r * 0.48 : r; c.lineTo(X + cos(u) * p, Y + sin(u) * p); } c.closePath(); c.stroke(); c.fill(); }
  c.globalAlpha = 1;
};
export const napXong = (ds: string[], xong: () => void): boolean => ds.map((d) => sanSang(d, xong)).every(Boolean);

