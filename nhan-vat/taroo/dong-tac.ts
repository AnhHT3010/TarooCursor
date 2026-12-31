import { CHINH, DONG_TAC, PHU, TUI_KY, NGHICH, type TenDongTac } from './may/index';

/** Động tác cần có việc thật đi kèm (nút, món đồ dưới đất, đang bị nhấc) thì không diễn riêng được. */
const BO = new Set<TenDongTac>(['dung', 'di', 'chay', 'dap', 'dapTay', 'rinh', 'nhac', 'roi', 'tha', 'roiDu', 'tiepDu', 'doc', 'cuonThuoc', 'tuotTay', 'nhatDo', 'omDo', 'dapTro', 'lan', 'van', 'bong', 'taiLen', 'taiXuong']);
/** Tên gốc viết cho trang web; ở đây đặt lại cho đúng với việc bấm để xem diễn. */
const TEN: Partial<Record<TenDongTac, string>> = {
  tayTrai: 'Vẫy tay trái', tayPhai: 'Vẫy tay phải', haiTay: 'Giơ hai tay', nga: 'Chóng mặt, ngã', goi: 'Gọi bạn', chup: 'Chụp ảnh', dongDau: 'Đóng dấu', quet: 'Quét chổi', timKiem: 'Ngó ống nhòm', mua: 'Che ô dưới mưa',
  bongDen: 'Nảy ra ý hay', banDo: 'Mở bản đồ', cuonGiay: 'Cuộn giấy', the: 'Giơ thẻ câu hỏi', khuya: 'Đội mũ ngủ, cầm đèn lồng', lucTui: 'Lục túi', giatMinh: 'Giật mình', vap: 'Vấp ngã, đổ túi', phuiTay: 'Phủi tay', gai: 'Gãi tai', go: 'Nhìn bàn phím', chep: 'Ghi chép', buon: 'Lắc đầu', ngac: 'Ngạc nhiên', menu: 'Chỉ trỏ',
};
const nhom = (ten: string, ds: readonly TenDongTac[]) => ds.filter((k) => !BO.has(k)).map((k) => ({ khoa: k, ten: TEN[k] ?? DONG_TAC[k].ten, nhom: ten }));
export const DANH_SACH = [...nhom('Cơ bản', CHINH), ...nhom('Túi thần kỳ', TUI_KY.filter((k) => !CHINH.includes(k))), ...nhom('Giỡn', NGHICH), ...nhom('Điệu bộ', PHU)];
