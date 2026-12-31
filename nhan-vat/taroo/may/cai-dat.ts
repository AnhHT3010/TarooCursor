/** Lựa chọn của người dùng, nhớ trong trình duyệt. Không lưu gì về nội dung trang. */
export type KieuDau = 'chan' | 'cham' | 'thuong';
/** Đi theo chuột, hay tự đi chơi quanh trang. */
export type CheDo = 'theo' | 'choi';
export const HANH_DONG = {
  theo: 'Chạy theo con trỏ', bam: 'Vung tay khi bấm ra ngoài', nut: 'Đạp nút khi bấm nút', cuon: 'Lộn nhào khi cuộn trang', lac: 'Chóng mặt khi lắc chuột', nghi: 'Gãi tai, ngồi, ngủ khi để yên',
  vuot: 'Vuốt ve, xách lên', go: 'Xem gõ phím', chon: 'Đo thước khi bôi đen chữ', chep: 'Sao chép', bieuMau: 'Mừng khi lưu được, buồn khi lỗi', trang: 'Chào khi chuyển trang', conTro: 'Đổi điệu bộ theo con trỏ', tui: 'Lấy đồ từ túi thần kỳ', nghich: 'Giỡn lại khi bấm vào Taroo',
} as const;
export type HanhDong = keyof typeof HANH_DONG;
export interface CaiDat {
  /** Tắt thì trang không tải Taroo và dùng con trỏ thật. */
  bat: boolean;
  cheDo: CheDo;
  dau: KieuDau;
  /** Dấu nằm trên Taroo; hiện cả ở ô nhập chữ. */
  tren: boolean; oChu: boolean;
  /** Nút lún nhẹ khi Taroo đạp trúng. */
  lun: boolean;
  /** Chiều cao Taroo, px. 0: để máy tự chọn theo bề rộng màn (xem coThat). */
  co: number;
  /** Tạm dừng tất cả: Taroo đứng yên, con trỏ thật trở lại. */
  dung: boolean;
  hanh: Record<HanhDong, boolean>;
}
/** Cỡ vừa là cỡ mặc định; màn hẹp thì vừa nhỏ lại một bậc. */
export const CO = { nho: 56, vua: 80, lon: 112 } as const;
export const CO_HEP = 64, MAN_HEP = 600;
/** Cỡ đang dùng, px. Người dùng đã chọn cỡ nào thì giữ đúng cỡ đó. */
export const coThat = (co: number, rong: number): number => co || (rong < MAN_HEP ? CO_HEP : CO.vua);
const BAT = Object.fromEntries(Object.keys(HANH_DONG).map((k) => [k, true])) as Record<HanhDong, boolean>;
export const MAC_DINH: CaiDat = { bat: true, cheDo: 'theo', dau: 'chan', tren: true, oChu: false, lun: true, co: 0, dung: false, hanh: BAT };
export const KHOA = 'taroo.cai-dat';
/** Bản 1 luôn ghi cỡ 96 dù chưa ai chọn; từ bản 2, chưa chọn thì cỡ là 0. */
const BAN = 2;
const laObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
/** Đọc chuỗi đã nhớ; thiếu hay hỏng chỗ nào thì chỗ đó lấy mặc định. */
export const hieuCaiDat = (chu: string | null): CaiDat => {
  const o: CaiDat = { ...MAC_DINH, hanh: { ...BAT } };
  let j: unknown;
  try { j = JSON.parse(chu ?? '{}'); } catch { return o; }
  if (!laObj(j)) return o;
  if (j.dau === 'chan' || j.dau === 'cham' || j.dau === 'thuong') o.dau = j.dau;
  if (j.cheDo === 'theo' || j.cheDo === 'choi') o.cheDo = j.cheDo;
  for (const k of ['bat', 'tren', 'oChu', 'dung', 'lun'] as const) if (typeof j[k] === 'boolean') o[k] = j[k];
  if (typeof j.co === 'number' && j.co >= 48 && j.co <= 240 && !(j.ban === undefined && j.co === 96)) o.co = j.co;
  if (laObj(j.hanh)) for (const k of Object.keys(BAT) as HanhDong[]) { const v = j.hanh[k]; if (typeof v === 'boolean') o.hanh[k] = v; }
  return o;
};
export const docCaiDat = (): CaiDat => { try { return hieuCaiDat(localStorage.getItem(KHOA)); } catch { return hieuCaiDat(null); } };
export const nhoCaiDat = (c: CaiDat): void => { try { localStorage.setItem(KHOA, JSON.stringify({ ...c, ban: BAN })); } catch { /* Không nhớ được thì thôi. */ } };
