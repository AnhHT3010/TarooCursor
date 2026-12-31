/** Động tác của nhân vật có khớp. Mỗi động tác là một hàm liên tục theo thời gian, nên màn hình vẽ nhanh bao nhiêu thì mượt bấy nhiêu. */
import { abs, chay, co, cos, em, exp, floor, giu, kep, max, nay, nhun, PI, quaDa, sin, tay, CHAM, type DT, type Lam } from './co-ban';
import { NEP } from './nep';
import { AN, CU_DANH, MANG, OM, THA } from './rieng';
export * from './co-ban';

export const DONG_TAC: Record<string, DT> = {
  dung: { lam: (v, { giay: s, rieng }, r) => { if (rieng === 'mo-vit') { v.vF = 44; v.kF = 78; r.do = 'kinh-to'; r.xa = true; } const h = sin(s * 2.1); v.hy += 3 + 3 * h; v.dy += 4 * sin(s * 2.1 - 0.5); v.vN += 3 * h; v.vF += 3 * sin(s * 2.1 - 0.3); v.dau += 1.6 * sin(s * 0.9); v.duoi += 7 * sin(s * 1.5); v.cong += 10 * sin(s * 1.5 - 0.8); v.tai += 1.5 * sin(s * 1.3); } },
  chay: { vao: 0.14, lam: (v, { t: p, nhanh, rieng }, r) => { const q = p * PI, k = kep(nhanh / 900); chay(v, p, 96 + 44 * k, 84 + 34 * k); v.hy -= 26; v.than += 9 + 13 * k; v.dau -= 5 + 6 * k; v.dx += 10; v.nx += 0.35; tay(v, 1, 8 - 58 * cos(q), 82 + 12 * sin(q), 8 + 58 * cos(q), 82 - 12 * sin(q)); v.duoi -= 16 + 16 * k - 9 * sin(2 * q - 1); v.cong += 12 * sin(2 * q - 1.8); v.tai -= 10 + 14 * k; r.xa = false; if (rieng === 'mo-vit') { v.vF = 46 + 10 * cos(q); v.kF = 78; r.do = 'kinh-to'; r.xa = true; } } },
  bay: { vao: 0.1, lam: (v, { giay: s }, r) => { co(v, 0.55); v.aX -= 40; v.bX += 40; v.than += 12; v.dau -= 10; tay(v, 1, 120, 20, 105, 24); v.duoi -= 24; v.vN += 4 * sin(s * 20); r.mat = 'gang'; } },
  dap: { dai: 0.46, vao: 0.06, lam: (v, { t }) => { nhun(v, exp(-t * 9) * cos(t * 14) * 1.1); tay(v, exp(-t * 8), 40, 20, 52, 20); v.tai += 9 * nay(t); } },
  // Đẩy đồ: người chồm tới, hai tay áp vào món đồ phía trước, chân đạp đều.
  mang: { vao: 0.16, lam: (v, c, r) => { const { t: p, nhanh } = c; if (MANG[c.rieng]) { MANG[c.rieng]!(v, c, r); return; } const q = p * PI, k = kep(nhanh / 700); chay(v, p, 84 + 34 * k, 66 + 24 * k); v.hy -= 16; v.than += 17; v.dau -= 15; v.dx += 6; v.ny -= 0.3; tay(v, 1, 104 + 3 * sin(2 * q), 6, 116 - 3 * sin(2 * q), 6); v.duoi -= 12; v.tai -= 9; r.xa = true; r.mat = 'gang'; } },
  om: { vao: 0.2, lam: (v, c, r) => { const { giay: s } = c; if (OM[c.rieng]) { OM[c.rieng]!(v, c, r); return; } const h = sin(s * 2.4); v.than += 13 + h; v.dau -= 13; v.ny -= 0.35; v.hy += 8 + 3 * h; v.aX -= 40; v.aR = 0; v.bX += 26; tay(v, 1, 106 + 2 * h, 8, 118 + 2 * h, 8); v.duoi += 7 * sin(s * 1.6); r.xa = true; } },
  day: { vao: 0.16, lam: (v, { giay: s }, r) => { const h = sin(s * 5); v.than -= 15 + 2 * h; v.dau += 9; v.hy += 20 + 5 * h; v.aX += 46; v.bX -= 26; v.aR -= 12; tay(v, 1, 74 + 5 * h, 24, 84 + 5 * h, 22); v.duoi -= 8; r.xa = true; r.mat = 'gang'; } },
  an: { vao: 0.09, lam: (v, c, r) => { const { t, giay: s } = c; if (AN[c.rieng]) { AN[c.rieng]!(v, c, r); return; } nhun(v, 0.85 + 0.25 * nay(t)); v.than += 12; tay(v, 1, 62, 8, 72, 8); v.x += t > 0.45 ? 2.2 * sin(s * 46) : 0; v.dau += 3; r.mat = 'gang'; r.xa = true; } },

  // Ba kiểu đánh vào chỗ bấm. Chỗ đứng do bước di chuyển lo, ở đây chỉ có dáng.
  daNut: { dai: 1.25, vao: 0.07, lam: (v, { t }, r) => {
    const da = giu(t, 0, 0.17, 0.09, 0.07), duoi = em(CHAM - 0.1, CHAM - 0.015, t) * (1 - em(CHAM + 0.05, CHAM + 0.15, t)), bong = giu(t, 0.13, 0.9, 0.07, 0.12), lon = em(CHAM + 0.09, 0.82, t);
    nhun(v, 1.15 * da); v.than += 12 * da; co(v, bong * (1 - duoi) * 0.95); tay(v, da, -58, 30, -46, 30); tay(v, bong, 66, 96, 78, 92);
    v.g -= 34 * duoi; v.than -= 30 * duoi; v.dau += 34 * duoi; v.aX += 250 * duoi; v.aY -= 92 * duoi; v.aR -= 62 * duoi; v.bX += 236 * duoi; v.bY -= 168 * duoi; v.bR -= 66 * duoi; tay(v, duoi, -96, 14, -70, 14);
    v.than += 22 * bong * (1 - duoi) * em(CHAM, CHAM + 0.15, t); v.dau += 16 * bong * (1 - duoi) * em(CHAM, CHAM + 0.15, t); v.g -= 360 * lon; v.duoi -= 26 * duoi; v.tai -= 18 * bong;
    if (t > 0.88) { nhun(v, 1.05 * nay(t - 0.88, 13, 6.5)); const m = giu(t, 0.94, 1.25, 0.1, 0.16); tay(v, m, -104, -34, 116, 34); v.dau -= 5 * m; }
    r.mat = t < CHAM + 0.12 ? 'gang' : t < 0.86 ? 'nham' : 'cuoi'; r.xa = t > 0.9; r.chan = duoi > 0.3;
  } },
  damNut: { dai: 0.95, vao: 0.07, lam: (v, { t }, r) => {
    const len = giu(t, 0, CHAM, 0.17, 0.08), xuong = em(CHAM - 0.075, CHAM, t) * (1 - em(0.62, 0.86, t)), n = nay(t - CHAM, 26, 9);
    v.than += -17 * len + 25 * xuong; v.dau += 9 * len - 15 * xuong; v.hy += 12 * len + 26 * xuong; v.hx += -18 * len + 26 * xuong; v.aX += 58 * xuong; v.bX -= 30 * xuong; v.aY -= 34 * giu(t, 0.12, CHAM, 0.1, 0.05);
    // Tay phía trước giơ cao rồi bổ xuống chỗ bấm, tay kia văng ra sau giữ thăng bằng.
    tay(v, len, 34, 84, 158, 26); tay(v, xuong, -62, -28, 74 + 20 * n, 3); r.xa = true; v.dy += 14 * n; v.duoi += 18 * len - 26 * xuong; v.tai += 14 * n; r.mat = t < CHAM + 0.08 ? 'gang' : 'cuoi';
  } },
  giamNut: { dai: 1.2, vao: 0.07, lam: (v, { t }, r) => {
    const da = giu(t, 0, 0.15, 0.08, 0.06), b1 = giu(t, 0.1, CHAM, 0.08, 0.06), da2 = giu(t, 0.5, 0.66, 0.08, 0.06), b2 = giu(t, 0.62, 0.92, 0.08, 0.08), g = max(giu(t, 0.1, 0.56, 0.12, 0.16), giu(t, 0.6, 1.02, 0.12, 0.2));
    nhun(v, 1.1 * da + 0.9 * da2 + 1.25 * nay(t - CHAM, 17, 8) * (t < 0.52 ? 1 : 0) + nay(t - 0.92, 14, 7)); co(v, max(b1, b2)); tay(v, g, -102, -26, 112, 24); v.vN -= 10 * sin(t * 26) * g; v.than += 5 * b1 - 4 * b2; v.tai -= 16 * max(b1, b2) - 20 * nay(t - CHAM); v.duoi -= 20 * max(b1, b2);
    r.mat = t < CHAM ? 'gang' : t < 0.6 ? 'nham' : 'cuoi'; r.xa = g > 0.4;
  } },
  // Bấm dồn dập: đấm đổi tay liên tục.
  lienHoan: { dai: 0.5, vao: 0.05, lam: (v, { t }, r) => { const k = em(0, 0.07, t) * (1 - em(0.17, 0.4, t)); v.than += 15 * k; v.hx += 22 * k; v.dau -= 11 * k; v.aX += 44 * k; tay(v, 1 - em(0.36, 0.5, t), 30 - 40 * k, 104, 34 + 56 * k, 112 - 109 * k); r.mat = 'gang'; r.xa = true; } },

  vay: { ten: 'Vẫy tay', dai: 1.7, lam: (v, { t }, r) => { const k = giu(t, 0, 1.7, 0.22, 0.28); tay(v, k, -100 + 8 * sin(t * 13), -52 + 30 * sin(t * 13 - 0.7), 10, 60); v.than -= 5 * k; v.dau += (5 + 3 * sin(t * 6.500)) * k; v.hy += 5 * k * sin(t * 13) ** 2; v.duoi += 12 * sin(t * 7) * k; r.mat = k > 0.4 ? 'cuoi' : 'thuong'; } },
  vui: { ten: 'Mừng', dai: 1.5, lam: (v, { t }, r) => { const n = [0.16, 0.76], T = 0.44; let b = 0, h = 0; for (const a of n) { const k = kep((t - a) / T); h += 4 * k * (1 - k); b = max(b, giu(t, a, a + T, 0.09)); } const da = giu(t, 0, 0.2, 0.1, 0.06) + giu(t, 0.6, 0.79, 0.09, 0.05); nhun(v, da + 0.9 * nay(t - 1.2, 14, 7)); v.y -= 215 * h; co(v, b * 0.7); const g = giu(t, 0.1, 1.36, 0.14, 0.2); tay(v, g, -106 + 12 * sin(t * 20), -30, 116 - 12 * sin(t * 20), 30); v.g += 6 * sin((t - 0.16) * PI / 0.6) * b; v.tai -= 20 * b - 14 * nay(t - 1.2); v.duoi -= 18 * b; r.mat = 'cuoi'; r.xa = g > 0.4; } },
  chi: { ten: 'Chỉ tay', dai: 1.4, lam: (v, { t }, r) => { const k = quaDa(0.12, 0.34, t) * (1 - em(1.12, 1.4, t)), a = giu(t, 0, 0.2, 0.1, 0.08); tay(v, a, 10, 70, 30, 110); tay(v, k, -14, 74, 94 + 3 * sin(t * 12), 3); r.xa = true; v.than += -7 * a + 9 * k; v.dau -= 5 * k; v.hx += 12 * k; v.aX += 34 * k; v.nx += 0.5 * k; r.mat = 'thuong'; } },
  chup: { ten: 'Sao chép', dai: 1.6, lam: (v, { t }, r) => { const k = giu(t, 0, 1.6, 0.24, 0.26), n = nay(t - 0.78, 24, 9); tay(v, k, 26 - 8 * n, 92, 96 - 8 * n, 40); v.than += 4 * k - 5 * n; v.hy += 14 * k; v.dau += 4 * k; v.dy += 6 * n; r.do = t > 0.1 && t < 1.5 ? 'may-anh' : undefined; r.xa = true; r.mat = t > 0.6 && t < 1.25 ? 'cuoi' : 'thuong'; } },
  thaTim: { ten: 'Thả tim', dai: 1.4, lam: (v, { t }, r) => { const k = giu(t, 0, 1.4, 0.2, 0.26); tay(v, k, 66 + 26 * em(0.24, 0.42, t), 84 - 46 * em(0.24, 0.42, t), 78 + 26 * em(0.24, 0.42, t), 80 - 46 * em(0.24, 0.42, t)); v.than -= 6 * k; v.dau += 9 * sin(t * 7) * k; v.g += 3 * sin(t * 7) * k; v.hy += 7 * abs(sin(t * 7)) * k; r.mat = 'cuoi'; r.xa = true; r.do = t > 0.22 && t < 1.25 ? 'tim' : undefined; } },
  phao: { ten: 'Bắn pháo giấy', dai: 1.6, lam: (v, { t }, r) => { const k = giu(t, 0, 1.6, 0.22, 0.26), n = nay(t - 0.5, 20, 7); tay(v, k, 24, 96, 98 + 22 * n, 34); v.than += -9 * k - 9 * n; v.hy += 12 * giu(t, 0.2, 0.52, 0.16, 0.06) + 12 * n; v.dau += 6 * k; r.do = t > 0.08 && t < 1.5 ? 'phao' : undefined; r.mat = t < 0.5 ? 'gang' : 'cuoi'; r.xa = true; } },
  giat: { ten: 'Giật mình', dai: 0.85, vao: 0.09, lam: (v, { t }, r) => { const k = kep(t / 0.36), h = 4 * k * (1 - k), g = giu(t, 0, 0.8, 0.07, 0.3); v.y -= 150 * h; co(v, giu(t, 0, 0.36, 0.06) * 0.7); tay(v, g, -88 + 9 * sin(t * 42), -46, 98 - 9 * sin(t * 42), 44); v.than -= 9 * g; v.tai += 14 * g; v.duoi -= 40 * g; nhun(v, 0.9 * nay(t - 0.36, 16, 8)); r.mat = 'ngac'; r.xa = true; } },
  chong: { ten: 'Chóng mặt', dai: 2.4, lam: (v, { t }, r) => { const k = giu(t, 0, 2.4, 0.2, 0.4), q = t * 5.5; v.than += 12 * sin(q) * k; v.dau += 13 * sin(q - 0.9) * k; v.hx += 30 * sin(q) * k; v.dx += 12 * cos(q) * k; v.dy += 9 * sin(2 * q) * k; v.aX += 34 * max(0, sin(q)) * k; v.aY -= 20 * max(0, cos(q)) * k; v.bX -= 34 * max(0, -sin(q)) * k; tay(v, k, 46 + 26 * sin(q - 0.6), 30, 60 - 26 * sin(q - 0.6), 28); v.tai += 11 * sin(q - 1.4) * k; v.duoi += 24 * sin(q - 1.2) * k; r.mat = 'chong'; r.hieu = 'sao'; r.xa = true; } },
  tha: { dai: 1.5, lam: (v, c, r) => (THA[c.rieng] ?? THA.vit!)(v, c, r) },
  rieng: { ten: 'Động tác riêng', dai: 2, lam: (v, c, r) => (RIENG[c.rieng] ?? RIENG.vit!)(v, c, r) },
  // Lộn nhào: cuộn người lại rồi lăn trọn một vòng.
  cuon: { ten: 'Lộn nhào', dai: 1.15, lam: (v, { t }, r) => { const k = giu(t, 0.02, 0.98, 0.16, 0.16), l = em(0.12, 0.86, t); nhun(v, 0.8 * giu(t, 0, 0.18, 0.1, 0.07) + nay(t - 0.94, 14, 7)); co(v, k * 0.95); v.than += 30 * k; v.dau += 26 * k; v.y -= 150 * sin(l * PI) - 26 * k; v.g += 360 * l; tay(v, k, 62, 104, 74, 100); v.tai -= 22 * k; v.duoi += 34 * k; r.mat = k > 0.3 ? 'nham' : 'thuong'; } },
  /** Lăn theo bánh xe cuộn: góc lăn do bước di chuyển cộng vào. */
  lan: { vao: 0.14, lam: (v, _c, r) => { co(v, 0.95); v.than += 30; v.dau += 26; v.y += 24; tay(v, 1, 62, 104, 74, 100); v.tai -= 22; v.duoi += 34; r.mat = 'nham'; } },
  gai: { ten: 'Trò lúc rảnh', dai: 3, lam: (v, { t }, r) => { const a = giu(t, 0.05, 1.05, 0.2), b = giu(t, 0.95, 1.75, 0.2), g = giu(t, 1.7, 2.95, 0.24); v.nx += -0.9 * a + 0.9 * b; v.dau += -5 * a + 6 * b; v.than += -3 * a + 4 * b; tay(v, g, -138 + 5 * sin(t * 26), -62 + 11 * sin(t * 26), 14, 58); v.dau += 9 * g + 1.6 * sin(t * 26) * g; v.tai += 8 * sin(t * 26) * g; r.mat = g > 0.5 ? 'nham' : 'thuong'; } },
  ngap: { ten: 'Giãn người', dai: 2.4, lam: (v, { t }, r) => { const k = giu(t, 0.05, 2.3, 0.5, 0.45); tay(v, k, -142, -24, 40, 100); v.than -= 9 * k; v.dau -= 9 * k; v.hy -= 6 * k; v.ny -= 0.6 * k; r.mat = k > 0.55 ? 'cuoi' : 'nham'; } },
  go: { ten: 'Gõ theo', lam: (v, { giay: s }, r) => { const a = max(0, sin(s * 17)), b = max(0, -sin(s * 17)); v.hy += 16 + 3 * abs(sin(s * 17)); v.than += 9; v.dau += 5 + 1.5 * sin(s * 4); v.ny += 0.6; tay(v, 1, 24 + 15 * a, 56, 66 + 15 * b, 32); v.tai += 2 * sin(s * 17); r.do = 'phim'; r.xa = true; } },
  vuot: { ten: 'Được vuốt ve', lam: (v, { giay: s }, r) => { const h = sin(s * 5); v.hy += 10 + 4 * h; v.dau += 7 * h; v.dx += 9 * h; v.dy += 9; v.than += 3 * h; tay(v, 1, 22 + 5 * h, 104, 34 + 5 * h, 100); v.tai -= 13 - 4 * h; v.duoi += 16 * sin(s * 5 - 0.8); v.cong += 18 * sin(s * 5 - 1.6); r.mat = 'cuoi'; } },
  ngoi: { ten: 'Ngồi nghỉ', vao: 0.4, lam: (v, { giay: s }, r) => { const h = sin(s * 1.8); v.hy += 62 + 2 * h; v.aX += 192; v.aR -= 70; v.aY -= 24; v.bX += 166; v.bR -= 66; v.bY -= 34; v.than -= 3; v.dy += 3 * sin(s * 1.8 - 0.5); tay(v, 1, 14, 40, 26, 38); v.dau += 4 * sin(s * 0.8); v.duoi += 9 * sin(s * 1.4); v.nx += 0.5 * sin(s * 0.5); r.chan = true; } },
  ngu: { ten: 'Ngủ', vao: 0.5, lam: (v, { giay: s }, r) => { const h = sin(s * 1.5); v.hy += 62 + 5 * h; v.aX += 192; v.aR -= 70; v.aY -= 24; v.bX += 166; v.bR -= 66; v.bY -= 34; v.than += 9 + 1.5 * h; v.dau += 13 + 2.5 * sin(s * 1.5 - 0.6); v.dx += 14; v.dy += 26 + 5 * sin(s * 1.5 - 0.6); v.ny += 0.4; tay(v, 1, 26, 74, 38, 70); v.sx *= 1 + 0.012 * h; v.tai -= 12 - 2 * h; v.duoi += 14; v.cong += 24 + 3 * h; r.mat = 'nham'; r.hieu = 'zzz'; r.chan = true; } },
  nhac: { vao: 0.12, lam: (v, { giay: s }, r) => { const h = sin(s * 6); v.aX += -8 + 18 * h; v.aY += 34; v.aR += 30 + 8 * h; v.bX += 4 - 18 * h; v.bY += 30; v.bR += 24 - 8 * h; v.hy -= 26; tay(v, 1, 30 + 16 * sin(s * 6 + 1), 14, 42 - 16 * sin(s * 6 + 1), 12); v.dau += 4 * sin(s * 6 - 1); v.duoi -= 16 + 10 * sin(s * 6 - 1.4); v.tai += 6; r.mat = 'ngac'; r.xa = true; } },
  roi: { vao: 0.1, lam: (v, { giay: s }, r) => { tay(v, 1, -108 + 14 * sin(s * 26), -22, 116 - 14 * sin(s * 26), 22); v.aX -= 22; v.aY -= 26; v.aR += 20; v.bX += 34; v.bY -= 40; v.bR -= 14; v.tai += 24; v.duoi -= 46; r.mat = 'ngac'; r.xa = true; } },
};
// Con nào có nếp riêng thì theo nếp đó, không thì dùng dáng chung ở trên.
for (const [k, cot] of Object.entries(NEP)) { const chung = DONG_TAC[k]!.lam; DONG_TAC[k]!.lam = (v, c, r) => (cot[c.rieng] ?? chung)(v, c, r); }
DONG_TAC.lac = DONG_TAC.phong = DONG_TAC.giat!; DONG_TAC.nhay = DONG_TAC.vui!;

