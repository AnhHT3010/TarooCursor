/** Nếp riêng của từng con ở những việc hằng ngày: chạy, sao chép, gõ phím, cuộn trang, ngáp, ngồi, ngủ, được vuốt, giật mình, chóng mặt, kéo cửa sổ...
 *  Mỗi cột (một việc) thì sáu con làm sáu kiểu. Con nào không ghi thì dùng dáng chung ở dong-tac.ts. */
import { abs, chay, co, cos, em, exp, giu, kep, max, min, nay, nhun, PI, quaDa, sin, tay, type Lam, type The2, type Vat } from './co-ban';

const thoNhe = (v: The2, s: number, n = 1.8): number => { const h = sin(s * n); v.dy += 3 * sin(s * n - 0.5); return h; };
/** Ngồi bệt, hai chân duỗi ra trước. */
const bet = (v: The2, k = 1): void => { v.hy += 62 * k; v.aX += 192 * k; v.aR -= 70 * k; v.aY -= 24 * k; v.bX += 166 * k; v.bR -= 66 * k; v.bY -= 34 * k; };
/** Cây ô bung sau đầu, cán nằm trong tay giơ cao. */
const O = (x: number, y: number): Vat => ({ m: 'o', x, y, kx: 1.5, sau: true });
/** Món rỗng ruột: người lọt vào giữa, thành trước đè lên người. */
const long = (w: Vat, tu: number): Vat[] => [{ ...w, sau: true }, { ...w, tu }];
/** Nằm rạp, chân gập dưới bụng. */
const rap = (v: The2, k = 1): void => { v.hy += 74 * k; v.aX += 26 * k; v.bX += 40 * k; v.aY -= 4 * k; v.bY -= 10 * k; };

