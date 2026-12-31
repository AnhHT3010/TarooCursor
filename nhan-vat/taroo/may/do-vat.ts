import { DONG_DAU, NO_PHAO, type HieuUng } from './dong-tac';
import { clamp, mix, RAD, smooth, TAU } from './toan';
import type { Mau } from './kieu';
import { laDo, veDo, veDu, type MonVe } from './tui';

/** Đồ cầm tay và hiệu ứng nhỏ, cùng một kiểu nét với nhân vật: mảng phẳng, viền nâu. */
type Ctx = CanvasRenderingContext2D;
const khoi = (c: Ctx, mau: Mau, to: string, day = 5): void => { c.strokeStyle = mau.vien; c.lineWidth = day * 1.34; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.fillStyle = to; c.fill(); };

/** Điểm hộp thước trong pixel canvas, lấy ngay từ phép biến đổi lúc vẽ. */
const hopThuoc = new WeakMap<Ctx, { x: number; y: number }>();
/** Ghi lại chỗ hộp thước đang nằm trên lớp vẽ. */
const ghiHopThuoc = (c: Ctx): void => { const q = c.getTransform(); hopThuoc.set(c, { x: q.e, y: q.f }); };
export const layHopThuoc = (c: Ctx): { x: number; y: number } | undefined => hopThuoc.get(c);
/** Vẽ một món quanh gốc toạ độ. s: cỡ; soi: đang soi gương cho phía trái (chữ và mặt đồng hồ thì vẽ xuôi lại). */
export const veMon = (c: Ctx, m: MonVe, s: number, mau: Mau, soi: boolean): void => {
  const loai = m.v, t = m.t;
  if (loai === 'ongNhom' && !m.dat) { c.scale(s / CO_ONG, s / CO_ONG); veOngNhom(c, mau); return; }
  if (laDo(loai)) {
    if (loai === 'the' && soi) c.scale(-1, 1);
    const net = m.net ?? 3.3 * Math.min(1, 0.45 + m.k * 0.6);
    if (loai === 'du') { veDu(c, s, mau, net, clamp(m.bung ?? 1, 0, 1.12), !!m.dat); return; }
    veDo(c, loai, s, mau, net, loai === 'phaoGiay' ? (i) => i === 0 : loai === 'bongDen' ? (i) => { if (i) { const k = 0.5 + 0.5 * Math.sin(t * 6); if (m.k < 0.8 || m.dat || m.kieu) return false; const p = 1 + 0.05 * k; c.scale(p, p); } return true; } : loai === 'mayMua' ? (i) => i === 0 : undefined);
    return;
  }
  c.scale(s, s);
  if (loai === 'thuoc') {
    ghiHopThuoc(c);
    c.beginPath(); c.roundRect(-26, -21, 52, 42, 11); khoi(c, mau, '#f6c04d', 5);
    c.beginPath(); c.roundRect(-10, -26, 20, 8, 3); khoi(c, mau, '#8a4a22', 4);
    c.beginPath(); c.arc(0, 0, 11, 0, TAU); khoi(c, mau, mau.kem, 3.6);
  } else if (loai === 'cat') {
    const q = (t / 3.2) % 1, lat = smooth(0.88, 1, q) * Math.PI, chay = clamp(q / 0.86), h = 31, w = 19;
    c.rotate(lat);
    const than = (): void => { c.beginPath(); c.moveTo(-w + 3, -h); c.lineTo(w - 3, -h); c.bezierCurveTo(w, -10, 4, -8, 3, 0); c.bezierCurveTo(4, 8, w, 10, w - 3, h); c.lineTo(-w + 3, h); c.bezierCurveTo(-w, 10, -4, 8, -3, 0); c.bezierCurveTo(-4, -8, -w, -10, -w + 3, -h); c.closePath(); };
    than(); khoi(c, mau, '#fffaf2', 4.6);
    c.save(); than(); c.clip(); c.fillStyle = mau.hoPhach;
    c.fillRect(-w, mix(-h * 0.72, -3, chay), w * 2, h);
    c.fillStyle = '#fffaf2'; c.fillRect(-w, 0, w * 2, h + 2); c.fillStyle = mau.hoPhach;
    c.beginPath(); c.moveTo(-w, h); c.quadraticCurveTo(0, h - chay * 34, w, h); c.closePath(); c.fill(); if (chay < 1) c.fillRect(-1.3, 0, 2.6, h);
    c.restore();
    for (const p of [-1, 1]) { c.beginPath(); c.roundRect(-w - 2, p * h - 3.5, w * 2 + 4, 7, 3); khoi(c, mau, '#8a4a22', 4); }
  } else if (loai === 'giay') {
    const k = 0.5 + 0.5 * Math.sin((t / 1.5) * TAU);
    for (const [d, g] of [[1, 0.16], [0, -0.05]] as const) {
      c.save(); c.translate(d * (6 + 9 * k), -d * (4 + 9 * k)); c.rotate(g); toGiay(c, mau, d ? '#bfe3d3' : '#fffaf2'); c.restore();
    }
  } else if (loai === 'to') {
    toGiay(c, mau, '#fffaf2', t > DONG_DAU);
  } else if (loai === 'kinh') {
    c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -16); c.strokeStyle = mau.vien; c.lineCap = 'round'; c.lineWidth = 10.5; c.stroke(); c.strokeStyle = mau.hoPhach; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(0, -40, 23, 0, TAU); c.strokeStyle = mau.vien; c.lineWidth = 8; c.stroke(); c.fillStyle = 'rgba(214,240,250,.72)'; c.fill();
    c.beginPath(); c.arc(0, -40, 14, Math.PI * 1.1, Math.PI * 1.5); c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.stroke();
  } else if (loai === 'but') {
    c.beginPath(); c.moveTo(-5, -34); c.lineTo(5, -34); c.lineTo(5, 12); c.lineTo(0, 22); c.lineTo(-5, 12); c.closePath(); khoi(c, mau, '#3f8f7b', 4.6);
    c.beginPath(); c.moveTo(-3.4, 13); c.lineTo(3.4, 13); c.lineTo(0, 20); c.closePath(); c.fillStyle = mau.kem; c.fill();
  }
};
/** Cỡ của ống nhòm khi đang cầm, để hình ở mắt giữ đúng khoảng cách hai mắt. */
const CO_ONG = 0.58;
/**
 * Ống nhòm đang áp lên mắt, nhìn chếch từ phía trước: gốc là giữa hai mắt. Màu lấy từ mau/tui-do.png.
 * Vành thị kính nằm đúng ở mắt, thân ống chĩa về phía đang nhìn, mặt kính quay ra ngoài và không bị tay che.
 */
