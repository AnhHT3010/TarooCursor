/** Động tác của các con vẽ tay. nhip: giây cho hết một lượt khung; lap: lặp tới khi có việc khác. */
export interface DongTac { ten?: string; bang: string; nhip: number; dai?: number }
export const DONG_TAC: Record<string, DongTac> = {
  vay: { ten: 'Vẫy tay', bang: 'vay', nhip: 0.8, dai: 1.6 },
  vui: { ten: 'Nhảy mừng', bang: 'vui', nhip: 0.95, dai: 0.95 },
  chi: { ten: 'Chỉ tay', bang: 'chi', nhip: 1.2, dai: 1.2 },
  rieng: { ten: 'Động tác riêng', bang: 'rieng', nhip: 1.6, dai: 1.6 },
  cuon: { ten: 'Cuộn tròn rồi lăn', bang: 'cuon', nhip: 0.45, dai: 1.7 },
  chup: { ten: 'Chụp ảnh', bang: 'chup', nhip: 1.4, dai: 1.4 },
  thaTim: { ten: 'Thả tim', bang: 'vuot', nhip: 1.2, dai: 1.2 },
  phao: { ten: 'Bắn pháo giấy', bang: 'vui', nhip: 0.95, dai: 0.95 },
  giat: { ten: 'Giật mình', bang: 'nhac', nhip: 0.9, dai: 0.6 },
  chong: { ten: 'Chóng mặt', bang: 'chong', nhip: 1, dai: 2 },
  go: { ten: 'Gõ phím', bang: 'go', nhip: 0.5 },
  vuot: { ten: 'Được vuốt ve', bang: 'vuot', nhip: 1.3 },
  ngu: { ten: 'Ngủ', bang: 'ngu', nhip: 2.6 },
  // Tên dùng chung với nhân vật nhãn dán, không hiện trong danh sách chọn.
  lac: { bang: 'nhac', nhip: 0.9, dai: 0.6 }, phong: { bang: 'vui', nhip: 0.95, dai: 0.95 }, nhay: { bang: 'vui', nhip: 0.95, dai: 0.95 },
  // Tay bạn đang giữ nút, kéo tệp, kéo cửa sổ.
  an: { bang: 'an', nhip: 0.6 }, om: { bang: 'om', nhip: 1.6 }, mang: { bang: 'mang', nhip: 1 }, day: { bang: 'day', nhip: 0.8 },
  nhac: { bang: 'nhac', nhip: 1.1 }, roi: { bang: 'nhac', nhip: 0.6 }, bay: { bang: 'chay', nhip: 0 }, chay: { bang: 'chay', nhip: 1 }, dung: { bang: 'dung', nhip: 1.8 },
};
export const DANH_SACH = Object.entries(DONG_TAC).filter(([, d]) => d.ten).map(([khoa, d]) => ({ khoa, ten: d.ten!, nhom: 'Động tác' }));
