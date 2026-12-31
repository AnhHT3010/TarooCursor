import type { CaiDat } from './cai-dat';
import type { TenDongTac } from './dong-tac';

/** Kiểu dữ liệu dùng chung của linh vật. Không phụ thuộc thư viện nào. */

/** Tám hướng theo la bàn trên màn hình: E sang phải, S quay mặt về người xem. */
export type Dir = 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW' | 'S' | 'SE';
/** Đầu có thêm bốn góc giữa để quay không nhoè. */
export type HuongDau = Dir | 'ESE' | 'ENE' | 'WSW' | 'WNW';
export type LayerName = 'dau' | 'than' | 'duoi';

/** Đường bao đo từ tranh: x, y liên tiếp, px của tranh; gốc là giữa cổ, ngang mặt đất. */
type Duong = number[];
export interface Lop { D: Duong[]; L: Duong[]; C: Duong[] }
export interface Mat { id: string; E: Duong; D: Duong; con: number[]; trong: number; sang: number[] | null }
export interface GocNhin {
  goc: number[];
  /** Bốn góc giữa chỉ có lớp đầu. */
  lop: { dau: Lop; than?: Lop; duoi?: Lop };
  vong: { dau: Duong; than?: Duong; duoi?: Duong };
  moc: Record<string, number[]>;
  mat: Mat[];
}
export interface Mau { vien: string; cam: string; kem: string; trang: string; hoPhach: string }
export interface Tranh { mau: Mau; goc: Record<HuongDau, GocNhin> }

/** Tư thế nhỏ lúc đứng. Góc tính bằng độ, dịch chuyển tính bằng px của tranh (đứng cao ~ 435). */
export interface Pose {
  /** Hít vào -1..1, nghiêng thân sang ngang. */
  tho: number; nghieng: number;
  /** Đầu: dịch, nghiêng, và mặt trượt trên khối đầu khi ngó. */
  dauX: number; dauY: number; dauNghieng: number; matX: number; matY: number;
  taiT: number; taiP: number; duoi: number;
  /** Mi mắt 0 mở .. 1 nhắm; con ngươi -1..1. */
  mi: number; ngoX: number; ngoY: number;
  /** Mắt nhắm cong lên khi cười 0..1; đuôi cuộn đều cả chiều dài, độ. */
  vui?: number; cuon?: number;
  /** Vẻ mặt dỗi, 0..1. */
  buon?: number;
  /** Mắt xoáy 0..1 và pha quay của nó. */
  xoay?: number; pha?: number;
}

/** thuong: chơi như thường. yen: màn đọc, học, ngồi yên ở góc và chỉ đáp khi được đụng tới. an: ẩn hẳn, trả con trỏ thật. */
export type ManHinh = 'thuong' | 'yen' | 'an';
/** Đỉnh đầu Taroo trên màn hình, và chiều cao đang dùng: chỗ gắn đuôi bong bóng. */
export interface NeoNoi { x: number; y: number; cao: number }
/** Một lượt nói. Bộ máy lo dáng và chỗ đứng; chữ và bong bóng do trang vẽ, gắn theo điểm neo. */
export interface LoiNoi {
  /** Động tác lúc mở lời; giay: thời gian giữ với động tác lặp. */
  dongTac?: TenDongTac; giay?: number;
  /** Gọi ngay khi bắt đầu nói, rồi mỗi khi điểm neo đổi chỗ (cuộn trang, bị xách đi, đổi cỡ màn). */
  neo?: (n: NeoNoi) => void;
}

/** Việc của trang: đang chờ, thôi chờ, được, lỗi, vừa chép, vừa chuyển trang, đã lưu, đã xoá, tải lên, tải về, tìm kiếm, cần chỉ đường. */
export type ViecTrang = 'cho' | 'thoi' | 'duoc' | 'loi' | 'chep' | 'trang' | 'luu' | 'xoa' | 'taiLen' | 'taiXuong' | 'tim' | 'giup';

export interface MascotOptions {
  /** Phần tử chứa. Bỏ trống thì linh vật đứng ở góc phải dưới của trang. */
  root?: HTMLElement;
  /** Chiều cao cả tai, px CSS. Bỏ trống: 80, màn hẹp 64. */
  size?: number;
  zIndex?: number;
  /** Nhìn theo con trỏ. Mặc định true. */
  follow?: boolean;
  /** Hướng lúc đầu. Mặc định S. */
  facing?: Dir;
  bones?: boolean;
  /** Bộ chọn các phần tử Taroo được đậu lên khi tự đi chơi. Bỏ trống: đầu đề, thẻ, nút. */
  cho?: string;
  /** Bộ chọn thêm những vùng luôn dùng con trỏ thật. */
  conTroThat?: string;
  /** Màn hình đang mở (xem setScreen). */
  screen?: ManHinh;
  /** Lựa chọn của người dùng (xem cai-dat.ts). */
  settings?: Partial<CaiDat>;
}
export interface Mascot {
  destroy(): void;
  /** Tay chủ đang bận kéo đồ hay giữ nút: gác mọi phản ứng khác tới khi thả. */
  khoa(on: boolean): void;
  setEnabled(on: boolean): void;
  setSize(px: number): void;
  setBones(on: boolean): void;
  setFollow(on: boolean): void;
  /** Quay về một hướng và giữ, cho tới khi con trỏ di chuyển lại (nếu đang nhìn theo). */
  face(dir: Dir): void;
  /** Đổi lựa chọn đang dùng; phần không nêu giữ nguyên. Việc nhớ lại là của trang (nhoCaiDat). */
  setSettings(c: Partial<CaiDat>): void;
  /** Chơi một động tác; giay: thời gian giữ với động tác lặp. */
  play(ten: TenDongTac, giay?: number): void;
  /** Báo việc của trang (xem ViecTrang). */
  react(k: ViecTrang): void;
  setScreen(m: ManHinh): void;
  /** App desktop: đặt Taroo đứng ngay tại một điểm (khi đổi màn hình, khi gọi lại gần). */
  dat(x: number, y: number): void;
  /** Điểm trên đỉnh đầu, toạ độ màn hình: chỗ gắn đuôi bong bóng lời nói. */
  anchor(): { x: number; y: number };
  /** Bắt đầu nói: đứng yên, quay mặt nhìn chủ, thôi đáp chuột và cuộn. null: nói xong, chơi tiếp. */
  say(loi: LoiNoi | null): void;
  readonly enabled: boolean;
  readonly settings: CaiDat;
  /** Trạng thái hiện tại, để soi và kiểm thử. */
  inspect(): { dir: Dir; body: number; head: number; running: boolean; reduced: boolean; frames: number; frameMs: number; action: TenDongTac; x: number; y: number; speed: number };
}
