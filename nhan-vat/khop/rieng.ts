/** Nết riêng của từng con: đánh vào chỗ bấm kiểu gì, giữ nút ra sao, mang tệp của bạn bằng cách nào.
 *  Ở đây chỉ có dáng; đường đi lúc bấm do nhan-dan/index.ts lo theo bảng CU, chỗ bám vào tệp do keo.ts lo. */
import { NEP } from './nep';
import { abs, chay, co, cos, danh, em, giu, kep, max, nay, nhun, PI, sin, tay, type DT, type Lam } from './co-ban';

/** Một cú đánh. moc: phần cơ thể phải chạm đúng chỗ bấm; dat: hoặc chỗ đứng cố định so với chỗ bấm (phần của bề cao, x tính về phía mình đứng). */
export interface Cu { tc: number; nhip?: number[]; hieu: string; moc?: string; dat?: [number, number]; len: number; nga: number; ve: number; xuong?: number;
  /** Quay lưng lại chỗ bấm. */ quay?: boolean; /** Vừa làm vừa lướt sang phải chừng này bề cao, cho ngòi bút theo nét chữ. */ luot?: number; /** Đứng tại chỗ. */ dung?: boolean; /** Đường đi đặc biệt. */ loi?: 'quyDao' | 'truot'; /** Lúc món đồ rời tay. */ nem?: number; /** Cần khoảng trống phía trên, tính bằng bề cao. */ cao?: number }
export const CU: Record<string, Cu> = {
  meoVo: { tc: 0.4, hieu: 'cao', moc: 'tay', len: 0.55, nga: 1.12, ve: 1.46, xuong: 0.22 },
  meoKhau: { tc: 0.3, nhip: [0.52, 0.74], hieu: 'cham', moc: 'tay', len: 0.12, nga: 1, ve: 1.36, xuong: 0.1 },
  meoTat: { tc: 0.09, hieu: 'cao', moc: 'tay', len: 0, nga: 9, ve: 9 },
  thoGiam: { tc: 0.44, nhip: [0.7, 0.88], hieu: 'bui', moc: 'chan', len: 1.35, nga: 1.05, ve: 1.38, xuong: 0.4, cao: 1.9 },
  thoNem: { tc: 0.5, hieu: 'carot', dung: true, nem: 0.27, len: 0, nga: 9, ve: 9 },
  thoDap: { tc: 0.09, hieu: 'bui', moc: 'chanF', len: 0, nga: 9, ve: 9 },
  hamCo: { tc: 0.56, hieu: 'co', dat: [0.36, 0.02], len: 1, nga: 1.5, ve: 1.9, xuong: 0.5 },
  hamBay: { tc: 0.34, hieu: 'quyDao', loi: 'quyDao', len: 0.2, nga: 1, ve: 1.3, xuong: 0.1 },
  hamHuc: { tc: 0.09, hieu: 'no', moc: 'mu', len: 0, nga: 9, ve: 9 },
  vitMo: { tc: 0.3, nhip: [0.47, 0.64], hieu: 'mo', moc: 'mo', len: 0.12, nga: 0.86, ve: 1.18, xuong: 0.1 },
  vitTruot: { tc: 0.36, hieu: 'nuoc', loi: 'truot', len: 0.3, nga: 0.98, ve: 1.34, xuong: 0.25 },
  vitGo: { tc: 0.09, hieu: 'mo', moc: 'mo', len: 0, nga: 9, ve: 9 },
  moDuoi: { tc: 0.44, nhip: [0.74], hieu: 'bui', moc: 'duoi', quay: true, len: 0.35, nga: 1, ve: 1.32, xuong: 0.12 },
  moSoi: { tc: 0.42, hieu: 'soi', moc: 'kinh', len: 0.08, nga: 1.5, ve: 1.86, xuong: 0.08 },
  moVay: { tc: 0.09, hieu: 'bui', moc: 'duoi', quay: true, len: 0, nga: 9, ve: 9 },
  capyDau: { tc: 0.46, hieu: 'dau', moc: 'dau', len: 0.06, nga: 1.1, ve: 1.5, xuong: 0.04 },
  capyKy: { tc: 0.36, hieu: 'ky', moc: 'but', luot: 0.36, len: 0.05, nga: 1.5, ve: 1.9, xuong: 0.04 },
  capyGo: { tc: 0.09, hieu: 'dau', moc: 'dau', len: 0, nga: 9, ve: 9 },
};
/** bam: các cú bấm trái, xoay vòng. don: bấm dồn dập. phai: bấm phải. */
export const NET: Record<string, { bam: string[]; don: string; phai: string[] }> = {
  'meo-mun': { bam: ['meoVo', 'meoKhau'], don: 'meoTat', phai: ['rieng', 'tha', 'thaTim'] },
  tho: { bam: ['thoGiam', 'thoNem'], don: 'thoDap', phai: ['rieng', 'tha', 'phao'] },
  hamster: { bam: ['hamCo', 'hamBay'], don: 'hamHuc', phai: ['rieng', 'tha', 'chup'] },
  vit: { bam: ['vitMo', 'vitTruot'], don: 'vitGo', phai: ['rieng', 'tha', 'vay'] },
  'mo-vit': { bam: ['moDuoi', 'moSoi'], don: 'moVay', phai: ['rieng', 'tha', 'chi'] },
  capybara: { bam: ['capyDau', 'capyKy'], don: 'capyGo', phai: ['rieng', 'tha', 'thaTim'] },
};

