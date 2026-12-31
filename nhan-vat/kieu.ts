/** Hợp đồng giữa app và một loại nhân vật. Thêm loại mới là thêm một thư mục làm đủ các phần dưới đây. */

export type Man = 'thuong' | 'yen' | 'an';
/** Việc của người dùng có thể gán động tác riêng. */
export type ViecGan = 'bamTrai' | 'bamPhai' | 'cuon' | 'space' | 'go' | 'chep';
/** Tay bạn đang kéo gì. boi: bôi đen chữ, coGian: kéo giãn cửa sổ. */
export type ViecKeo = 'tep' | 'anh' | 'chu' | 'lienKet' | 'cuaSo' | 'coGian' | 'boi';
/** Những thứ nhân vật đỡ được trên đầu. */
export const doDuoc = (k: ViecKeo | null): boolean => k === 'tep' || k === 'anh' || k === 'chu' || k === 'lienKet';
/** Lựa chọn của người dùng cho riêng một nhân vật. */
export interface CaiDatNhanVat {
  /** theo: chạy theo chuột. choi: tự đi chơi, đậu lên cửa sổ. */
  cheDo: 'theo' | 'choi';
  /** Chiều cao, px màn hình. */
  co: number;
  /** Độ rõ, 0..1. */
  doMo: number;
  /** Từ con trỏ tới mép người nhân vật, px; và đứng thấp hơn (+) hay cao hơn (-) con trỏ. */
  cach: number; lech: number;
  /** Số lần nhanh hơn mặc định. */
  tocDo: number; hieuDong: number;
  /** Để yên bao nhiêu giây thì ngủ. */
  ngu: number;
  mau: Record<string, string>;
  hanh: Record<string, boolean>;
  /** Động tác người dùng gán; trống là để nhân vật tự chọn, "khong" là không làm gì. */
  gan: Partial<Record<ViecGan, string>>;
}
/** Hình của nhân vật làm từ ảnh hay emoji. Taroo tự vẽ nên không dùng. */
export interface Nguon { id: string; hinh?: string; emoji?: string;
  /** Có 12 tấm dáng riêng cạnh ảnh chính: <id>-chay1.png, <id>-ngu.png... */
  dang?: boolean }
export interface Neo { x: number; y: number; cao: number }
export interface LoiNoi { dongTac?: string; giay?: number; neo: (n: Neo) => void }

/** Báo lúc chạm vào chỗ bấm: kieu là hiệu ứng riêng của cú đánh, tu là chỗ món đồ bay ra, lai: nhịp lặp lại nên nhẹ hơn. */
export type Cham = (kieu?: string, tu?: [number, number], lai?: boolean) => void;

/** Nhân vật đang sống trên trang. Chuột, cuộn, gõ phím tới dưới dạng sự kiện DOM bình thường. */
export interface The {
  caiDat(c: CaiDatNhanVat): void;
  man(m: Man): void;
  dat(x: number, y: number): void;
  dien(dongTac: string): void;
  viec(v: 'doiApp'): void;
  /** Bạn bắt đầu hay thôi kéo một thứ. */
  keo?(k: ViecKeo | null): void;
  /** Bạn đang nhấn giữ một nút. */
  an?(giu: boolean): void;
  /** Bạn vừa bấm trái ở (x, y): tung cú đạp, đập hay giậm vào đó; cham gọi đúng lúc chạm. Trả false khi không diễn được. */
  dap?(x: number, y: number, cham: Cham): boolean;
  /** Bạn vừa bấm phải. */
  phai?(): void;
  noi(l: LoiNoi | null): void;
  /** Chân ở (x, y); ban: đang chạy nhảy nên chưa bắt chuột; bi: đang bị nhấc lên. */
  o(): { x: number; y: number; cao: number; ban: boolean; bi: boolean; dongTac: string; /** Đang đánh vào chỗ bấm: cú bấm tiếp theo là bấm vào chỗ đó, không phải chọc vào người. */ danh?: boolean; /** Đang mang tệp: chỗ bám còn cách tệp bao xa, px. */ lech?: number; /** Có dây nối với tệp đang kéo: chỗ buộc dây trên người. */ day?: [number, number]; /** Có xe chở tệp: đang kéo từ bên nào (-1 trái tới 1 phải) và chỗ buộc dây trên người. */ xe?: { ben: number; day: [number, number] } };
  huy(): void;
}
/** Một ô nhỏ vẽ nhân vật ở một động tác, dùng trong màn Cài đặt. */
export interface ONho { ve(dongTac: string, t: number): void }
export interface LoaiNhanVat {
  /** dauLen: bộ chọn những phần tử nhân vật được đậu lên, là khung của các cửa sổ thật. */
  tao(c: CaiDatNhanVat, dauLen: string, n: Nguon): The;
  oNho(khung: HTMLElement, mau: Record<string, string>, n: Nguon): ONho;
}