const veOngNhom = (c: Ctx, mau: Mau): void => {
  const MAT = [[-36.5, 6], [36.5, -6]] as const, dx = 13, dy = 10, R = 29;
  const bao = (x: number, y: number, r0: number, r1: number): void => { const a = Math.atan2(dy, dx), l = Math.hypot(dx, dy), g = Math.acos(clamp((r0 - r1) / l, -1, 1)); c.beginPath(); c.arc(x, y, r0, a + g, a - g + TAU); c.arc(x + dx, y + dy, r1, a - g, a + g); c.closePath(); };
  for (const [x, y] of MAT) { c.beginPath(); c.arc(x - 6, y - 5, 23, 0, TAU); khoi(c, mau, '#a56b43', 5.4); }
  c.beginPath(); c.moveTo(-16, -8); c.lineTo(28, -15); c.lineTo(40, 5); c.lineTo(-4, 13); c.closePath(); khoi(c, mau, '#6a816a', 5.4);
  for (const [x, y] of MAT) {
    bao(x, y, 26, R); khoi(c, mau, '#6a816a', 5.4);
    c.beginPath(); c.arc(x + dx, y + dy, 19.5, 0, TAU); khoi(c, mau, '#fbe3cb', 5);
    c.beginPath(); c.arc(x + dx, y + dy, 12, Math.PI * 1.05, Math.PI * 1.5); c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.lineCap = 'round'; c.stroke();
  }
};
/** Tờ giấy nhỏ có góc gập; dau: đã đóng dấu. */
const toGiay = (c: Ctx, mau: Mau, to: string, dau = false): void => {
  c.beginPath(); c.moveTo(-26, -34); c.lineTo(13, -34); c.lineTo(26, -20); c.lineTo(26, 34); c.lineTo(-26, 34); c.closePath(); khoi(c, mau, to, 5);
  c.strokeStyle = mau.vien; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(13, -34); c.lineTo(13, -20); c.lineTo(26, -20); c.moveTo(-15, -16); c.lineTo(2, -16); if (!dau) { c.moveTo(-15, -3); c.lineTo(14, -3); c.moveTo(-15, 10); c.lineTo(8, 10); } c.stroke();
  if (dau) { c.beginPath(); c.arc(1, 9, 15, 0, TAU); c.fillStyle = '#3f8f7b'; c.fill(); c.strokeStyle = '#fffaf2'; c.lineWidth = 4.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-6, 9); c.lineTo(-1, 15); c.lineTo(9, 3); c.stroke(); }
};