const don = (lam: Lam): DT => ({ dai: 0.55, vao: 0.06, lam });
export const CU_DANH: Record<string, DT> = {
  // Mèo: rạp người lắc hông, vồ tới chụp bằng hai tay, rồi giơ con chuột đồ chơi lên khoe.
  meoVo: { dai: 1.55, vao: 0.07, lam: (v, { t }, r) => {
    const h = giu(t, 0, 0.2, 0.09, 0.06), l = giu(t, 0.14, 0.44, 0.07, 0.08), c = em(0.34, 0.42, t) * (1 - em(0.82, 1, t)), k = giu(t, 0.86, 1.5, 0.16, 0.18);
    nhun(v, 1.1 * h + 0.5 * nay(t - 0.42, 18, 8)); v.than += 24 * h + 30 * l; v.dau -= 22 * h + 22 * l; v.hx += 10 * sin(t * 46) * h; tay(v, h, 50, 60, 62, 56);
    tay(v, l, 126, 6, 136, 6); co(v, 0.35 * l); v.aX -= 110 * l; v.bX -= 90 * l; v.aR += 40 * l; v.bR += 40 * l; v.duoi -= 40 * l; v.tai -= 16 * l;
    v.than += 38 * c; v.dau -= 18 * c; v.hy += 34 * c; v.hx -= 26 * c; tay(v, c, 66, 4, 74, 4); v.nx += 0.5 * c; v.ny += 0.9 * c; v.hx += 9 * sin(t * 24) * c; v.duoi -= (44 - 26 * sin(t * 15)) * c; v.cong += 60 * c;
    tay(v, k, -70 + 12 * sin(t * 20), -30, 108, 8); v.than -= 7 * k; v.hy += 7 * k * abs(sin(t * 12)); v.duoi += 18 * sin(t * 12) * k; r.do = t > 0.86 && t < 1.46 ? 'chuot' : undefined; r.mot = true;
    r.mat = t < 0.8 ? 'gang' : 'cuoi'; r.xa = true;
  } },
  // Mèo khều: ngồi thụp cạnh, một tay vỗ vỗ ba cái, đầu nghiêng tò mò.
  meoKhau: { dai: 1.45, vao: 0.1, lam: (v, { t }, r) => {
    const k = giu(t, 0, 1.4, 0.16, 0.26), d = danh(t, [0.3, 0.52, 0.74], 0.07, 0.03, 0.09);
    v.hy += 34 * k; v.than += (10 + 12 * d) * k; v.dau += (8 - 14 * d) * k; v.nx += 0.6 * k; v.ny += 0.8 * k; tay(v, k, 18, 74, 142 - 78 * d, 34 - 28 * d); v.aX += 26 * k; v.bX -= 10 * k;
    v.duoi += 26 * sin(t * 8) * k; v.cong += 40 * sin(t * 8 - 0.8) * k; v.tai += 8 * d * k; r.mat = t > 0.86 ? 'cuoi' : 'thuong'; r.xa = true;
  } },
  meoTat: don((v, { t }, r) => { const k = em(0, 0.08, t) * (1 - em(0.2, 0.42, t)); v.than += 20 * k; v.dau -= 10 * k; v.hy += 20 * k; tay(v, 1 - em(0.4, 0.55, t), 30 + 20 * k, 90, 150 - 84 * k, 40 - 34 * k); v.ny += 0.6 * k; v.duoi -= 30 * k; r.mat = 'gang'; r.xa = true; }),

  // Thỏ: bật thật cao, tai bay ngược, giậm cả hai chân, rồi gõ gõ một chân như thỏ thật.
  thoGiam: { dai: 1.42, vao: 0.07, lam: (v, { t }, r) => {
    const h = giu(t, 0, 0.15, 0.08, 0.06), b = giu(t, 0.1, 0.42, 0.08, 0.08), g = danh(t, [0.7, 0.88], 0.06, 0.03, 0.06), n = giu(t, 0.54, 0.98, 0.08, 0.1);
    nhun(v, 1.35 * h + 1.5 * nay(t - 0.44, 16, 7) * (1 - em(0.9, 1, t)) + nay(t - 1.38, 14, 8)); co(v, b * 0.9); v.tai -= 34 * b - 30 * nay(t - 0.44, 11, 5); tay(v, b, -96, -22, 112, 22); v.dau -= 6 * b;
    const chan = giu(t, 0.56, 0.96, 0.08, 0.08) * (1 - g); v.bY -= 62 * chan; v.bX += 30 * n; v.bR += 24 * chan; v.hy += 10 * g; v.dy += 9 * g; v.tai += 14 * g; tay(v, n, -34, -58, 34, 96); v.than -= 4 * n;
    r.mat = t < 0.44 ? 'gang' : t < 0.98 ? 'thuong' : 'cuoi'; r.xa = b > 0.4;
  } },
  // Thỏ ném cà rốt như phóng phi tiêu, cà rốt cắm phập vào chỗ bấm.
  thoNem: { dai: 1.3, vao: 0.08, lam: (v, { t }, r) => {
    const a = giu(t, 0, 0.27, 0.13, 0.09), p = em(0.19, 0.29, t) * (1 - em(0.42, 0.62, t)), m = giu(t, 0.56, 1.24, 0.14, 0.2), nh = kep((t - 0.6) / 0.36), h = 4 * nh * (1 - nh);
    v.than += -19 * a + 24 * p; v.dau += 8 * a - 14 * p; v.hx += -20 * a + 24 * p; v.aX += 52 * p; v.bX -= 20 * p; v.bY -= 40 * p; v.bR += 34 * p; tay(v, a, 72, 20, 196, 40); tay(v, p, -46, -20, 82, 2); v.tai += 18 * a - 24 * p;
    v.y -= 120 * h; co(v, 0.5 * h); tay(v, m, -100, -34, 118, 34); v.tai -= 14 * h; nhun(v, 0.8 * nay(t - 0.96, 15, 8)); r.do = t < 0.27 ? 'ca-rot' : undefined; r.mot = true; r.mat = t < 0.5 ? 'gang' : 'cuoi'; r.xa = true;
  } },
  thoDap: don((v, { t }, r) => { const k = em(0, 0.08, t) * (1 - em(0.18, 0.3, t)), l = 1 - em(0.4, 0.55, t); v.bX += 40 * l; v.bY -= 70 * (1 - k) * l * (1 - em(0.3, 0.55, t)); v.bR += 24 * (1 - k) * l; v.hy += 14 * k; v.dy += 10 * k; v.tai += 18 * k; tay(v, l, -34, -58, 34, 96); r.mat = 'gang'; }),

  // Chuột phi hành gia: nhảy chậm như trên mặt trăng, cắm cờ rồi giơ tay chào.
  hamCo: { dai: 1.95, vao: 0.1, lam: (v, { t }, r) => {
    const h = giu(t, 0, 0.16, 0.08, 0.07), b = giu(t, 0.1, 0.54, 0.12, 0.12), g = em(0.44, 0.56, t) * (1 - em(0.72, 0.88, t)), c = giu(t, 0.82, 1.5, 0.18, 0.2);
    nhun(v, 1.1 * h + 0.9 * nay(t - 0.56, 13, 6)); tay(v, em(0, 0.1, t) * (1 - em(0.46, 0.56, t)), -50 - 30 * b, 0, 118, 20); v.aX -= 40 * b; v.aY -= 40 * b; v.aR += 34 * b; v.bX += 50 * b; v.bY -= 80 * b; v.bR -= 26 * b; v.g += 7 * sin(t * 7) * b;
    v.than += 14 * g; tay(v, g, 24, 40, 70, 12); v.than -= 5 * c; v.dau -= 4 * c; v.hy -= 6 * c; tay(v, c, -6, 8, 116, 98 + 3 * sin(t * 30) * (1 - em(1, 1.2, t))); r.do = t < 0.56 ? 'co' : undefined; r.lua = b; r.mot = true; r.mat = t < 0.6 ? 'thuong' : 'cuoi'; r.xa = true;
  } },
  // Bay một vòng quỹ đạo quanh chỗ bấm, tay đấm thẳng về trước.
  hamBay: { dai: 1.36, vao: 0.1, lam: (v, { t }, r) => {
    const k = giu(t, 0.06, 1.24, 0.2, 0.2); nhun(v, giu(t, 0, 0.14, 0.07, 0.06) + 0.8 * nay(t - 1.28, 14, 8)); v.g += 360 * em(0.3, 1.04, t); tay(v, k, -36, -10, 142, 10); v.dau -= 4 * k; v.aX -= 14 * k; v.aY += 18 * k; v.aR += 50 * k; v.bX -= 22 * k; v.bY += 6 * k; v.bR += 46 * k; v.hy -= 14 * k; r.lua = k; r.mat = t < 1 ? 'gang' : 'cuoi'; r.xa = true;
  } },
  hamHuc: don((v, { t }, r) => { const k = em(0, 0.08, t) * (1 - em(0.17, 0.4, t)); v.than += 34 * k; v.dau += 8 * k; v.hx += 20 * k; v.aX += 40 * k; v.bX -= 30 * k; tay(v, 1 - em(0.4, 0.55, t), -50 * k, 20, -30 * k, 40); r.mat = 'gang'; r.lua = 0.6 * k; }),

  // Vịt: cúi gập, mổ ba cái liền, cánh xoè ra sau giữ thăng bằng.
  vitMo: { dai: 1.25, vao: 0.08, lam: (v, { t }, r) => {
    const k = giu(t, 0.02, 0.92, 0.16, 0.2), d = danh(t, [0.3, 0.47, 0.64], 0.07, 0.02, 0.08); v.than += (24 + 26 * d) * k; v.dau += (2 + 24 * d) * k; v.dx += 16 * d * k; v.hx -= (18 + 14 * d) * k; v.hy += (8 + 14 * d) * k; v.aX += 24 * k; v.bX -= 12 * k; tay(v, k, -78 - 26 * d, -10, -52 - 26 * d, -8); v.ny += 0.4 * k; v.tai -= 16 * d;
    const m = giu(t, 0.84, 1.25, 0.12, 0.16); v.dau -= 10 * m; v.than -= 4 * m; tay(v, m, -40, -30, 60, 30); r.mat = t < 0.72 ? 'gang' : 'cuoi'; r.xa = false;
  } },
  // Vịt trượt bụng qua chỗ bấm, nước bắn hai bên, chân đạp như bơi.
  vitTruot: { dai: 1.45, vao: 0.08, lam: (v, { t }, r) => {
    const h = giu(t, 0, 0.17, 0.08, 0.07), k = giu(t, 0.14, 1.06, 0.18, 0.2), q = t * 26; nhun(v, 1.1 * h + 0.9 * nay(t - 1.34, 14, 8)); v.g += 74 * k; v.dau -= 46 * k; v.dx += 14 * k; v.than -= 6 * k; v.aX -= 20 * k; v.bX -= 30 * k; v.aY += (14 + 22 * sin(q)) * k; v.bY += (14 - 22 * sin(q)) * k; v.aR += 64 * k; v.bR += 64 * k; tay(v, k, -70 + 24 * sin(t * 14), -10, -60 + 24 * sin(t * 14), -6); v.y += 6 * sin(t * 18) * k; r.mat = t < 0.3 ? 'gang' : 'cuoi';
  } },
  vitGo: don((v, { t }, r) => { const k = em(0, 0.08, t) * (1 - em(0.15, 0.3, t)), l = 1 - em(0.38, 0.55, t); v.than += (24 + 26 * k) * l; v.dau += (2 + 24 * k) * l; v.dx += 16 * k; v.hx -= (18 + 14 * k) * l; v.hy += (8 + 14 * k) * l; tay(v, l, -78 - 26 * k, -10, -52 - 26 * k, -8); r.mat = 'gang'; }),

  // Thú mỏ vịt: quay lưng, giơ cái đuôi dẹt lên rồi quật bẹp xuống, ngoái đầu nhìn.
  moDuoi: { dai: 1.4, vao: 0.08, lam: (v, { t }, r) => {
    const k = giu(t, 0.02, 1.02, 0.16, 0.2), d = danh(t, [0.44, 0.74], 0.09, 0.07, 0.13); v.duoi += (-34 + 104 * d) * k; v.cong += (-46 + 66 * d) * k; v.than += (6 + 22 * d) * k; v.hy += (4 + 16 * d) * k; v.hx += 16 * d * k; v.nx -= 1.1 * k; v.dau -= (7 + 6 * d) * k; v.aX += 22 * k; v.bX -= 18 * k; tay(v, k, 30 + 40 * d, 60, 60 + 40 * d, 40); v.dy += 10 * d;
    v.y -= 26 * giu(t, 0.52, 0.72, 0.09); r.mat = t < 0.5 ? 'gang' : 'cuoi'; r.xa = true; nhun(v, 0.6 * nay(t - 1.32, 14, 8));
  } },
  // Rón rén lại gần, cúi soi kính lúp, rồi bóng đèn bật sáng trên đầu.
  moSoi: { dai: 1.95, vao: 0.12, lam: (v, { t }, r) => {
    const k = giu(t, 0, 1.12, 0.32, 0.22), q = sin((t - 0.42) * 7) * giu(t, 0.44, 0.98, 0.1), a = giu(t, 1.08, 1.84, 0.16, 0.22), b = kep((t - 1.06) / 0.26);
    v.than += (26 + 4 * q) * k; v.dau += 4 * k; v.hy += 26 * k; v.hx += (-14 + 12 * q) * k; v.nx += 0.6 * k; v.ny += 0.8 * k; v.aX += 40 * k; v.bX -= 26 * k; tay(v, k, -28, 40, 70 + 5 * q, 28); v.duoi -= 12 * k;
    v.y -= 90 * 4 * b * (1 - b); tay(v, a, -20, 50, 158, 14); v.than -= 6 * a; v.dau -= 5 * a; nhun(v, 0.7 * nay(t - 1.32, 15, 8)); r.do = t < 1.06 ? 'kinh-to' : undefined; r.tren = t > 1.1 && t < 1.82 ? 'den' : undefined; r.mat = t < 1.06 ? 'thuong' : t < 1.24 ? 'ngac' : 'cuoi'; r.xa = true;
  } },
  moVay: don((v, { t }, r) => { const k = em(0, 0.08, t) * (1 - em(0.18, 0.34, t)), l = 1 - em(0.4, 0.55, t); v.duoi += (-34 + 104 * k) * l; v.cong += (-46 + 66 * k) * l; v.than += 22 * k; v.hy += 16 * k; v.hx += 16 * k; v.nx -= 1.1 * l; v.dau -= 9 * l; tay(v, l, 60, 60, 90, 40); r.mat = 'gang'; r.xa = true; }),

  // Chủ tịch capybara: bước tới, giơ con dấu, đóng cộp một cái, xoay nhẹ cho đều mực rồi gật gù.
  capyDau: { dai: 1.6, vao: 0.1, lam: (v, { t }, r) => {
    const l = giu(t, 0, 0.46, 0.26, 0.08), d = em(0.37, 0.46, t) * (1 - em(0.74, 0.94, t)), g = giu(t, 0.92, 1.56, 0.18, 0.22); if (t < 0.36) chay(v, t * 5.6, 60 * (1 - em(0.24, 0.36, t)), 40 * (1 - em(0.24, 0.36, t)));
    v.than += -12 * l + 24 * d; v.dau += 6 * l - 12 * d; v.hy += 22 * d; tay(v, l, 6, 60, 152, 26); tay(v, d, -30, 20, 52 + 3 * sin(t * 34) * giu(t, 0.5, 0.74, 0.06), 14); v.dy += 12 * nay(t - 0.46, 24, 9); v.tai += 12 * nay(t - 0.46); v.ny += 0.5 * d;
    tay(v, g, -18, -22, 40, 104); v.dau += 7 * max(0, sin((t - 0.95) * 13)) * g; r.do = t < 1.06 ? 'dau' : undefined; r.mot = true; r.mat = t < 0.4 ? 'thuong' : t < 0.56 ? 'gang' : t < 0.92 ? 'thuong' : 'cuoi'; r.xa = true;
  } },
  // Ký tên bằng bút máy, xong thì đẩy gọng kính.
  capyKy: { dai: 2, vao: 0.12, lam: (v, { t }, r) => {
    const k = giu(t, 0, 1.12, 0.3, 0.2), w = giu(t, 0.36, 0.92, 0.05, 0.1), a = giu(t, 1.08, 1.94, 0.2, 0.24); if (t < 0.32) chay(v, t * 5.6, 54 * (1 - em(0.2, 0.32, t)), 34 * (1 - em(0.2, 0.32, t)));
    v.than += 16 * k; v.hy += 16 * k; v.dau += 4 * k + 1.5 * sin(t * 16) * w; v.ny += 0.8 * k; v.nx += 0.4 * k; tay(v, k, -26, -30, 58 + 6 * sin(t * 25) * w, 30 + 9 * sin(t * 25 + 1.3) * w);
    tay(v, a, 128, 90, 26, 60); v.dau -= 7 * a; v.than -= 5 * a; v.ny -= 0.4 * a; r.do = t < 1.1 ? 'but' : undefined; r.mot = true; r.mat = t < 1.1 ? 'thuong' : 'cuoi'; r.xa = true;
  } },
  capyGo: don((v, { t }, r) => { const k = em(0, 0.08, t) * (1 - em(0.18, 0.34, t)); v.than += 24 * k; v.dau -= 12 * k; v.hy += 22 * k; tay(v, 1 - em(0.42, 0.55, t), -30, 20, 120 - 68 * k, 14); r.do = 'dau'; r.mot = true; r.mat = 'gang'; r.xa = true; }),
};

