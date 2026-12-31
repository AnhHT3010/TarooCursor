import { doDuoc, type CaiDatNhanVat, type LoaiNhanVat } from '../kieu';
import { createMascot, DONG_TAC, figure, khungLuc, monLuc, TRANH, TUY, VUNG, type CaiDat, type TenDongTac } from './may/index';

/** Phần chỉ có nghĩa trên trang web thì luôn tắt: bôi đen chữ, biểu mẫu. Đạp nút thì bật: sân đặt một nút vô hình ở chỗ bạn bấm. */
const TAT = { nut: true, chon: false, bieuMau: false } as const;
const GOC = { ...TRANH.mau } as Record<'vien' | 'cam' | 'kem' | 'trang' | 'hoPhach', string>;
const laTen = (t: string): t is TenDongTac => Object.hasOwn(DONG_TAC, t);

/** Con trỏ do app thay ở cấp hệ thống, nên bộ máy không vẽ con trỏ nữa. */
const doi = (c: CaiDatNhanVat): Partial<CaiDat> => ({ bat: true, dau: 'thuong', cheDo: c.cheDo, co: c.co, hanh: { ...c.hanh, ...TAT, nut: c.hanh.bam !== false } as CaiDat['hanh'] });
const toMau = (m: Record<string, string>): void => { for (const k of Object.keys(GOC) as (keyof typeof GOC)[]) TRANH.mau[k] = /^#[0-9a-f]{6}$/i.test(m[k] ?? '') ? m[k]! : GOC[k]; };
/** Bộ máy ngủ sau 46 giây; các mốc gãi tai, ngồi, nằm giãn theo cùng tỉ lệ. */
const tuy = (c: CaiDatNhanVat): void => { TUY.toi ||= c.cach !== TUY.cach || c.lech !== TUY.lech; Object.assign(TUY, { cach: c.cach, lech: c.lech, toc: c.tocDo, nghi: 46 / c.ngu, hieuDong: c.hieuDong }); };

const PHAI: [TenDongTac, number?][] = [['timKiem', 2.6], ['dapTro'], ['banDo'], ['menu', 1.8], ['bongDen', 2.4]]; let luot = 0;

const phu = document.createElement('canvas'), phuC = phu.getContext('2d')!;

export const taroo: LoaiNhanVat = {
  tao(c, dauLen) {
    toMau(c.mau); tuy(c);
    const may = createMascot({ settings: doi(c), cho: dauLen });
    let cao = c.co;
    return {
      caiDat: (m) => { cao = m.co; toMau(m.mau); tuy(m); may.setSettings(doi(m)); },
      man: (m) => may.setScreen(m),
      dat: (x, y) => may.dat(x, y),
      keo: (k) => { TUY.mang = doDuoc(k); may.khoa(!!k); },
      dien: (t) => { if (laTen(t)) may.play(t, DONG_TAC[t].lap ? 3 : undefined); },
      viec: () => may.react('trang'),
      // Bấm phải: mở túi thần kỳ hoặc giỡn với con trỏ, mỗi lần một kiểu.
      phai: () => { const [ten, giay] = PHAI[luot++ % PHAI.length]!; may.play(ten, giay); },
      noi: (l) => may.say(l && { dongTac: l.dongTac && laTen(l.dongTac) ? l.dongTac : undefined, giay: l.giay, neo: l.neo }),
      o: () => { const i = may.inspect(); return { x: i.x, y: i.y, cao, ban: i.speed > 40 || i.action === 'roi' || i.action === 'roiDu', bi: i.action === 'nhac', dongTac: TUY.mang ? 'mang' : i.action }; },
      huy: () => { TUY.mang = TUY.khoa = false; may.destroy(); },
    };
  },
  oNho(khung, mau) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d')!; cv.style.cssText = 'width:100%;height:100%;display:block'; khung.append(cv);
    return { ve(t, giay) {
      const ten = laTen(t) ? t : 'dung', w = khung.clientWidth, h = khung.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (!w || !h) return;
      if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      if (phu.width !== cv.width || phu.height !== cv.height) { phu.width = cv.width; phu.height = cv.height; }
      toMau(mau);
      const D = DONG_TAC[ten], g = ten === 'chay' || ten === 'di' || ten === 'van' ? 0 : 315, s = D.lap ? giay : giay % (D.dai + 0.5), v = VUNG[ten], le = 3;
      // Dời trước, không đủ chỗ mới thu nhỏ, để cả món đồ và hiệu ứng nằm trọn trong ô.
      const k = Math.min(h / 500, (w - 2 * le) / (v[2] - v[0]), (h - 2 * le) / (v[3] - v[1])), x = Math.min(w - le - v[2] * k, Math.max(le - v[0] * k, w / 2)), y = Math.min(h - le - v[3] * k, Math.max(le - v[1] * k, h - 6));
      const hien = D.khi ? Math.min(1, Math.max(0, (s - D.khi[0]) * 14)) * Math.min(1, Math.max(0, (D.khi[1] + 0.2 - s) * 5)) : D.lap ? 1 : Math.min(1, Math.max(0, (s - 0.16) * 5)) * Math.min(1, Math.max(0, (D.dai - s) * 4)), ts = D.lap ? s : Math.min(s, D.dai);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k * r, 0, 0, k * r, x * r, y * r);
      figure().drawKhung(c, g / 45, g / 45, khungLuc(ten, ts, g), Math.sin((giay / 3.3) * Math.PI * 2), { scratch: phuC, mon: monLuc(ten, ts), hieu: D.hieu, hieuK: hien, t: ts, pha: giay * 6 });
    } };
  },
};
