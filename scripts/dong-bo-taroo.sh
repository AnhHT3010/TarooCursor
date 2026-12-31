#!/bin/bash
# Chép bộ máy Taroo từ repo Stride sang đây, rồi vá những chỗ app desktop cần:
# hàm dat(x, y), và TUY: các thông số người dùng kéo được bằng thanh trượt.
# Repo Stride chỉ được đọc, không bị sửa.
set -euo pipefail
cd "$(dirname "$0")/.."
NGUON="${1:-../01-tro-ly-nghe-nghiep/packages/mascot/src}"
DICH=nhan-vat/taroo/may
[ -f "$NGUON/index.ts" ] || { echo "Không thấy bộ máy ở $NGUON" >&2; exit 1; }
TAM=$(mktemp -d); trap 'rm -rf "$TAM"' EXIT
cp "$NGUON"/*.ts "$TAM"/
python3 - "$TAM" <<'PY'
import sys, pathlib
d = pathlib.Path(sys.argv[1])
def thay(ten, cu, moi):
    f = d / ten; s = f.read_text()
    if s.count(cu) != 1: sys.exit(f'{ten}: không thấy đúng một chỗ để vá: {cu[:60]!r}. Bộ máy đã đổi, xem lại scripts/dong-bo-taroo.sh')
    f.write_text(s.replace(cu, moi))
thay('kieu.ts', '  setScreen(m: ManHinh): void;\n', '  setScreen(m: ManHinh): void;\n  /** App desktop: đặt Taroo đứng ngay tại một điểm (khi đổi màn hình, khi gọi lại gần). */\n  dat(x: number, y: number): void;\n')
thay('index.ts', "    anchor: () => {", "    dat: (x1, y1) => { boDo(); nhay = null; daoToi = null; dau2 = null; da = null; roi = null; di = false; xe = null; toc = vx = vy = 0; x = x1; y = y1; if (!nam) giuTrong(); dichX = x; dichY = y; datCho(); wake(); },\n    anchor: () => {")
thay('index.ts', 'let shared: Figure | null = null;', '''/** Thông số người dùng chỉnh. cach: từ con trỏ tới mép người, px. lech: đứng thấp (+) hay cao (-) hơn, px. toc, nghi, hieuDong: số lần nhanh hơn mặc định. toi: vừa đổi khoảng cách, đi tới chỗ mới ngay. */
export const TUY = { cach: 50, lech: 0, toc: 1, nghi: 1, hieuDong: 1, toi: false };
let shared: Figure | null = null;''')
thay('index.ts', 'const w = H * 0.5 + 30; let tx', 'const w = H * 0.25 + TUY.cach; let tx')
thay('index.ts', 'y: clamp(p.y + H * (0.42 + h),', 'y: clamp(p.y + TUY.lech + H * (0.42 + h),')
thay('index.ts', 'xa0 = nut ? 5 : H * 0.75;', 'xa0 = nut || TUY.toi ? 3 : H * 0.75; TUY.toi = false;')
thay('index.ts', '150 + d * 2.1, 1500), tang = muon > toc ? 2600 : 5200;', '150 + d * 2.1, 1500) * TUY.toc, tang = (muon > toc ? 2600 : 5200) * TUY.toc;')
thay('index.ts', 'di ? 0 : yen + dt;', 'di ? 0 : yen + dt * TUY.nghi;')
thay('index.ts', 'viec = { ten, het: t + giay, ngo }', 'viec = { ten, het: t + giay / TUY.hieuDong, ngo }')
PY
mkdir -p "$DICH"; rm -f "$DICH"/*.ts; cp "$TAM"/*.ts "$DICH"/
echo "Đã chép $(ls "$DICH" | wc -l | tr -d ' ') file vào $DICH"