/** Bạn nhấn giữ một nút. */
export const AN: Record<string, Lam> = {
  // Nhào bột bằng hai tay.
  'meo-mun': (v, { t }, r) => { const q = sin(t * 8), a = max(0, q), b = max(0, -q); v.hy += 30; v.than += 20 + 2 * q; v.dau -= 6; v.dx += 5 * q; tay(v, 1, 46 + 22 * a, 30 - 24 * a, 56 + 22 * b, 30 - 24 * b); v.duoi += 16 * sin(t * 4); v.ny += 0.6; r.mat = t > 0.7 ? 'cuoi' : 'thuong'; r.xa = true; },
  // Gõ chân sốt ruột.
  tho: (v, { t }, r) => { const g = abs(sin(t * 11)); v.bX += 30; v.bR += 22 * g; v.bY -= 20 * g; v.tai += 7 * g; tay(v, 1, -34, -58, 34, 96); v.dau += 2 * g; v.nx += 0.4; r.mat = 'gang'; },
  // Lơ lửng, lửa phản lực đẩy người ép xuống.
  hamster: (v, { t }, r) => { v.y -= 70 + 12 * sin(t * 5); v.g += 4 * sin(t * 3.4); v.than += 10; tay(v, 1, 40, 8, 56, 8); v.aY -= 20; v.bY -= 34; v.aR += 24; v.bR += 14; r.lua = 0.8; r.mat = 'gang'; r.xa = true; },
  // Ngồi ấp như ấp trứng.
  vit: (v, { t }, r) => { const h = sin(t * 5); v.hy += 58 + 4 * h; v.aX += 34; v.bX += 20; v.aY -= 8; v.bY -= 8; tay(v, 1, -26 - 5 * h, 6, 22 + 5 * h, 4); v.dy += 5 * h; v.hx += 6 * sin(t * 9) * (1 - em(0.5, 0.9, t)); v.sx *= 1.03 + 0.012 * h; r.mat = t > 0.5 ? 'nham' : 'cuoi'; },
  // Tựa vào, tay chống cằm suy luận.
  'mo-vit': (v, { t }, r) => { const h = sin(t * 2.6); v.than += 9 + h; v.dau += 7 + 2 * h; v.hy += 12; tay(v, 1, 30, 96, 112, 78); v.duoi += (26 * max(0, sin(t * 7)) - 14); v.cong -= 14; v.nx += 0.5 * sin(t * 1.4); r.xa = true; },
  // Đè con dấu thật chặt.
  capybara: (v, { t }, r) => { nhun(v, 0.5 + 0.2 * nay(t)); v.than += 22; v.dau -= 10; tay(v, 1, 40, 10, 54, 12); v.x += t > 0.45 ? 1.6 * sin(t * 40) : 0; r.do = 'dau'; r.mot = true; r.mat = 'gang'; r.xa = true; },
};

