/** Dáng của nhân vật nhãn dán: dịch (phần của bề cao), xoay (độ), nén giãn. Chân luôn là tâm biến đổi. */
export interface Dang { x: number; y: number; g: number; sx: number; sy: number;
  /** Độ cao của tâm xoay, phần của bề cao. */
  tam?: number }
/** Độ dài một lượt, giây. Không có ở đây là động tác lặp. */
export const DAI: Record<string, number> = { nhay: 0.75, xoay: 0.8, lac: 0.9, giat: 0.55, phong: 0.7, vui: 1.3, thaTim: 1.1, phao: 1.2, chong: 1.8, dap: 0.4, gat: 1.1, vay: 1.4, chi: 1.3, chup: 1.3, cuon: 0.9 };
/** Động tác nào dùng tấm dáng nào. Không có ở đây thì dùng ảnh chính. */
const TAM: Record<string, string> = { vay: 'vay', chi: 'chi', chup: 'chup', nhay: 'vui', vui: 'vui', phao: 'vui', bay: 'vui', thaTim: 'vuot', vuot: 'vuot', go: 'go', gat: 'go', chong: 'chong', ngu: 'ngu', nhac: 'nhac', roi: 'nhac', giat: 'nhac', cuon: 'cuon', xoay: 'cuon' };
export const TEN_TAM = ['chay1', 'chay2', ...new Set(Object.values(TAM))];
export const tam = (ten: string, t: number): string => (ten === 'chay' || ten === 'mang' ? (Math.floor(t) % 2 ? 'chay2' : 'chay1') : TAM[ten] ?? '');
export const DANH_SACH = [['vay', 'Vẫy tay'], ['nhay', 'Nhảy lên'], ['chi', 'Rón rén chỉ tay'], ['cuon', 'Lăn tròn'], ['chup', 'Chụp ảnh'], ['xoay', 'Xoay một vòng'], ['lac', 'Lắc lư'], ['vui', 'Nhảy mừng'], ['thaTim', 'Thả tim'], ['phao', 'Bắn pháo giấy'], ['phong', 'Phồng to'], ['giat', 'Giật mình'], ['chong', 'Chóng mặt'], ['gat', 'Gật gù'], ['go', 'Gõ phím'], ['vuot', 'Được vuốt ve'], ['ngu', 'Ngủ']].map(([khoa, ten]) => ({ khoa: khoa!, ten: ten!, nhom: 'Động tác' }));

const S = Math.sin, PI = Math.PI;
/** t: giây trong động tác (hoặc pha bước chạy); giay: đồng hồ chung cho nhịp thở. */
export const dang = (ten: string, t: number, giay: number): Dang => {
  const tho = S(giay * 2) * 0.012, d: Dang = { x: 0, y: 0, g: 0, sx: 1 - tho, sy: 1 + tho }, k = Math.min(1, t / (DAI[ten] ?? 1));
  const nhun = (a: number): void => { d.sx *= 1 + a; d.sy *= 1 - a; };
  switch (ten) {
    case 'chay': case 'mang': { const h = Math.abs(S(t * PI)); d.y = h * 0.16; d.g = S(t * PI) * (Math.floor(t) % 2 ? 1 : -1) * 5; nhun((0.35 - h) * 0.16); break; }
    case 'nhay': d.y = S(k * PI) * 0.45; nhun(k < 0.12 || k > 0.88 ? 0.16 : -0.08); break;
    case 'bay': nhun(-0.08); d.g = -8; break;
    case 'cuon': d.g = 360 * k; d.tam = 0.3; break;
    case 'vay': d.g = S(k * PI * 6) * 5; nhun(-0.04 * S(k * PI)); break;
    case 'day': nhun(S(giay * 8) * 0.03); d.g = -8; break;
    case 'chi': d.x = S(k * PI) * 0.1; nhun(S(k * PI * 4) * 0.03); break;
    case 'chup': nhun(k > 0.4 && k < 0.55 ? 0.08 : 0); break;
    case 'xoay': d.g = 360 * (k * k * (3 - 2 * k)); d.tam = 0.4; d.y = S(k * PI) * 0.3; break;
    case 'lac': d.g = S(k * PI * 4) * 14 * (1 - k * 0.5); break;
    case 'vui': d.y = Math.abs(S(k * PI * 3)) * 0.3; d.g = S(k * PI * 3) * 9; nhun((0.3 - Math.abs(S(k * PI * 3))) * 0.2); break;
    case 'thaTim': case 'phao': nhun(S(k * PI * 2) * 0.14 * (1 - k)); d.y = Math.max(0, S(k * PI * 2 - PI)) * 0.12; break;
    case 'phong': { const a = S(k * PI) * 0.22; d.sx += a; d.sy += a; break; }
    case 'giat': d.y = S(Math.min(1, k * 1.6) * PI) * 0.22; nhun(-0.14 * S(k * PI)); d.g = S(k * PI * 6) * 4; break;
    case 'chong': d.g = S(t * 9) * 16 * (1 - k * 0.6); d.x = S(t * 5) * 0.08; nhun(0.06); break;
    case 'dap': nhun(0.2 * Math.exp(-k * 4) * Math.cos(k * 9)); break;
    case 'gat': d.g = Math.abs(S(k * PI * 2)) * 10; break;
    case 'go': nhun(Math.abs(S(giay * 9)) * 0.09); break;
    case 'vuot': d.g = S(giay * 6) * 5; nhun(0.05 + S(giay * 6) * 0.03); break;
    case 'nhac': d.g = S(giay * 5) * 9; nhun(-0.09); break;
    case 'roi': nhun(-0.12); d.g = S(giay * 7) * 7; break;
    case 'ngu': d.g = 9; nhun(0.13 + S(giay * 1.5) * 0.025); break;
  }
  return d;
};
