/** Mang tệp của bạn đi, mỗi con một kiểu. Mỗi kiểu nói rõ phần cơ thể nào (đuôi, chân, mỏ, đỉnh đầu) phải dính vào điểm nào của tệp;
 *  chỗ đứng được tính ngược từ hai điểm đó nên người nghiêng, đu hay lộn ngược thì chỗ dính vẫn không rời. */
export interface NoiKeo { x: number; y: number; /** Độ xoay trên màn hình. */ xoay: number; lat: number }
/** Nửa bề cao của biểu tượng tệp macOS vẽ dưới con trỏ, px. */
const NUA = 32, R = Math.PI / 180, TAM = 0.43;
const kep = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
/** Xe cà rốt của thỏ, px, tính từ con trỏ: bề dài thùng, mặt đất, bán kính bánh. */
export const XE = { dai: 96, day: NUA + 20, banh: 11 };
/** Phần cơ thể bám vào tệp. */
export const BAM: Record<string, string> = { 'meo-mun': 'duoi', tho: 'giua', hamster: 'giua', vit: 'mo', 'mo-vit': 'de', capybara: 'dinh' };

export const taoKeo = (id: string) => {
  let px = NaN, py = 0, vx = 0, vy = 0, qx = NaN, qy = 0, ux = 0, uy = 0, cx = 0, huong = 0, tu = 0, xoay = 0, vXoay = 0, du = 0, vDu = 0, ben = -1, vBen = 0, muon = -1, lat = 1, k = 1, giay = 0, dung = 0; const truoc = id === 'hamster' || id === 'tho';
  const lo = (dt: number, w: number): number => 1 - Math.exp(-dt * w);
  return {
    v: { x: 0, y: 0 },
    /** Chỗ bám còn cách điểm phải dính trên tệp bao xa, px. */
    get lech() { return Math.hypot(px - qx, py - qy); },
    get goc() { return xoay + du; },
    /** Đang ở bên nào của tệp, -1 trái tới 1 phải. */
    get ben() { return ben; },
    dau(huongNhin: number): void { px = qx = NaN; vx = vy = ux = uy = huong = tu = du = vDu = vBen = 0; lat = k = huongNhin; },
    /** Thôi mang: xoay người về thẳng. */
    nghi(dt: number): number { if (du || vDu) { xoay += du; vXoay += vDu; du = vDu = 0; } if (xoay || vXoay) { const n = Math.ceil(dt / 0.008), h = dt / n; for (let i = 0; i < n; i++) { vXoay += (-150 * xoay - 24 * vXoay) * h; xoay += vXoay * h; } if (Math.abs(xoay) < 0.05 && Math.abs(vXoay) < 1) xoay = vXoay = 0; } return xoay; },
    /** (x, y): chỗ chân khi đứng thẳng, tức giữa người cộng 0,43 bề cao. moc: điểm bám trên người, phần của bề cao, mặt quay phải. */
    buoc(x: number, y: number, c: { x: number; y: number }, H: number, W: number, day: number, dt: number, moc: readonly [number, number]): NoiKeo {
      if (dt <= 0) return { x, y, xoay, lat };
      giay += dt; tu += dt; const dau = Number.isNaN(px);
      if (dau) { cx = c.x; ben = muon = x < c.x ? -1 : 1; if (id === 'vit') lat = k = -ben; if (truoc) lat = ben; dung = 0; }
      huong += ((c.x - cx) / dt - huong) * lo(dt, 8); cx = c.x;
      if (Math.abs(huong) > 110) muon = huong > 0 ? -1 : 1;
      const n = Math.ceil(dt / 0.004), h = dt / n, dich = truoc ? (Math.abs(huong) > 110 ? -muon : Math.sign(ben) || 1) : muon;
      for (let i = 0; i < n; i++) { vBen += ((dich - ben) * 120 - vBen * 21) * h; ben += vBen * h; }
      dung = Math.abs(huong) < 60 ? dung + dt : 0;
      if (id === 'vit') lat = ben < 0 ? 1 : -1; else if (id === 'hamster') lat = ben < 0 ? -1 : 1; else if (id === 'tho') lat = (ben < 0 ? -1 : 1) * (dung > 0.55 ? -1 : 1); else if (Math.abs(huong) > 160) lat = huong < 0 ? -1 : 1;
      k += (lat - k) * lo(dt, 16);
      const cung = 1 - kep(ben * ben, 0, 1); let tx = c.x, ty = c.y + NUA, gx = 0;
      switch (id) {
        case 'meo-mun': gx = 180; break;
        case 'tho': tx = c.x + ben * (XE.dai / 2 + H * 0.6); ty = c.y + XE.day - H * TAM - cung * (H * 0.5 + NUA * 1.6); gx = kep(huong * 0.006, -5, 5); break;
        case 'hamster': tx = c.x + ben * (H * 0.62 + NUA); ty = c.y - H * 0.12 - cung * (H * 0.55 + NUA) + Math.sin(giay * 2.4) * H * 0.035; gx = kep(huong * 0.16, -68, 68); break;
        case 'vit': tx = c.x + ben * (NUA - 6); ty = c.y + NUA * 0.55 + cung * H * 0.1; gx = kep(huong * 0.02, -14, 14); break;
        case 'mo-vit': ty = c.y - NUA; gx = kep(huong * 0.018, -14, 14); break;
        case 'capybara': gx = kep(huong * 0.006, -5, 5); break;
      }
      // Đu đưa: treo lơ lửng nên gia tốc của tệp làm người văng ngược lại rồi lắc tắt dần.
      const ax = qx === qx ? kep(((tx - qx) / dt - ux) * lo(dt, 13) / dt, -9000, 9000) : 0, luc = id === 'meo-mun' ? 0.09 : id === 'vit' ? 0.03 : 0;
      for (let i = 0; i < n; i++) { vDu += (-62 * du - 4.2 * vDu + ax * luc) * h; du = kep(du + vDu * h, -58, 58); }
      for (let i = 0; i < n; i++) { vXoay += (190 * (gx - xoay) - 24 * vXoay) * h; xoay += vXoay * h; }
      const g = (xoay + du) * R, X = moc[0] * k * H, Y = (moc[1] + TAM) * H, dx = X * Math.cos(g) - Y * Math.sin(g), dy = X * Math.sin(g) + Y * Math.cos(g);
      if (dau) { px = x + dx; py = y - TAM * H + dy; qx = tx; qy = ty; }
      // Lúc chạy tới thì mềm, bám được rồi thì dính chặt; riêng chuột phi hành gia nối bằng dây nên luôn có độ chùng.
      const chac = kep(tu / 0.5, 0, 1) ** 2 * (id === 'hamster' ? 0.3 : id === 'tho' ? 0.6 : 1), l = lo(dt, 13 + 67 * chac); ux += ((tx - qx) / dt - ux) * l; uy += ((ty - qy) / dt - uy) * l; qx = tx; qy = ty;
      const w = 10 + 80 * chac; for (let i = 0; i < n; i++) { vx += (w * w * (tx - px) + 2 * w * (ux - vx)) * h; vy += (w * w * (ty - py) + 2 * w * (uy - vy)) * h; px += vx * h; py += vy * h; }
      this.v.x = vx; this.v.y = vy;
      return { x: kep(px - dx, H * 0.35, W - H * 0.35), y: kep(py - dy + TAM * H, H * 0.75, day), xoay: xoay + du, lat };
    },
  };
};
