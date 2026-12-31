#!/bin/bash
# Đổi logo app: scripts/doi-logo.sh <số>, chọn trong tai-nguyen/logo/mau/bang.png. Sau đó chạy lại scripts/dong-goi.sh.
set -euo pipefail
cd "$(dirname "$0")/../tai-nguyen"
N="logo/mau/${1:?Thiếu số mẫu, ví dụ 5}.png"; [ -f "$N" ] || { echo "Không có mẫu $1" >&2; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/a.iconset"
# Ô vuông bo góc chiếm 824/1024 theo khung biểu tượng của macOS.
python3 - "$N" "$T/a.png" <<'PY'
import sys
from PIL import Image
a = Image.open(sys.argv[1]).convert('RGBA'); a = a.crop(a.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox()).resize((824, 824), Image.LANCZOS)
b = Image.new('RGBA', (1024, 1024)); b.paste(a, (100, 100)); b.save(sys.argv[2]); a.resize((256, 256), Image.LANCZOS).save('logo/bieu-tuong.png')
PY
for s in 16 32 128 256 512; do sips -Z $s "$T/a.png" --out "$T/a.iconset/icon_${s}x$s.png" >/dev/null; sips -Z $((s * 2)) "$T/a.png" --out "$T/a.iconset/icon_${s}x$s@2x.png" >/dev/null; done
iconutil -c icns "$T/a.iconset" -o TarooCursor.icns; echo "Đã đổi sang mẫu $1"
