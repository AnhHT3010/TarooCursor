import type { LoaiNhanVat } from './kieu';
import { nhanDan } from './nhan-dan/index';
import { taroo } from './taroo/index';
import { thu } from './thu/index';

/** Taroo có bộ xương vẽ bằng code; sáu con trong thu là khung vẽ tay; ảnh hay emoji người dùng thêm là nhãn dán. */
const VE_TAY = ['meo-mun', 'tho', 'hamster', 'vit', 'mo-vit', 'capybara'];
export const tim = (id: string): LoaiNhanVat => (id === 'taroo' ? taroo : VE_TAY.includes(id) ? thu : nhanDan);
/** Tự đọc loại con trỏ và tự đổi điệu bộ. */
export const coXuong = (id: string): boolean => id === 'taroo';
