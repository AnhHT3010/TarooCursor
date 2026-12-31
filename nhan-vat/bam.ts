/** Đẩy món đồ bạn đang kéo: nhân vật áp vào góc dưới, ở phía sau theo hướng kéo; đổi hướng thì lượn vòng dưới món đồ sang bên kia.
 *  Lực kéo tính cả vận tốc của con trỏ nên không bị tụt lại, và không có bước nhảy nào giữa lúc chạy tới và lúc bám. */
export const taoBam = () => {
  let tu = 0, px = NaN, qx = NaN, qy = NaN, ux = 0, uy = 0, huong = 0, muon = -1, benV = 0; const v = { x: 0, y: 0 };
  const b = {
    v,
    /** Đang ở bên nào của món đồ: -1 là bên trái (mặt quay sang phải), 1 là bên phải; ở giữa là đang lượn qua. */
    ben: -1,
    dau(): void { tu = 0; px = qx = qy = NaN; ux = uy = huong = benV = v.x = v.y = 0; },
    /** Trả về chỗ mới của nhân vật. c là con trỏ, H chiều cao, W và day là khung màn hình. */
    buoc(x: number, y: number, c: { x: number; y: number }, H: number, W: number, day: number, dt: number): [number, number] {
      if (dt <= 0) return [x, y];
      if (Number.isNaN(px)) { px = c.x; b.ben = muon = x < c.x ? -1 : 1; }
      huong += ((c.x - px) / dt - huong) * (1 - Math.exp(-dt * 8)); px = c.x;
      if (Math.abs(huong) > 110) muon = huong > 0 ? -1 : 1;
      const n = Math.ceil(dt / 0.006), h = dt / n;
      for (let i = 0; i < n; i++) { benV += ((muon - b.ben) * 150 - benV * 22) * h; b.ben += benV * h; }
      const kep = (q: number, a: number, z: number): number => Math.min(z, Math.max(a, q)), k = Math.min(1, Math.abs(b.ben));
      const tx = kep(c.x + b.ben * (16 + H * 0.3), H * 0.4, W - H * 0.4), ty = kep(c.y + H * 0.6 + (1 - k * k) * H * 0.42, H + 4, day);
      if (Number.isNaN(qx)) { qx = tx; qy = ty; }
      const l = 1 - Math.exp(-dt * 13); ux += ((tx - qx) / dt - ux) * l; uy += ((ty - qy) / dt - uy) * l; qx = tx; qy = ty;
      // Mềm lúc xuất phát, chắc dần trong nửa giây.
      tu += dt; const w = 10 + 14 * Math.min(1, tu / 0.55) ** 2;
      for (let i = 0; i < n; i++) { v.x += (w * w * (tx - x) + 2 * w * (ux - v.x)) * h; v.y += (w * w * (ty - y) + 2 * w * (uy - v.y)) * h; x += v.x * h; y += v.y * h; }
      return [x, y];
    },
  };
  return b;
};