export const NEP: Record<string, Record<string, Lam>> = {
  /* ---------- Chạy ---------- */
  chay: {
    // Bật nhảy hai chân, tai vẫy theo nhịp.
    tho: (v, { t: p, nhanh }) => { const k = kep(nhanh / 900), q = (p * 0.62) % 1, b = kep((q - 0.16) / 0.7), h = 4 * b * (1 - b), dap = q < 0.16 ? 1 - q / 0.16 : q > 0.86 ? (q - 0.86) / 0.14 : 0, w = cos(b * PI) * (q > 0.16 && q < 0.86 ? 1 : 0), d = q < 0.16 ? 1 - 2 * (q / 0.16) : q > 0.86 ? 1 : 0; nhun(v, 0.95 * dap); v.y -= (120 + 70 * k) * h; v.than += 14 + 10 * k; v.g -= 8 * w; const X = q > 0.16 && q < 0.86 ? -w * 96 : d * 96; v.aX += X; v.bX += X + 26; v.aY -= 52 * h; v.bY -= 60 * h; v.aR += 40 * max(0, w) * h * 2; v.bR += 34 * max(0, w) * h * 2; tay(v, 1, 26 - 34 * w, 92, 40 - 34 * w, 88); v.tai -= 16 + 14 * w * 1.4; v.dau -= 8 - 4 * w; },
    // Lạch bạch: lắc mông hai bên, cánh xoè giữ thăng bằng.
    vit: (v, { t: p, nhanh }) => { const q = p * PI, k = kep(nhanh / 900); chay(v, p, 66 + 34 * k, 48 + 20 * k); v.g += 7.5 * sin(q); v.hx += 14 * sin(q); v.than += 5 + 8 * k; v.dau -= 5 * sin(q) + 3; v.duoi += 12 * sin(2 * q); tay(v, 1, -46 - 16 * sin(2 * q) - 20 * k, -12, 52 + 16 * sin(2 * q) + 14 * k, 14); v.tai -= 6 + 10 * k; },
    // Lạch cạch bước ngắn trong bộ đồ phồng, chạy nhanh thì bật lửa phản lực lướt đi.
    hamster: (v, { t: p, nhanh, giay: s }, r) => { const q = p * PI, k = kep((nhanh - 420) / 380), n = 1 - k; const w = { ...v }; chay(w, p * 1.25, 74, 58); for (const c of ['aX', 'aY', 'aR', 'bX', 'bY', 'bR', 'y', 'hy', 'than', 'g', 'dy', 'dau'] as const) v[c] += (w[c] - v[c]) * n; v.y -= (64 + 9 * sin(s * 7)) * k; v.than += 7 + 24 * k; v.dau -= 4 + 14 * k; v.aX -= 46 * k; v.bX -= 28 * k; v.aY -= 10 * k; v.bY -= 18 * k; v.aR += 46 * k; v.bR += 40 * k; tay(v, 1, (10 - 44 * cos(q)) * n - 62 * k, 74 * n - 8 * k, (10 + 44 * cos(q)) * n + 118 * k, 74 * n + 8 * k); r.lua = k > 0.05 ? k : undefined; r.xa = k > 0.5; },
    // Chủ tịch sải bước khoan thai, tay đánh nhẹ, đầu gần như đứng yên để quả yuzu không rơi.
    capybara: (v, { t: p, nhanh }) => { const q = p * PI, k = kep(nhanh / 900); chay(v, p, 82 + 40 * k, 44 + 34 * k); v.y *= 0.55; v.g *= 0.4; v.than += 2 + 9 * k; v.dau -= 2 + 6 * k; tay(v, 1, 2 - 34 * cos(q), 22 + 46 * k, 4 + 34 * cos(q), 22 + 46 * k); v.tai *= 0.4; },
  },
  /* ---------- Sao chép ---------- */
  chup: {
    // Mèo thấy giấy mới là nhảy tọt vào hộp, thò đầu lên khoe tờ giấy.
    'meo-mun': (v, { t }, r) => { const h = giu(t, 0, 0.16, 0.08, 0.06), b = kep((t - 0.12) / 0.34), k = giu(t, 0.2, 1.52, 0.2, 0.18), n = quaDa(0.62, 0.86, t) * (1 - em(1.36, 1.56, t)), q = giu(t, 0.04, 1.58, 0.12, 0.12); nhun(v, 1.1 * h); v.y -= 210 * 4 * b * (1 - b); v.hy += 60 * k - 16 * n; v.y -= 20 * k; co(v, 0.7 * giu(t, 0.12, 0.5, 0.08)); tay(v, k, 40, 100, 52, 98); tay(v, n, 20, 100, 150, 14); v.dau += 5 * sin(t * 9) * n; v.tai -= 10 * k; v.duoi += 20 * sin(t * 6); r.vat = long({ m: 'hop', x: 30, y: 30 + 30 * (1 - q) - v.y, kx: 0.94 * q, ky: 0.92 * q * (1 + 0.12 * nay(t - 0.46, 18, 8)) }, 0.44); r.do = t > 0.6 && t < 1.5 ? 'giay' : undefined; r.mot = true; r.mat = t < 0.6 ? 'gang' : 'cuoi'; r.xa = true; },
    // Một củ cà rốt, tách phắt thành hai củ y hệt.
    tho: (v, { t }, r) => { const k = giu(t, 0, 1.6, 0.2, 0.24), a = quaDa(0.5, 0.7, t), f = sin(t * 13) * giu(t, 0.72, 1.36, 0.1); tay(v, k, 40 - 116 * a - 6 * f, 78 - 86 * a, 62 + 52 * a + 6 * f, 74 - 62 * a); v.hy += 10 * giu(t, 0.2, 0.54, 0.16, 0.06); v.y -= 46 * abs(sin((t - 0.7) * 9)) * giu(t, 0.7, 1.36, 0.06, 0.1); v.tai -= 8 - 18 * nay(t - 0.66, 14, 6); v.dau += 5 * f; const y = -330, q = giu(t, 0.06, 1.54, 0.1), X = 250 * a; r.vat = q > 0.02 ? [{ m: 'ca-rot', x: 70 + X * 0.95, y: y - 66 * a - 8 * f, g: -38 + 10 * f, kx: q }, ...(a > 0.02 ? [{ m: 'ca-rot', x: 70 - X * 1.35, y: y - 66 * a + 8 * f, g: -128 - 10 * f, kx: q }] : [])] : []; r.mat = t < 0.52 ? 'gang' : 'cuoi'; r.xa = true; },
    // Cuộn tờ giấy, nhét gọn vào ba lô phi hành.
    hamster: (v, { t }, r) => { const k = giu(t, 0, 0.62, 0.18, 0.1), n = giu(t, 0.56, 1.1, 0.14, 0.2), c = giu(t, 1.06, 1.58, 0.14, 0.2), q = em(0.56, 0.82, t); tay(v, k, 40, 84, 70, 66); tay(v, n, -112, -30, 40, 60); tay(v, c, -6, 8, 116, 98); v.than += 6 * k - 8 * n; v.nx -= 0.8 * n; v.dau -= 7 * n; v.hy += 12 * n; nhun(v, 0.6 * nay(t - 0.84, 18, 8)); const z = giu(t, 0.04, 0.92, 0.12, 0.12); r.vat = z > 0.02 ? [{ m: 'giay', x: 150 - 330 * q, y: -330 - 4 * 170 * q * (1 - q) - 40 * q, g: -8 - 80 * q, kx: z * (1 - 0.35 * q), sau: q > 0.6 }] : []; r.mat = t < 1 ? 'thuong' : 'cuoi'; r.xa = true; },
    // Rặn một cái, đẻ ra quả trứng.
    vit: (v, { t }, r) => { const k = giu(t, 0.02, 0.66, 0.2, 0.06), h = kep((t - 0.62) / 0.34), n = 4 * h * (1 - h), m = giu(t, 0.94, 1.56, 0.12, 0.2); v.hy += 56 * k; v.aX += 30 * k; v.bX += 18 * k; v.x += 2.4 * sin(t * 60) * giu(t, 0.24, 0.62, 0.1, 0.04); tay(v, k, -30, 6, 28, 6); v.sx *= 1 + 0.06 * k; v.y -= 170 * n; v.hx += 60 * em(0.62, 0.94, t) * (1 - em(1.36, 1.6, t)); tay(v, max(n, 0.9 * m), -100 - 20 * sin(t * 26), -14, 104 + 20 * sin(t * 26), 14); v.dau += 12 * m; v.nx -= 0.9 * m; nhun(v, 0.8 * nay(t - 0.96, 15, 8)); const z = t > 0.64 ? 1 - em(1.4, 1.6, t) : 0; r.vat = z > 0.02 ? [{ m: 'trung', x: -150, y: 6, g: 9 * nay(t - 0.7, 12, 3), kx: z * quaDa(0.62, 0.78, t) }] : []; r.mat = t < 0.62 ? 'gang' : t < 0.9 ? 'ngac' : 'cuoi'; r.xa = true; },
    // Lấy sổ tay ra ghi lời khai.
    'mo-vit': (v, { t }, r) => { const k = giu(t, 0, 1.6, 0.22, 0.24), w = giu(t, 0.3, 1.2, 0.08), a = giu(t, 1.14, 1.5, 0.1, 0.14); tay(v, k, 30, 92, 66 + 4 * sin(t * 30) * w, 66 + 8 * sin(t * 30 + 1.2) * w); v.dau += 8 * k - 14 * a + 2 * sin(t * 15) * w; v.ny += 0.7 * k - 1.2 * a; v.nx += 0.3 * sin(t * 15) * w; v.than += 5 * k; r.vat = k > 0.05 ? [{ m: 'so', x: 214, y: -236, g: -8, kx: 1.3 * k }] : []; r.do = k > 0.5 ? 'but' : undefined; r.mot = true; r.mat = a > 0.5 ? 'cuoi' : 'thuong'; r.xa = true; },
    // Giơ văn bản đã đóng dấu, gật gù phê duyệt.
    capybara: (v, { t }, r) => { const k = giu(t, 0, 1.6, 0.24, 0.26), a = giu(t, 0.62, 1.42, 0.14, 0.18); tay(v, k, 26, 84, 66 + 6 * a, 34); v.ny += 0.7 * k - 0.9 * a; v.dau += 5 * k * (1 - a) + 7 * max(0, sin((t - 0.66) * 13)) * a; v.than -= 5 * a; r.do = t > 0.1 && t < 1.5 ? 'giay' : undefined; r.mat = a > 0.5 ? 'cuoi' : 'thuong'; r.xa = true; },
  },
  /* ---------- Gõ phím ---------- */
  go: {
    // Mèo giẫm lên bàn phím bằng hai chân trước, đuôi ngoe nguẩy.
    'meo-mun': (v, { giay: s }, r) => { const a = max(0, sin(s * 11)), b = max(0, -sin(s * 11)); v.hy += 62; v.than += 34 + 2 * sin(s * 11); v.dau -= 16; v.hx -= 50; v.nx += 0.3 * sin(s * 2); tay(v, 1, 26 + 30 * a, 12, 40 + 30 * b, 10); v.duoi += 26 * sin(s * 3.4); r.vat = [{ m: 'laptop', x: 250, y: 6, kx: 1.3 }]; r.mat = sin(s * 0.9) > 0.5 ? 'cuoi' : 'thuong'; r.xa = true; },
    // Thỏ gõ trống theo từng phím.
    tho: (v, { giay: s }, r) => { const a = max(0, sin(s * 17)), b = max(0, -sin(s * 17)), h = abs(sin(s * 8.5)); v.hy += 8 + 6 * h; v.than += 8; v.dau += 7 * sin(s * 8.5); v.dy += 6 * h; tay(v, 1, 34 + 52 * a, 48, 42 + 52 * b, 44); v.tai += 9 * sin(s * 17 - 1); v.bR -= 14 * h; r.vat = [{ m: 'trong', x: 172, y: 4, kx: 1 + 0.02 * a, ky: 1 - 0.05 * max(a, b) }]; r.mat = 'cuoi'; r.xa = true; },
    // Phi hành gia bấm bảng điều khiển, một tay giữ cần lái.
    hamster: (v, { giay: s }, r) => { const a = max(0, sin(s * 15)), c = sin(s * 2.2); v.hy += 10; v.than += 9; v.dau += 3 + 3 * c; v.nx += 0.6 * c; tay(v, 1, 46 + 16 * a, 34, 70 + 7 * c, 14); r.vat = [{ m: 'ban-dieu-khien', x: 280, y: 6, ky: 1 - 0.02 * a }]; r.mat = 'gang'; r.xa = true; },
    // Vịt gõ bằng mỏ, mổ từng phím một.
    vit: (v, { giay: s }, r) => { const d = max(0, sin(s * 13)) ** 1.4; v.than += 20 + 30 * d; v.dau += 4 + 30 * d; v.dx += 14 * d; v.hx -= 40 + 12 * d; v.hy += 14 + 54 * d; v.aX += 18; v.bX -= 10; tay(v, 1, -72 - 24 * d, -10, -48 - 24 * d, -8); v.duoi += 9 * d; r.vat = [{ m: 'may-tinh', x: 440, y: 6, kx: 1.15, sau: true }]; r.mat = 'gang'; },
    // Thám tử gõ báo cáo bằng máy chữ, cuối dòng thì đẩy trục.
    'mo-vit': (v, { giay: s }, r) => { const c = s % 2.1, z = giu(c, 1.66, 2.06, 0.1, 0.14), a = max(0, sin(s * 18)) * (1 - z), b = max(0, -sin(s * 18)) * (1 - z); v.hy += 30; v.than += 16; v.dau += 2; v.hx -= 16; v.ny += 0.6; v.nx += -0.4 + 0.45 * min(1, c / 1.6); tay(v, 1, 26 + 18 * a, 24, 44 + 18 * b, 22); tay(v, z, 26, 24, 82, -4); r.vat = [{ m: 'may-chu', x: 292, y: 6, kx: 1.22, ky: 1.22 - 0.025 * max(a, b) }]; r.mat = 'thuong'; r.xa = true; },
    // Chủ tịch ngồi ghế xoay gõ máy tính trên bàn, lâu lâu dừng tay nhấp ngụm trà.
    capybara: (v, { giay: s }, r) => { const c = s % 4.2, u = giu(c, 2.2, 3.6, 0.4, 0.4), a = max(0, sin(s * 11)) * (1 - u), b = max(0, -sin(s * 11)) * (1 - u); v.y -= 118; v.hy += 34; v.aX += 142; v.aR -= 20; v.aY += 50; v.bX += 118; v.bR -= 14; v.bY += 40; v.than -= 5 + 4 * u; v.dau += 4 - 12 * u; v.ny += 0.5 - 0.8 * u; tay(v, 1, 62 + 15 * a, 26, 70 + 14 * b + 16 * u, 22 + 66 * u); r.vat = [{ m: 'ghe', x: -40, y: 2, sau: true, kx: 0.94 }, { m: 'ban-lam', x: 262, y: 6 }]; r.do = u > 0.3 ? 'tra' : undefined; r.mot = true; r.mat = u > 0.5 ? 'nham' : 'thuong'; r.xa = true; r.chan = true; },
  },
  /* ---------- Cuộn trang ---------- */
  lan: {
    // Đẩy cuộn len lăn dưới tay.
    'meo-mun': (v, { lan: q = 0 }, r) => { const a = q * 2 * PI; v.hy += 24; v.than += 22 + 3 * sin(a * 2); v.dau -= 13; v.hx -= 30; v.aX -= 30 - 16 * sin(a); v.bX -= 6 + 16 * sin(a); v.aY -= 20 * max(0, cos(a)); v.bY -= 20 * max(0, -cos(a)); tay(v, 1, 66 + 13 * sin(a * 2), 12, 78 - 13 * sin(a * 2), 10); v.duoi += 20 * sin(a); r.vat = [{ m: 'len', x: 268, y: -160, g: q * 360 }]; r.mat = 'cuoi'; r.xa = true; },
    // Chạy trong bánh xe quay.
    hamster: (v, { lan: q = 0 }, r) => { const p = q * 7; chay(v, p, 92, 66); v.y -= 40; v.than += 14; v.dau -= 8; const w = p * PI; tay(v, 1, 8 - 48 * cos(w), 78, 8 + 48 * cos(w), 78); r.vat = [{ m: 'long', x: 0, y: -500, g: q * 360, sau: true, kx: 1 }]; r.mat = 'gang'; },
    // Ngồi phao bơi, dập dềnh theo trang.
    vit: (v, { lan: q = 0, giay: s }, r) => { const a = q * 2 * PI, h = sin(a * 1.5 + s * 3); v.y -= 30 + 26 * h; v.g += 9 * cos(a * 1.5 + s * 3); v.hy += 46; v.aY -= 40 + 14 * sin(a * 4); v.bY -= 40 - 14 * sin(a * 4); v.aX += 20 * sin(a * 4); v.bX -= 20 * sin(a * 4); tay(v, 1, -58 + 34 * sin(a * 4), -10, 66 + 34 * sin(a * 4), 10); v.dau -= 6 * h; r.vat = long({ m: 'phao-boi', x: 6, y: -92, kx: 1.02 }, 0.56); r.mat = 'cuoi'; r.xa = true; },
    // Bung ô, lơ lửng lên xuống.
    'mo-vit': (v, { lan: q = 0, giay: s }, r) => { const a = q * 2 * PI, h = sin(a + s * 1.6); v.y -= 110 + 50 * h; v.g += 8 * cos(a + s * 1.6); v.aX -= 22 - 12 * sin(s * 5); v.bX += 14 - 12 * sin(s * 5); v.aY += 18; v.bY += 8; v.aR += 26; v.bR += 22; v.dau -= 6; v.ny -= 0.5; tay(v, 1, -34 - 8 * h, -20, 158, 4); v.duoi += 10 * h; r.vat = [O(196, -560)]; r.mat = 'cuoi'; r.xa = true; },
    // Trượt ghế văn phòng, giơ hai chân.
    capybara: (v, { lan: q = 0, giay: s }, r) => { const a = q * 2 * PI, k = sin(a); v.y -= 118; v.x += 46 * k; v.g -= 6 * cos(a); v.hy += 34; v.aX += 196 + 8 * sin(s * 9); v.aR -= 66; v.aY -= 40; v.bX += 172 - 8 * sin(s * 9); v.bR -= 62; v.bY -= 54; v.than -= 11; v.dau += 6; tay(v, 1, 40, 34, 56, 30); r.vat = [{ m: 'ghe', x: -40, y: 118 - 116, sau: true, kx: 0.94 }]; r.mat = 'nham'; r.chan = true; r.xa = true; },
  },
  /* ---------- Rảnh tay một lúc ---------- */
  gai: {
    // Liếm tay rồi vuốt tai.
    'meo-mun': (v, { t }, r) => { const k = giu(t, 0.05, 2.9, 0.3), a = giu(t, 0.3, 1.5, 0.16), b = giu(t, 1.5, 2.8, 0.2), q = sin(t * 13); v.hy += 40 * k; v.aX += 26 * k; v.bX += 30 * k; tay(v, k, 8, 30, 96, 92); v.vF += (6 * q) * a + (38 + 20 * q) * b; v.kF += -22 * b; v.dau += (10 + 4 * q) * a + (14 + 3 * q) * b; v.dy += 5 * q * a; v.duoi += 12 * sin(t * 3); r.mat = k > 0.4 ? 'nham' : 'thuong'; r.xa = true; },
    // Dựng tai nghe ngóng, chun mũi.
    tho: (v, { t }, r) => { const k = giu(t, 0.05, 2.9, 0.24), a = giu(t, 0.2, 1.3, 0.16), b = giu(t, 1.3, 2.5, 0.16); v.hy -= 20 * k; v.dy -= 16 * k; tay(v, k, 32, 104, 44, 100); v.nx += -1 * a + 1 * b; v.dau += -7 * a + 8 * b; v.tai += (-20 * a + 20 * b) + 3 * sin(t * 30) * giu(t, 0.6, 0.9, 0.06) + 3 * sin(t * 30) * giu(t, 1.8, 2.1, 0.06); v.ny += 0.16 * sin(t * 26) * k; r.mat = 'thuong'; },
    // Lơ lửng lộn chậm một vòng.
    hamster: (v, { t }, r) => { const k = giu(t, 0.05, 2.9, 0.5, 0.45); v.y -= (170 + 16 * sin(t * 4)) * k; v.g += 360 * em(0.5, 2.5, t); tay(v, k, -78 + 10 * sin(t * 3), -20, 88 - 10 * sin(t * 3), 20); v.aX -= 34 * k; v.bX += 34 * k; v.aY -= 20 * k; v.bY -= 40 * k; v.aR += 26 * k; v.bR -= 16 * k; nhun(v, 0.8 * nay(t - 2.88, 14, 8)); r.mat = k > 0.5 ? 'cuoi' : 'thuong'; r.xa = true; },
    // Rỉa lông cánh.
    vit: (v, { t }, r) => { const k = giu(t, 0.05, 2.9, 0.34), q = sin(t * 19) * giu(t, 0.5, 2.5, 0.2); v.dau += (26 + 5 * q) * k; v.nx -= 0.5 * k; v.ny += 0.7 * k; v.dx -= 12 * k; v.dy += (14 + 6 * q) * k; tay(v, k, 14, 20, 104 + 4 * q, 44); v.duoi += 14 * q; v.than -= 4 * k; r.mat = k > 0.4 ? 'nham' : 'thuong'; r.xa = true; },
    // Lia kính lúp soi dấu chân dưới đất.
    'mo-vit': (v, { t }, r) => { const k = giu(t, 0.05, 2.9, 0.3), q = sin((t - 0.3) * 3.4) * k; chay(v, t * 2.2, 26 * k, 16 * k); v.than += (26 + 3 * q) * k; v.hy += 26 * k; v.hx += 20 * q; v.dau += 6 * k; v.nx += 0.5 * k; v.ny += 0.9 * k; tay(v, k, -36, -30, 58 + 8 * q, 26); v.duoi -= 10 * k; r.do = 'kinh-to'; r.mat = 'thuong'; r.xa = true; },
    // Nhấp ngụm trà, thở ra khoan khoái.
    capybara: (v, { t }, r) => { const k = giu(t, 0.05, 2.9, 0.3), u = giu(t, 0.6, 1.6, 0.24), a = giu(t, 1.6, 2.7, 0.2); tay(v, k, -30, -26, 62 + 34 * u, 66 + 24 * u); v.dau -= 9 * u; v.ny -= 0.5 * u; v.dy += 5 * a * sin(t * 3); v.hy += 6 * a; r.do = t > 0.12 && t < 2.8 ? 'tra' : undefined; r.mot = true; r.mat = u > 0.5 ? 'nham' : a > 0.4 ? 'cuoi' : 'thuong'; r.xa = true; },
  },
  ngap: {
    // Vươn vai kiểu mèo: rạp ngực, duỗi hai chân trước ra xa, chổng mông, dựng đuôi. Ngáp một cái rồi rướn thêm chút nữa.
    'meo-mun': (v, { t }, r) => { const k = giu(t, 0.05, 2.5, 0.5, 0.45), u = giu(t, 0.75, 2, 0.45, 0.4), q = sin(t * 26) * u; v.gian += (0.6 + 0.12 * u) * k; v.than += (150 + 4 * u) * k; v.hx -= (215 + 18 * u) * k; v.hy -= (74 + 14 * u) * k; v.aX -= 160 * k; v.bX -= 196 * k; v.dau -= (66 + 14 * u) * k; v.dx += (66 - 6 * u) * k; v.dy -= (62 - 6 * u) * k; tay(v, k, 148, 18, 143, 16); v.duoi += (22 - 8 * u) * k + 0.8 * q; v.cong += 120 * k; v.tai -= 14 * u; r.rap = k > 0.12; r.mat = u > 0.4 ? 'cuoi' : 'nham'; r.xa = true; },
    // Kéo hai tai xuống rồi buông cho bật lên.
    tho: (v, { t }, r) => { const k = giu(t, 0.05, 1.54, 0.4, 0.13), n = nay(t - 1.5, 13, 3); tay(v, k, 150, 62, 164, 56); v.tai += 24 * k - 26 * n; v.dau += 6 * k; v.dy += 8 * k - 10 * n; v.hy += 14 * k; r.mat = t < 1.5 ? 'nham' : t < 2.1 ? 'cuoi' : 'thuong'; r.xa = true; },
    // Lau mặt kính mũ.
    hamster: (v, { t }, r) => { const k = giu(t, 0.05, 2.3, 0.3), a = t * 9; tay(v, k, 20, 40, 118 + 16 * sin(a), 62 + 18 * cos(a)); v.dau += 5 * k + 2.5 * sin(a) * k; v.nx -= 0.3 * k; r.mat = k > 0.5 ? 'gang' : 'thuong'; r.xa = true; },
    // Vươn cánh vẫy một hồi, kiễng chân.
    vit: (v, { t }, r) => { const k = giu(t, 0.05, 2.3, 0.4), f = sin(t * 22) * giu(t, 0.6, 1.8, 0.2); tay(v, k, -112 - 26 * f, -10, 116 + 26 * f, 10); v.hy -= 26 * k; v.dau -= 13 * k; v.ny -= 0.6 * k; v.aR += 22 * k; v.bR += 22 * k; v.y -= 8 * abs(f); r.mat = k > 0.5 ? 'cuoi' : 'nham'; r.xa = true; },
    // Chống cằm nghĩ, rồi bóng đèn sáng.
    'mo-vit': (v, { t }, r) => { const k = giu(t, 0.05, 1.5, 0.3), a = giu(t, 1.42, 2.3, 0.14, 0.2), b = kep((t - 1.4) / 0.26); tay(v, k, 34, 96, 112, 80); v.dau += (7 + 3 * sin(t * 3)) * k; v.nx += 0.5 * k; v.ny -= 0.6 * k; v.y -= 70 * 4 * b * (1 - b); tay(v, a, -16, 50, 158, 14); r.tren = t > 1.44 && t < 2.24 ? 'den' : undefined; r.mat = t < 1.4 ? 'thuong' : 'cuoi'; r.xa = true; },
    // Chỉnh cà vạt, xem đồng hồ.
    capybara: (v, { t }, r) => { const a = giu(t, 0.05, 1.1, 0.24), b = giu(t, 1.05, 2.3, 0.26); tay(v, a, 46, 104 + 3 * sin(t * 18), 54, 100 - 3 * sin(t * 18)); v.dau -= 6 * a; v.nx += 0.3 * sin(t * 9) * a; tay(v, b, -30, -26, 66, 66); v.dau += 9 * b; v.ny += 0.8 * b; r.mat = b > 0.6 && t > 1.8 ? 'nham' : 'thuong'; r.xa = true; },
  },
  /* ---------- Ngồi nghỉ, ngủ ---------- */
  ngoi: {
    // Ngồi thu chân như ổ bánh mì.
    'meo-mun': (v, { giay: s }) => { const h = thoNhe(v, s); rap(v); v.hy += 2 * h; tay(v, 1, 24, 96, 34, 94); v.duoi += 12 * sin(s * 1.3); v.cong -= 20 + 12 * sin(s * 1.3 - 0.8); v.tai += 6 * max(0, sin(s * 2.1)) ** 8; v.nx += 0.4 * sin(s * 0.5); },
    // Duỗi chân ngồi gặm cà rốt.
    tho: (v, { giay: s }, r) => { bet(v); const c = sin(s * 20) * (sin(s * 1.1) > 0 ? 1 : 0); thoNhe(v, s); tay(v, 1, 30, 98, 84, 62); v.dau += 5 + 1.4 * c; v.dy += 4 * c; v.tai += 4 * sin(s * 2); v.aR += 8 * sin(s * 3); v.bR -= 8 * sin(s * 3); r.do = 'ca-rot'; r.chan = true; r.xa = true; },
    // Lơ lửng ngồi thiền.
    hamster: (v, { giay: s }, r) => { const h = sin(s * 1.6); v.y -= 96 + 22 * h; v.hy += 40; v.aX += 96; v.aR -= 40; v.aY -= 34; v.bX += 40; v.bR += 30; v.bY -= 40; tay(v, 1, 34, 50, 48, 46); v.g += 3 * sin(s * 0.9); r.mat = 'nham'; r.chan = true; r.xa = true; },
    // Nằm ổ rơm.
    vit: (v, { giay: s }, r) => { const h = thoNhe(v, s); rap(v, 0.9); v.y -= 22; v.hy += 3 * h; tay(v, 1, -10, 4, 6, 4); v.dau += 4 * sin(s * 0.8); v.nx += 0.5 * sin(s * 0.5); r.vat = long({ m: 'to', x: 4, y: 26, kx: 1.02 }, 0.46); },
    // Ngồi đọc sổ ghi chép vụ án.
    'mo-vit': (v, { giay: s }, r) => { bet(v); thoNhe(v, s); const l = giu(s % 5, 4.2, 4.9, 0.2); tay(v, 1, 46, 62, 62 + 24 * l, 56 - 20 * l); v.dau += 7; v.ny += 0.7; v.nx += 0.4 * sin(s * 1.2); v.duoi += 9 * sin(s * 1.4); r.vat = [{ m: 'so', x: 178, y: -196, g: -4 }]; r.chan = true; r.xa = true; },
    // Ngồi ghế xoay, tay tì thành ghế.
    capybara: (v, { giay: s }, r) => { const h = thoNhe(v, s, 1.5); v.y -= 118; v.hy += 34 + 2 * h; v.aX += 142; v.aR -= 20 + 8 * sin(s * 2); v.aY += 40; v.bX += 118; v.bR -= 14; v.bY += 40; v.than -= 7; v.dau += 3 + 2 * h; tay(v, 1, 30, 46, 48, 40); v.nx += 0.4 * sin(s * 0.5); r.vat = [{ m: 'ghe', x: -40, y: 2, sau: true, kx: 0.94 }]; r.chan = true; },
  },
  ngu: {
    // Cuộn tròn trong hộp.
    'meo-mun': (v, { giay: s }, r) => { const h = sin(s * 1.5); rap(v, 0.9); v.y -= 30; v.hy += 4 * h; v.than += 12 + h; v.dau += 13 + 2 * h; v.dy += 26 + 5 * h; tay(v, 1, 30, 90, 40, 88); v.duoi += 10 + 5 * h; r.vat = long({ m: 'hop', x: 20, y: 34, kx: 1, ky: 0.86 }, 0.44); r.mat = 'nham'; r.hieu = 'zzz'; },
    // Tai cụp che mắt, ôm gối.
    tho: (v, { giay: s }, r) => { const h = sin(s * 1.5); bet(v); v.than += 14 + 1.5 * h; v.dau += 15 + 2.5 * h; v.dx += 16; v.dy += 30 + 5 * h; tay(v, 1, 50, 60, 64, 54); v.tai -= 26 - 3 * h; r.vat = [{ m: 'goi', x: 190, y: -150 + 3 * h, g: -8, kx: 0.62 }]; r.mat = 'nham'; r.hieu = 'zzz'; r.chan = true; r.xa = true; },
    // Trôi lềnh bềnh nằm ngửa.
    hamster: (v, { giay: s }, r) => { const h = sin(s * 1.1); v.y -= 150 + 30 * h; v.g -= 62 + 7 * sin(s * 0.7); tay(v, 1, -46 + 7 * h, -16, 78 - 7 * h, 18); v.aX += 30; v.bX += 44; v.aY -= 12; v.bY -= 30; v.aR -= 8; v.bR -= 22; v.dau += 7; r.mat = 'nham'; r.hieu = 'zzz'; r.xa = true; },
    // Giấu mỏ vào cánh trong ổ.
    vit: (v, { giay: s }, r) => { const h = sin(s * 1.5); rap(v, 0.95); v.y -= 22; v.hy += 4 * h; v.dau += 24 + 2 * h; v.dx -= 6; v.dy += 34 + 5 * h; v.nx -= 0.7; v.ny += 0.6; tay(v, 1, 0, 6, 74, 40); v.sx *= 1 + 0.012 * h; r.vat = long({ m: 'to', x: 4, y: 26, kx: 1.02 }, 0.46); r.mat = 'nham'; r.hieu = 'zzz'; r.xa = true; },
    // Kéo mũ sụp xuống, tựa đuôi mà ngủ.
    'mo-vit': (v, { giay: s }, r) => { const h = sin(s * 1.5); bet(v); v.than -= 15 - h; v.dau += 22 + 2 * h; v.dy += 22 + 4 * h; v.ny += 0.8; tay(v, 1, 40, 84, 52, 82); v.duoi -= 8; r.mat = 'nham'; r.hieu = 'zzz'; r.chan = true; },
    // Ngả ghế chủ tịch, gật gù.
    capybara: (v, { giay: s }, r) => { const h = sin(s * 1.5), g = max(0, sin(s * 0.75)) ** 3; v.y -= 112; v.g -= 7; v.hy += 36 + 3 * h; v.aX += 186; v.aR -= 56; v.aY -= 20; v.bX += 164; v.bR -= 52; v.bY -= 34; v.than -= 8; v.dau += 6 + 13 * g; v.dy += 8 + 12 * g; tay(v, 1, 34, 84, 46, 82); r.vat = [{ m: 'ghe', x: -46, y: 6, sau: true, kx: 0.94, g: 0 }]; r.mat = 'nham'; r.hieu = 'zzz'; r.chan = true; },
  },
  /* ---------- Được vuốt ve: quay mặt ra ---------- */
  vuot: {
    'meo-mun': (v, { giay: s }, r) => { const h = sin(s * 4.4); v.g += 9 * h; v.x += 16 * h; v.hy += 14; v.dy += 8; v.duoi += 20 * sin(s * 4.4 - 1); v.tai -= 12; tay(v, 1, 14, 100, 14, 100); r.mat = 'cuoi'; },
    tho: (v, { giay: s }, r) => { const h = abs(sin(s * 9)); v.hy += 16 * h; v.aY -= 26 * max(0, sin(s * 9)); v.bY -= 26 * max(0, -sin(s * 9)); v.tai -= 24; v.dy += 16; v.g += 3 * sin(s * 9); tay(v, 1, 40, 112, 40, 112); r.mat = 'nham'; },
    hamster: (v, { giay: s }, r) => { const h = sin(s * 3); v.y -= 46 + 16 * h; v.g += 7 * sin(s * 2.2); tay(v, 1, 96 + 8 * h, 8, 96 - 8 * h, 8); v.aY -= 16; v.bY -= 16; r.mat = 'cuoi'; },
    vit: (v, { giay: s }, r) => { const f = sin(s * 24), h = sin(s * 6); v.g += 7 * h; v.hx += 9 * h; tay(v, 1, 54 + 16 * f, 8, 54 + 16 * f, 8); v.hy += 22; v.dy += 8; r.mat = 'cuoi'; },
    'mo-vit': (v, { giay: s }, r) => { const h = sin(s * 5); v.g += 4 * h; v.hy += 18 + 4 * h; tay(v, 1, 156, 40, 14, 96); v.dau += 5 * h; v.dy += 10; r.mat = 'nham'; },
    capybara: (v, { giay: s }, r) => { const h = sin(s * 1.8); v.hy += 30 + 5 * h; v.sx *= 1.02 + 0.012 * h; v.dy += 12 + 6 * h; tay(v, 1, 10, 30, 10, 30); v.tai += 5 * max(0, sin(s * 2.6)) ** 4; r.mat = 'nham'; },
  },
  /* ---------- Giật mình ---------- */
  giat: {
    // Cong lưng, đuôi dựng, nhảy lùi.
    'meo-mun': (v, { t }, r) => { const k = kep(t / 0.4), g = giu(t, 0, 0.82, 0.12, 0.26); v.y -= 200 * 4 * k * (1 - k); v.x -= 90 * em(0, 0.4, t) * (1 - em(0.5, 0.85, t)); v.than += 26 * g; v.dau -= 26 * g; v.hy -= 22 * g; tay(v, g, 58, -10, 70, -10); v.aX -= 40 * g; v.bX += 20 * g; v.duoi -= 60 * g; v.cong += 60 * g; v.tai -= 24 * g; nhun(v, 0.8 * nay(t - 0.42, 16, 8)); r.mat = 'ngac'; r.xa = true; },
    // Bật thẳng đứng, tai dựng ngược.
    tho: (v, { t }, r) => { const k = kep(t / 0.5), g = giu(t, 0, 0.8, 0.12, 0.25); v.y -= 290 * 4 * k * (1 - k); co(v, 0.4 * g); v.tai += 26 * g; tay(v, g, -96, -20, 108, 20); v.sy *= 1 + 0.07 * g * (1 - k); nhun(v, 1.1 * nay(t - 0.5, 15, 8)); r.mat = 'ngac'; r.xa = true; },
    // Lửa phụt nhầm, văng xoay.
    hamster: (v, { t }, r) => { const g = giu(t, 0, 0.84, 0.12, 0.24), q = em(0.02, 0.7, t); v.y -= 150 * sin(q * PI); v.g += 360 * q; r.lua = g; tay(v, g, -100 + 12 * sin(t * 40), -10, 110 - 12 * sin(t * 40), 10); v.bX += 30 * g; v.bY -= 30 * g; r.mat = 'ngac'; r.xa = true; },
    // Đập cánh loạn, chạy tại chỗ.
    vit: (v, { t }, r) => { const g = giu(t, 0, 0.84, 0.12, 0.24), f = sin(t * 52); tay(v, g, -96 - 40 * f, -10, 100 + 40 * f, 10); chay(v, t * 9, 80 * g, 60 * g); v.y -= 40 * g; v.dau -= 10 * g; r.mat = 'ngac'; r.xa = true; },
    // Giữ mũ, thụt cổ.
    'mo-vit': (v, { t }, r) => { const g = giu(t, 0, 0.84, 0.12, 0.28), k = kep(t / 0.3); v.y -= 70 * 4 * k * (1 - k); tay(v, g, 158, 34, 168, 30); v.hy += 34 * g; v.dy += 24 * g; v.than -= 6 * g; v.x += 3 * sin(t * 60) * g; v.duoi -= 44 * g; r.mat = 'ngac'; r.xa = true; },
    // Chỉ nhướn mày, nhún một cái rồi thôi.
    capybara: (v, { t }, r) => { const g = giu(t, 0.05, 0.8, 0.12, 0.3); v.dy -= 14 * g; v.y -= 26 * g * (1 - em(0.1, 0.24, t)); v.hy -= 8 * g; tay(v, g * 0.6, -20, 0, 30, 0); v.tai += 14 * nay(t - 0.1, 20, 5); r.mat = g > 0.3 ? 'ngac' : 'thuong'; },
  },
  chong: {
    // Đuổi theo đuôi mình.
    'meo-mun': (v, { t }, r) => { const k = giu(t, 0, 2.4, 0.2, 0.4), q = t * 8; chay(v, t * 5, 54 * k, 34 * k); v.g += 10 * sin(q) * k; v.x += 40 * sin(q) * k; v.dau += 12 * sin(q - 1) * k; tay(v, k, 40 + 20 * sin(q), 30, 54 - 20 * sin(q), 28); v.duoi += 40 * sin(q - 1.4) * k; r.mat = 'chong'; r.hieu = 'sao'; r.xa = true; },
    // Tai quấn chong chóng, ngồi phịch.
    tho: (v, { t }, r) => { const k = giu(t, 0, 2.4, 0.3, 0.4), q = t * 9; bet(v, k); v.tai += 26 * sin(q) * k; v.dau += 9 * sin(q * 0.6) * k; v.than += 7 * sin(q * 0.6 - 0.5) * k; tay(v, k, -40, -20, 20, 20); r.mat = 'chong'; r.hieu = 'sao'; r.chan = k > 0.4; },
    // Trôi xoay tròn mất lái.
    hamster: (v, { t }, r) => { const k = giu(t, 0, 2.4, 0.3, 0.4); v.y -= (150 + 20 * sin(t * 5)) * k; v.g += 720 * em(0.1, 2.2, t); tay(v, k, -90, -10, 100, 10); v.aX -= 40 * k; v.bX += 40 * k; v.aY -= 16 * k; v.bY -= 34 * k; r.mat = 'chong'; r.xa = true; },
    // Ngửa bụng, chân chổng lên trời.
    vit: (v, { t }, r) => { const k = giu(t, 0.05, 2.35, 0.24, 0.3), q = t * 12; v.g -= 84 * k; v.y += 130 * k - 60 * sin(PI * kep(t / 0.3)); v.aX += 40 * k; v.bX += 40 * k; v.aR += 14 * sin(q) * k; v.bR -= 14 * sin(q) * k; v.aY += 14 * sin(q) * k; v.bY -= 14 * sin(q) * k; tay(v, k, -96, -10, 100, 10); v.dau += 10 * sin(t * 5) * k; r.mat = 'chong'; r.xa = true; },
    // Quay kính lúp lên soi sao trên đầu mình.
    'mo-vit': (v, { t }, r) => { const k = giu(t, 0, 2.4, 0.24, 0.4), q = t * 5; v.g += 7 * sin(q) * k; v.dau += (-9 + 8 * sin(q - 0.7)) * k; v.hx += 22 * sin(q) * k; tay(v, k, -40, -10, 146 + 10 * sin(q), 24); v.duoi += 22 * sin(q - 1) * k; r.do = 'kinh-to'; r.mat = 'chong'; r.hieu = 'sao'; r.xa = true; },
    // Xoay trên ghế.
    capybara: (v, { t }, r) => { const k = giu(t, 0, 2.4, 0.24, 0.3), q = t * 7; v.y -= 118 * k; v.hy += 34 * k; v.aX += 180 * k; v.aR -= 56 * k; v.aY -= 20 * k; v.bX += 158 * k; v.bR -= 50 * k; v.bY -= 30 * k; v.g += 6 * sin(q) * k; v.dau += 9 * sin(q - 0.8) * k; tay(v, k, 40, 30, 56, 28); r.vat = [{ m: 'ghe', x: -40, y: 2, sau: true, kx: 0.94 * k }]; r.mat = 'chong'; r.hieu = 'sao'; r.chan = k > 0.4; r.xa = true; },
  },
  /* ---------- Mừng ---------- */
  vui: {
    // Vờn quả bóng len tung lên.
    'meo-mun': (v, { t }, r) => { const k = giu(t, 0, 1.5, 0.14, 0.2), n = (t % 0.5) / 0.5, h = 4 * n * (1 - n), d = exp(-n * 8) + exp(-(1 - n) * 8); tay(v, k, 96 + 30 * d, 26, 108 + 30 * d, 22); v.than -= 9 * k; v.dau -= 8 * k; v.ny -= 0.6 * k; v.hy -= 14 * d * k; v.duoi += 20 * sin(t * 9); r.vat = [{ m: 'len', x: 178, y: -590 - 330 * h, g: t * 320, kx: 0.6 * k }]; r.mat = 'cuoi'; r.xa = true; },
    // Nhảy lò cò xoay tai.
    tho: (v, { t }, r) => { const q = kep(t / 1.35) * 3, n = q % 1, h = q < 3 ? 4 * n * (1 - n) : 0, b = Math.floor(q) % 2 ? -1 : 1, k = giu(t, 0, 1.4, 0.12, 0.16); v.y -= 170 * h; v.g += 15 * b * h; co(v, 0.6 * h); tay(v, k, -90 - 20 * b * h, -20, 104 - 20 * b * h, 20); v.tai -= 24 * h; nhun(v, 0.8 * nay(t - 1.36, 15, 8)); r.mat = 'cuoi'; r.xa = true; },
    // Bung dù nhảy xuống.
    hamster: (v, { t }, r) => { const k = giu(t, 0.02, 1.42, 0.3, 0.12), a = giu(t, 0.12, 1.4, 0.14, 0.14); v.y -= 330 * em(0, 0.3, t) * (1 - em(0.4, 1.4, t)); r.lua = giu(t, 0, 0.36, 0.05, 0.1); v.g += 9 * sin(t * 5) * k; tay(v, k, 150, 10, 164, 8); v.aX -= 20 * k; v.bX += 16 * k; nhun(v, 0.9 * nay(t - 1.4, 14, 8)); r.vat = [{ m: 'du', x: 10, y: -640, kx: a, ky: a, sau: true }]; r.mat = 'cuoi'; r.xa = true; },
    // Điệu nhảy lắc mông.
    vit: (v, { t }, r) => { const k = giu(t, 0, 1.5, 0.14, 0.2), q = t * 13; v.hx += 30 * sin(q) * k; v.g += 9 * sin(q) * k; v.dau -= 8 * sin(q) * k; v.duoi += 26 * sin(q * 2) * k; tay(v, k, -70 + 30 * sin(q), -10, 76 + 30 * sin(q), 10); v.aY -= 30 * max(0, sin(q)) * k; v.bY -= 30 * max(0, -sin(q)) * k; v.hy += 10 * k; r.mat = 'cuoi'; r.xa = true; },
    // Tung mũi, quay vòng cây dù.
    'mo-vit': (v, { t }, r) => { const k = giu(t, 0, 1.5, 0.16, 0.2), q = t * 11; v.y -= 60 * abs(sin(q * 0.5)) * k; v.hx += 14 * sin(q) * k; v.aY -= 40 * max(0, sin(q * 0.5)) * k; v.aX += 40 * max(0, sin(q * 0.5)) * k; tay(v, k, -60 + 12 * sin(q), -10, 158, 4); v.duoi += 24 * sin(q) * k; r.vat = [{ ...O(196, -560), g: 6 * sin(q) }]; r.mat = 'cuoi'; r.xa = true; },
    // Vẫy tay chào cử tri, hai tay hình chữ V.
    capybara: (v, { t }, r) => { const k = giu(t, 0, 1.5, 0.24, 0.26), q = sin(t * 9); tay(v, k, -118 - 7 * q, -10, 130 + 7 * q, 10); v.dau += 3 * q * k; v.hy += 6 * abs(q) * k; v.than -= 6 * k; r.mat = 'cuoi'; r.xa = true; },
  },
  /* ---------- Bị nhấc lên ---------- */
  nhac: {
    // Mèo bị xách gáy thì mềm nhũn.
    'meo-mun': (v, { giay: s }, r) => { const h = sin(s * 2.6); v.hy -= 20; v.aX += 20 + 6 * h; v.bX += 40 + 6 * h; v.aY += 26; v.bY += 6; v.aR += 26; v.bR += 14; tay(v, 1, 40 + 5 * h, 40, 52 + 5 * h, 38); v.duoi += 60 + 10 * h; v.cong += 60; v.dau += 4 * h; r.mat = sin(s * 0.8) > 0 ? 'thuong' : 'nham'; r.xa = true; },
    // Thỏ đạp chân liên hồi.
    tho: (v, { giay: s }, r) => { const q = s * 15; v.hy -= 26; v.aX += 60 * sin(q); v.bX -= 60 * sin(q); v.aY += 16 - 20 * max(0, cos(q)); v.bY += 16 - 20 * max(0, -cos(q)); v.aR += 24; v.bR += 24; tay(v, 1, 40, 96, 52, 92); v.tai -= 22; r.mat = 'ngac'; },
    // Hamster bơi trong không khí.
    hamster: (v, { giay: s }, r) => { const q = s * 4; v.hy -= 20; v.g += 7 * sin(q * 0.6); tay(v, 1, 90 + 60 * sin(q), 10, 90 - 60 * sin(q), 10); v.aX -= 20 - 24 * sin(q); v.bX -= 24 * sin(q); v.aY += 18; v.bY += 8; v.aR += 34; v.bR += 26; r.mat = 'cuoi'; r.xa = true; },
    // Vịt vỗ cánh đòi bay.
    vit: (v, { giay: s }, r) => { const f = sin(s * 30); v.hy -= 18; tay(v, 1, -92 - 40 * f, -10, 96 + 40 * f, 10); v.aY += 26 + 14 * sin(s * 15); v.bY += 26 - 14 * sin(s * 15); v.aR += 34; v.bR += 34; v.dau -= 8; r.mat = 'ngac'; r.xa = true; },
    // Thám tử giữ mũ, ngó xuống bằng kính lúp.
    'mo-vit': (v, { giay: s }, r) => { const h = sin(s * 4); v.hy -= 24; v.aX -= 8 + 14 * h; v.bX += 10 + 14 * h; v.aY += 32; v.bY += 26; v.aR += 26; v.bR += 22; tay(v, 1, 152, 40, 56 + 8 * h, 14); v.dau += 10; v.ny += 0.8; v.duoi -= 14 + 10 * h; r.do = 'kinh-to'; r.mat = 'thuong'; r.xa = true; },
    // Chủ tịch khoanh tay, coi như đang đi thang máy.
    capybara: (v, { giay: s }, r) => { const h = sin(s * 1.6); v.hy -= 20; v.aY += 34; v.bY += 32; v.aR += 16 + 4 * h; v.bR += 14 - 4 * h; v.aX += 5 * h; v.bX += 5 * h; tay(v, 1, 28, 104, 38, 102); r.mat = 'nham'; r.xa = true; },
  },
  /* ---------- Kéo cửa sổ ---------- */
  day: {
    // Mèo cắm vuốt, ghì ngược cả người.
    'meo-mun': (v, { giay: s }, r) => { const h = sin(s * 6); v.than -= 26 + 2 * h; v.dau += 18; v.hy += 34 + 4 * h; v.hx -= 20; v.aX += 74; v.bX += 40; v.aR -= 20; v.bR -= 14; tay(v, 1, 92 + 4 * h, 6, 102 + 4 * h, 4); v.duoi -= 30 + 10 * h; v.tai -= 18; r.mat = 'gang'; r.xa = true; },
    // Thỏ quàng dây qua vai, nhảy từng bước kéo.
    tho: (v, { giay: s }, r) => { const h = abs(sin(s * 6)); v.y -= 34 * h; v.than += 24; v.dau -= 13; v.hy += 10 * (1 - h); v.aX -= 40 * h; v.bX += 34 * h; v.aY -= 20 * h; tay(v, 1, 40, 104, 60, 96); v.tai -= 16 + 8 * h; r.mat = 'gang'; r.xa = true; },
    // Bay phản lực giật lùi.
    hamster: (v, { giay: s }, r) => { v.y -= 74 + 8 * sin(s * 7); v.g -= 16; v.than -= 6; tay(v, 1, 78, 6, 90, 6); v.aX += 40; v.bX += 56; v.aY -= 6; v.bY -= 18; v.aR -= 24; v.bR -= 20; r.lua = 0.9 + 0.1 * sin(s * 20); r.mat = 'gang'; r.xa = true; },
    // Ngậm dây bằng mỏ, đập cánh lùi.
    vit: (v, { giay: s }, r) => { const f = sin(s * 24); v.than -= 9; v.dau += 7 + 4 * sin(s * 8); v.hy += 24; v.hx -= 18; v.aX += 56; v.bX += 22; v.aR -= 16; tay(v, 1, -84 - 26 * f, -10, -60 - 26 * f, -8); r.mat = 'gang'; },
    // Đứng tấn, đuôi chống đất làm điểm tựa.
    'mo-vit': (v, { giay: s }, r) => { const h = sin(s * 4); v.than -= 19 + 2 * h; v.dau += 11; v.hy += 40 + 3 * h; v.aX += 70; v.bX -= 40; v.duoi += 40; v.cong += 20; tay(v, 1, 82 + 6 * h, 20, 92 + 6 * h, 18); r.mat = 'gang'; r.xa = true; },
    // Một tay cầm dây, tay kia chắp sau lưng, không vội.
    capybara: (v, { giay: s }, r) => { const h = sin(s * 1.8); v.than -= 6 + h; v.hy += 6 + 2 * h; v.aX += 20; v.bX -= 10; tay(v, 1, -32, -26, 78 + 2 * h, 10); v.dau += 2 * h; r.mat = 'nham'; r.xa = true; },
  },
};
/** Góc nhìn riêng của một động tác, độ (nhân thêm bên trái/phải). Không ghi thì là góc chếch 45. */
export const HUONG_NHIN: Record<string, number | Record<string, number>> = { vuot: 0, lan: { hamster: 90, tho: 90 }, vui: { capybara: 0, vit: 0 }, ngap: { vit: 0, 'meo-mun': 90 }, go: { 'meo-mun': 90, hamster: 90, vit: 90, 'mo-vit': 90, capybara: 90 } };
/** Những việc cả thân hình lăn tròn theo trang cuộn. */
export const LAN_TRON = new Set(['tho']);