/** Mỗi con một trò riêng, 2 giây. */
const RIENG: Record<string, Lam> = {
  // Rình: rạp người, lắc hông, rồi vồ tới.
  'meo-mun': (v, { t }, r) => { const h = giu(t, 0, 1.06, 0.26, 0.08), b = kep((t - 1.02) / 0.42), k = giu(t, 1.02, 1.5, 0.08, 0.12); nhun(v, 1.15 * h); v.than += 24 * h; v.dau -= 22 * h; v.hx += 11 * sin(t * 17) * h * em(0.3, 0.5, t); v.duoi += 30 * sin(t * 9) * h; tay(v, h, 52, 60, 64, 56); v.y -= 4 * 190 * b * (1 - b); v.x += 190 * em(1.02, 1.44, t) * (1 - em(1.66, 2, t)); v.than += 26 * k; v.dau -= 20 * k; tay(v, k, 128, 8, 138, 8); co(v, 0.5 * k); v.aX -= 90 * k; v.bX -= 70 * k; v.tai -= 22 * k; nhun(v, nay(t - 1.46, 14, 7)); r.mat = t < 1.5 ? 'gang' : 'cuoi'; r.xa = true; },
  // Gặm cà rốt.
  tho: (v, { t }, r) => { const k = giu(t, 0, 2, 0.24, 0.26), c = sin(t * 24) * giu(t, 0.35, 1.7, 0.1); tay(v, k, 26, 104, 88, 62); v.dau += 5 * k + 1.4 * c; v.dy += 7 * k + 5 * c; v.than += 4 * k; v.tai += 5 * sin(t * 12) * k; r.do = t > 0.1 && t < 1.9 ? 'ca-rot' : undefined; r.mat = 'cuoi'; r.xa = true; },
  // Bay lơ lửng như không trọng lực.
  hamster: (v, { t }, r) => { const k = giu(t, 0.12, 1.84, 0.4, 0.36); nhun(v, giu(t, 0, 0.24, 0.12, 0.1) + 0.8 * nay(t - 1.84, 14, 7)); v.y -= (210 + 24 * sin(t * 5)) * k; v.g += 13 * sin(t * 3.6) * k; tay(v, k, -88 + 20 * sin(t * 4), -20, 100 - 20 * sin(t * 4 + 1), 18); v.aX -= 40 * k; v.aY -= 20 * k; v.aR += 28 * k; v.bX += 40 * k; v.bY -= 44 * k; v.bR -= 22 * k; v.dau -= 6 * k; r.mat = 'cuoi'; r.xa = true; },
  // Vỗ cánh kêu to.
  vit: (v, { t }, r) => { const k = giu(t, 0, 2, 0.2, 0.26), f = sin(t * 30); tay(v, k, -96 - 36 * f, -14, 100 + 36 * f, 14); v.y -= (26 + 26 * abs(sin(t * 7.5))) * k; v.aY += 12 * k * abs(sin(t * 7.5)); v.dau -= (9 + 5 * sin(t * 9)) * k; v.ny -= 0.6 * k; v.hy -= 8 * f * k; v.duoi += 16 * sin(t * 15) * k; r.mat = floor(t * 3.4) % 2 ? 'ngac' : 'cuoi'; r.xa = true; },
  // Cúi soi kính lúp, lia từ trái sang phải.
  'mo-vit': (v, { t }, r) => { const k = giu(t, 0, 2, 0.28, 0.28), q = sin((t - 0.3) * 3.6) * k; tay(v, k, 14, 84, 92 + 9 * q, 40 - 6 * q); r.xa = true; v.than += (13 + 5 * q) * k; v.hx += 22 * q; v.dau += 4 * k; v.nx += 0.6 * q; v.ny += 0.4 * k; v.hy += 24 * k; v.aX += 40 * k; v.bX -= 22 * k; r.do = 'kinh-to'; r.mat = 'thuong'; },
  // Chỉnh kính rồi cúi chào kiểu ngoại giao.
  capybara: (v, { t }, r) => { const a = giu(t, 0, 0.86, 0.22, 0.2), b = giu(t, 0.84, 1.9, 0.26, 0.28); tay(v, a, 128, 92, 12, 60); v.dau -= 6 * a; v.ny -= 0.3 * a; tay(v, b, 34, 112, -34, 52); v.than += 25 * b; v.dau += 9 * b; v.hx -= 22 * b; r.mat = t > 0.8 ? 'cuoi' : 'thuong'; },
};
/** Động tác chỉ một con có, không hiện trong danh sách gán chung. */
Object.assign(DONG_TAC, CU_DANH);
export const DANH_SACH = Object.entries(DONG_TAC).filter(([k, d]) => d.ten && !['lac', 'phong', 'nhay'].includes(k)).map(([khoa, d]) => ({ khoa, ten: d.ten!, nhom: 'Động tác' }));