/** Vịt đập cánh, dùng cả lúc kéo tệp đi lẫn lúc đứng giằng. */
const canh = (v: Parameters<Lam>[0], t: number, n: number, A: number): void => { const f = sin(t * n); tay(v, 1, -92 - A * f, -12, 96 + A * f, 12); v.hy -= 7 * f; };
/** Mang tệp lúc đang đi. t là nhịp bước, giay là đồng hồ. Người được xoay thêm và bám vào tệp ở keo.ts. */
export const MANG: Record<string, Lam> = {
  // Lộn ngược, đuôi móc vào đáy tệp, đu như khỉ.
  'meo-mun': (v, { giay: s, nhanh }, r) => { const k = kep(nhanh / 800), q = s * 6; v.duoi += 106 + 4 * sin(q * 0.5); v.cong += 96; tay(v, 1, -104 - 16 * sin(q), -22, 118 + 16 * sin(q + 1), 20); v.aX += 26; v.aY -= 56 + 12 * sin(q); v.aR -= 30; v.bX += 36; v.bY -= 46 - 12 * sin(q); v.bR -= 26; v.dau += 6 * sin(q * 0.6); v.tai += 6; r.mat = k > 0.75 ? 'ngac' : 'cuoi'; r.xa = true; },
  // Nhảy tung tăng phía trước, kéo xe cà rốt chở tệp.
  tho: (v, c, r) => { NEP.chay!.tho!(v, c, r); v.than += 5; tay(v, 0.6, -30, -30, 30, 90); r.mat = 'cuoi'; },
  // Bay phản lực phía trước, kéo tệp bằng dây cứu hộ.
  hamster: (v, { giay: s }, r) => { tay(v, 1, -30 + 5 * sin(s * 5), -12, 146 + 3 * sin(s * 7), 8); v.dau -= 12; v.aX -= 20; v.bX -= 26; v.aY += 14 + 8 * sin(s * 9); v.bY += 4 - 8 * sin(s * 9); v.aR += 52; v.bR += 48; v.hy -= 12; r.lua = 1; r.mat = 'gang'; r.xa = true; },
  // Mỏ cặp góc tệp, đập cánh bay theo.
  vit: (v, { giay: s }, r) => { canh(v, s, 27, 40); v.than += 20; v.dau -= 8; v.hx -= 12; v.aX -= 44 + 10 * sin(s * 13); v.bX -= 40 - 10 * sin(s * 13); v.aY += 8; v.bY += 4; v.aR += 58; v.bR += 54; r.mat = 'gang'; r.xa = true; },
  // Đứng trên tệp như lướt ván, một tay cầm kính lúp ngó đường.
  'mo-vit': (v, { giay: s, nhanh }, r) => { const k = kep(nhanh / 800), h = sin(s * 5); v.hy += 28 + 12 * k + 3 * h; v.aX -= 62; v.bX += 66; v.than += 6 + 12 * k; v.dau -= 5 + 6 * k; tay(v, 1, -76 + 9 * h, -16, 72, 58); v.duoi -= 14 + 14 * k - 6 * h; v.tai -= 8 * k; v.nx += 0.5; r.do = 'kinh-to'; r.mat = k > 0.6 ? 'gang' : 'thuong'; r.xa = true; },
  // Đội tệp trên đầu, tay chắp sau lưng, bước khoan thai.
  capybara: (v, { t: p }, r) => { chay(v, p, 52, 30); v.y *= 0.4; tay(v, 1, -34, -26, -22, -30); v.than -= 3; v.dau += 2 + 1.4 * sin(p * PI); r.mat = 'nham'; r.xa = false; },
};
/** Vẫn đang giữ tệp nhưng tay bạn dừng lại. */
export const OM: Record<string, Lam> = {
  'meo-mun': (v, c, r) => { const s = c.giay; MANG['meo-mun']!(v, { ...c, nhanh: 0 }, r); tay(v, 0.75, 40, 84, 54, 80); v.dau += 5 * sin(s * 1.6); r.mat = sin(s * 0.7) > 0.3 ? 'nham' : 'thuong'; },
  // Dừng thì quay lại ngó xe, vỗ thành xe cho tệp ngồi ngay ngắn.
  tho: (v, { giay: s }, r) => { const q = s % 3.4, k = giu(q, 0.3, 1.5, 0.16), d = abs(sin(q * 11)) * k, n = giu(q, 1.8, 3.1, 0.2); v.hy += 8 + 3 * sin(s * 2.2) + 10 * k; v.than += 5 + 13 * k; v.dau -= 7 * k - 8 * n; v.ny += 0.5 * k; tay(v, 1, 30, 98, 44, 94); tay(v, k, -20, -30, 66 + 16 * d, 14); v.tai += 9 * sin(q * 9) * n; v.bR -= 16 * abs(sin(q * 8)) * n; r.mat = n > 0.4 ? 'cuoi' : 'thuong'; r.xa = true; },
  hamster: (v, { giay: s }, r) => { tay(v, 1, -64 + 12 * sin(s * 2), -20, 74 - 12 * sin(s * 2 + 1), 26); v.aX -= 26; v.aY -= 14 + 8 * sin(s * 2.2); v.aR += 26; v.bX += 26; v.bY -= 40 - 8 * sin(s * 2.2); v.bR -= 14; r.lua = 0.35 + 0.15 * sin(s * 3); r.mat = 'thuong'; r.xa = true; },
  vit: (v, { giay: s }, r) => { const k = 0.5 + 0.5 * sin(s * 5); canh(v, s, 15, 26); v.than += 12 - 8 * k; v.hx -= 16 * k; v.dau -= 6 - 5 * k; v.aX -= 10; v.bX += 6; v.aY += 26 + 10 * sin(s * 6); v.bY += 22 - 10 * sin(s * 6); v.aR += 30; v.bR += 26; r.mat = 'gang'; r.xa = true; },
  'mo-vit': (v, { giay: s }, r) => { const h = sin(s * 1.8); v.hy += 62 + 2 * h; v.aX += 176; v.aR -= 48 + 9 * sin(s * 3.4); v.aY += 14; v.bX += 150; v.bR -= 44 - 9 * sin(s * 3.4); v.bY += 6; v.dy += 3 * h; tay(v, 1, 10, 44, 74, 60); v.nx += 0.6 * sin(s * 0.8); v.dau += 4 * sin(s * 0.8); v.duoi += 9 * sin(s * 1.4); r.do = 'kinh-to'; r.xa = true; r.chan = true; },
  capybara: (v, { giay: s }, r) => { const h = sin(s * 1.8); v.hy += 3 + 3 * h; tay(v, 1, -34, -26, -22, -30); v.tai += 7 * max(0, sin(s * 2.6)) ** 6; r.mat = 'nham'; r.xa = false; },
};
/** Thả tệp xong. */
export const THA: Record<string, Lam> = {
  // Liếm tay rửa mặt.
  'meo-mun': (v, { t }, r) => { const k = giu(t, 0, 1.5, 0.22, 0.26), q = sin(t * 15); v.hy += 24 * k; tay(v, k, 104 + 9 * q, 86 - 7 * q, 26, 60); v.dau += (9 + 4 * q) * k; v.dy += 5 * q * k; v.duoi += 14 * sin(t * 6) * k; r.mat = k > 0.4 ? 'nham' : 'thuong'; },
  // Bật nhảy xoắn người, tai quất.
  tho: (v, { t }, r) => { const a = kep((t - 0.14) / 0.42), b = kep((t - 0.72) / 0.42), h = 4 * a * (1 - a), g = 4 * b * (1 - b), m = giu(t, 0.1, 1.36, 0.14, 0.2); nhun(v, giu(t, 0, 0.18, 0.1, 0.06) + giu(t, 0.56, 0.75, 0.08, 0.05) + 0.9 * nay(t - 1.14, 14, 7)); v.y -= 190 * h + 230 * g; v.g += 20 * h - 22 * g; v.than += 10 * h - 12 * g; v.aX -= 90 * h - 60 * g; v.bX -= 90 * h - 80 * g; v.aY -= 60 * h + 70 * g; v.bY -= 60 * h + 40 * g; v.aR += 46 * h - 20 * g; v.bR += 46 * h - 20 * g; v.tai -= 26 * h + 26 * g; tay(v, m, -80, -30, 92, 34); r.mat = 'cuoi'; r.xa = true; },
  // Đáp xuống bằng phản lực rồi chào.
  hamster: (v, { t }, r) => { const h = 1 - em(0, 0.5, t), c = giu(t, 0.42, 1.46, 0.2, 0.24); v.y -= 150 * h * em(0, 0.12, t); r.lua = h; nhun(v, 0.9 * nay(t - 0.5, 14, 7)); tay(v, h, -60, -20, 70, 20); tay(v, c, -6, 8, 116, 98); v.than -= 5 * c; v.dau -= 4 * c; r.mat = 'cuoi'; r.xa = true; },
  // Rũ lông từ đầu tới đuôi.
  vit: (v, { t }, r) => { const k = giu(t, 0.05, 0.86, 0.12, 0.3), q = t * 44, m = giu(t, 0.84, 1.48, 0.16, 0.22); v.dau += 13 * sin(q) * k; v.than += 5 * sin(q - 0.9) * k; v.hx += 9 * sin(q - 1.7) * k; v.nx += 0.6 * sin(q) * k; tay(v, k, -50 + 14 * sin(q * 0.5), -14, 60 - 14 * sin(q * 0.5), 14); tay(v, m, -100 + 10 * sin(t * 18), -20, 110 - 10 * sin(t * 18), 20); v.hy += 8 * abs(sin(t * 12)) * m; r.mat = k > 0.5 ? 'nham' : 'cuoi'; r.xa = true; },
  // Phủi tay, chỉ thẳng: vụ án khép lại.
  'mo-vit': (v, { t }, r) => { const a = giu(t, 0, 0.66, 0.16, 0.16), q = sin(t * 22), b = giu(t, 0.6, 1.48, 0.14, 0.24); tay(v, a, 52 + 12 * q, 62, 66 - 12 * q, 56); tay(v, b, -20, 60, 98 + 2 * sin(t * 14), 3); v.than += 9 * b; v.hx += 10 * b; v.aX += 30 * b; v.dau -= 5 * b; v.duoi -= 18 * b; r.mat = t > 0.6 ? 'cuoi' : 'thuong'; r.xa = true; },
  // Vỗ tay nhè nhẹ rồi gật đầu hài lòng.
  capybara: (v, { t }, r) => { const k = giu(t, 0, 1.46, 0.22, 0.26), q = abs(sin(t * 10)); tay(v, k, 62 + 14 * q, 66, 80 - 14 * q, 56); v.dau += 7 * max(0, sin((t - 0.2) * 6.5)) * k; v.hy += 6 * k; r.mat = 'cuoi'; r.xa = true; },
};
void cos;