const TIM = (c: Ctx, r: number): void => { c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(-r * 1.7, -r * 0.1, -r * 0.9, -r * 1.35, 0, -r * 0.45); c.bezierCurveTo(r * 0.9, -r * 1.35, r * 1.7, -r * 0.1, 0, r); c.closePath(); };
const chu = (c: Ctx, s: string, r: number, mau: Mau, to: string): void => { c.font = `800 ${r}px "Baloo 2", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = r * 0.2; c.strokeStyle = mau.vien; c.strokeText(s, 0, 0); c.fillStyle = to; c.fillText(s, 0, 0); };
/**
 * Hiệu ứng quanh đầu. (x, y): giữa đầu; k: độ hiện 0..1; t: giây.
 * Mọi hình đều có ruột sáng và viền nâu nên đọc được cả trên nền sáng lẫn nền tối.
 */
export const veHieu = (c: Ctx, loai: HieuUng, x: number, y: number, k: number, t: number, phai: boolean, mau: Mau, mieng: readonly [number, number] = [0, 150], tay: readonly (readonly [number, number])[] = [[0, 0], [0, 0]]): void => {
  if (k < 0.02) return;
  const s = phai ? 1 : -1;
  c.save(); c.translate(x, y); c.globalAlpha *= clamp(k * 1.4);
  const net = (x0: number, y0: number, x1: number, y1: number, w = 5): void => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = mau.vien; c.lineWidth = w + 3; c.stroke(); c.strokeStyle = mau.kem; c.lineWidth = w - 1; c.stroke(); };
  if (loai === 'z') for (let i = 0; i < 3; i++) {
    const q = (t / 3 + i / 3) % 1, r = mix(9, 19, q); c.save(); c.globalAlpha *= Math.sin(q * Math.PI); c.translate(s * (58 + q * 58 + Math.sin(q * 7) * 6), -58 - q * 92); c.rotate(-0.15 * s);
    for (const [col, w] of [[mau.vien, 9], [mau.kem, 4.4]] as const) { c.beginPath(); c.moveTo(-r * 0.6, -r * 0.6); c.lineTo(r * 0.6, -r * 0.6); c.lineTo(-r * 0.6, r * 0.6); c.lineTo(r * 0.6, r * 0.6); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
    c.restore();
  }
  else if (loai === 'sao') for (let i = 0; i < 3; i++) {
    const a = t * 4.4 + (i / 3) * TAU, X = Math.cos(a) * 82, Y = Math.sin(a) * 20 - 96, r = 14 + 3 * Math.sin(a);
    c.save(); c.translate(X, Y); c.rotate(a * 0.6); c.beginPath(); for (let j = 0; j < 10; j++) { const u = (j / 10) * TAU - Math.PI / 2, w = j % 2 ? r * 0.48 : r; c[j ? 'lineTo' : 'moveTo'](Math.cos(u) * w, Math.sin(u) * w); } c.closePath(); khoi(c, mau, '#f6c04d', 3.2); c.restore();
  }
  else if (loai === 'tim') for (let i = 0; i < 3; i++) { const q = (t / 1.9 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(q * Math.PI); c.translate((i - 1) * 74 + Math.sin(q * 6 + i) * 8, -92 - q * 78); c.scale(1, 1); TIM(c, mix(8, 14, q)); khoi(c, mau, '#ee8f86', 3.4); c.restore(); }
  else if (loai === 'tia') for (const p of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.5 + i * 0.32, r0 = 126 + 6 * Math.sin(t * 14), r1 = r0 + 20 * k; net(p * Math.cos(a) * r0, Math.sin(a) * r0 * 0.92, p * Math.cos(a) * r1, Math.sin(a) * r1 * 0.92); }
  else if (loai === 'hoi') { c.translate(s * 104, -112 - 5 * Math.abs(Math.sin(t * 2.6))); c.rotate(s * 0.14); c.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); chu(c, '?', 62, mau, '#f6c04d'); }
  else if (loai === 'cham') for (let i = 0; i < 3; i++) { const n = Math.max(0, Math.sin(t * 5 - i * 0.8)) * 8; c.beginPath(); c.arc(s * (98 + i * 25), -78 - n, 8, 0, TAU); khoi(c, mau, mau.kem, 3.4); }
  else if (loai === 'mo-hoi') { const q = (t / 0.9) % 1; c.translate(-s * 88, -66 + q * 26); c.globalAlpha *= 1 - q * q; c.beginPath(); c.moveTo(0, -15); c.bezierCurveTo(12, 2, 9, 12, 0, 12); c.bezierCurveTo(-9, 12, -12, 2, 0, -15); c.closePath(); khoi(c, mau, '#a9dcf0', 3.2); }
  else if (loai === 'gio') for (const p of [-1, 1]) for (let i = 0; i < 2; i++) { const r = 132 + i * 20, d = 0.3 + 0.08 * Math.sin(t * 20 + i); c.beginPath(); c.arc(0, 30, r, p > 0 ? -d : Math.PI - d, p > 0 ? d : Math.PI + d); c.lineCap = 'round'; c.strokeStyle = mau.vien; c.lineWidth = 7; c.stroke(); c.strokeStyle = mau.kem; c.lineWidth = 3.4; c.stroke(); }
  else if (loai === 'mua') {
    // Mây trôi tới, mưa rơi xuống tán dù (chưa mở dù thì rơi tới đầu).
    const vao = smooth(0, 0.35, t), day = mix(-70, -196, smooth(0.6, 0.95, t));
    c.translate(-s * 34, 0); c.save(); c.translate((1 - vao) * -s * 40 + Math.sin(t * 2) * 4, -292); veDo(c, 'mayMua', 0.86, mau, 3.3, (i) => i === 0); c.restore();
    for (let i = 0; i < 7; i++) { const q = (t * 1.9 + i * 0.37) % 1, x = -78 + ((i * 61) % 156), y = mix(-246, day + Math.abs(x) * 0.28, q); c.save(); c.globalAlpha *= vao * smooth(0, 0.15, q) * (1 - smooth(0.85, 1, q)); c.translate(x, y); c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(8, 1, 7, 9, 0, 9); c.bezierCurveTo(-7, 9, -8, 1, 0, -12); c.closePath(); khoi(c, mau, '#74b3c4', 3.6); c.restore(); }
  }
  else if (loai === 'tep') for (let i = 0; i < 3; i++) {
    // Ba tệp bay vòng từ ngoài vào, nhỏ dần rồi lọt xuống miệng túi.
    const q = clamp((t - 0.35 - i * 0.4) / 0.62); if (q <= 0 || q >= 1) continue; const e = smooth(0.3, 0.9, q), p = i % 2 ? -1 : 1;
    // Hạ xuống ngang ngực ở bên cạnh rồi mới lượn vào, nên không bay qua mặt.
    c.save(); c.translate(mix(p * s * (150 - i * 8), mieng[0], e), mix(mix(-60, mieng[1] - 34, smooth(0, 0.6, q)), mieng[1] - 2, smooth(0.72, 1, q)) - 16 * Math.sin(e * Math.PI)); c.rotate(p * s * mix(0.5, -0.2, e)); const r = mix(1.05, 0.22, smooth(0.35, 1, e)); c.scale(r, r); c.globalAlpha *= smooth(0, 0.12, q); toGiay(c, mau, ['#fffaf2', '#bfe3d3', '#f9d98c'][i]!); c.restore();
  }
  else if (loai === 'phao') {
    const u = t - NO_PHAO, MAU = ['#f6c04d', '#ee7d5a', '#61a9b5', '#8fc06a', '#f6c04d', '#ee7d5a'];
    for (let i = 0; i < 16; i++) { const g = (-62 + ((i * 37) % 84) - 14) * RAD, v = 330 + ((i * 53) % 150), can = 1 - Math.exp(-u * 3.2), x = s * (112 + Math.cos(g) * v * can * 0.36), y = 52 + Math.sin(g) * v * can * 0.62 + 95 * u * u; c.save(); c.translate(x, y); c.rotate(i + u * (i % 2 ? 7 : -6)); c.globalAlpha *= 1 - smooth(0.85, 1.15, u); c.beginPath(); if (i % 3) c.roundRect(-9, -5.5, 18, 11, 2.5); else { c.arc(0, 0, 7, 0, TAU); } khoi(c, mau, MAU[i % 6]!, 4); c.restore(); }
  }
  else if (loai === 'bop') {
    // Chỗ hai bàn tay chạm nhau: sáu vạch ngắn toé ra.
    { const q = tay[0]![1] < tay[1]![1] ? tay[0]! : tay[1]!; c.translate(q[0], q[1]); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU - 0.5, r0 = 22 + 12 * k, r1 = r0 + 15 * k; net(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1, 6); }
  }
  else if (loai === 'chop') { const u = Math.sin(clamp(k) * Math.PI * 0.5); c.translate(s * 46, -18); c.beginPath(); for (let j = 0; j < 16; j++) { const a = (j / 16) * TAU, r = (j % 2 ? 20 : j % 4 ? 40 : 58) * u; c[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); khoi(c, mau, '#fff6d8', 4); }
  else if (loai === 'bui') for (let i = 0; i < 4; i++) { const q = (t * 1.5 + i / 4) % 1, x = s * (112 + q * 58 + i * 6), y = 226 - q * (22 + 12 * i), r = mix(5, 13, q); c.save(); c.globalAlpha *= Math.sin(q * Math.PI); c.beginPath(); c.arc(x, y, r, 0, TAU); khoi(c, mau, '#e9d3b4', 3.6); c.restore(); }
  c.restore();
};
