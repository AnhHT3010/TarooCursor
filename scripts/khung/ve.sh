#!/bin/bash
# Nhờ Codex vẽ tiếp các bảng khung còn thiếu, xong trọn từng con: scripts/khung/ve.sh [con ...]
# Mỗi động tác hai bảng 8 khung (<việc>.webp và <việc>-giua.webp) ghi vào nhan-vat/thu/goc. Hết lượt Codex thì tự dừng; chạy lại là vẽ tiếp chỗ còn thiếu.
O="$(cd "$(dirname "$0")" && pwd)"; G="$O/../../nhan-vat/thu/goc"; TAM="${TAM:-${TMPDIR:-/tmp}/taroocursor-ve}"; CODEX="${CODEX:-codex}"
VIEC="chay dung vay vui mang day an cuon nhac chong go vuot chi rieng om ngu chup chay-xuong chay-len"
if [ "$1" = --mot ]; then # --mot <con>/<việc>[-giua]
  [ -e "$TAM/het" ] && exit 0
  c=${2%/*}; v=${2#*/}; k=${v%-giua}; [ -s "$G/$c/$v.webp" ] && exit 0
  T="$TAM/$c-$v"; mkdir -p "$T"; sips -s format png "$G/$c/mau.webp" --out "$T/mau.png" >/dev/null; A="$T/mau.png"
  if [ "$v" = "$k" ]; then cp "$TAM/de/$c/$v.md" "$T/de.md"; else
    [ -s "$G/$c/$k.webp" ] || exit 0
    sips -s format png "$G/$c/$k.webp" --out "$T/chinh.png" >/dev/null; A="$T/chinh.png,$A"; cp "$O/giua.md" "$T/de.md"; [ "$k" = cuon ] && sed -i '' 's/cell 8 = between 8 and 1/cell 8 = identical to key 8/' "$T/de.md"
  fi
  R="$T/$v.png"; [ "$v" = "$k" ] || R="$T/giua.png"
  (cd "$T" && "$CODEX" exec --sandbox workspace-write --skip-git-repo-check -C "$T" -i "$A" - < de.md > log.txt 2>&1)
  if [ -s "$R" ]; then python3 -c "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=95,method=5)" "$R" "$G/$c/$v.webp" && echo "xong $c/$v"; rm -rf "$T"
  elif grep -q "usage limit" "$T/log.txt"; then touch "$TAM/het"; grep -h "usage limit" "$T/log.txt" | tail -1; else echo "hỏng $c/$v"; fi
  exit 0
fi
mkdir -p "$TAM"; rm -f "$TAM/het"; python3 "$O/de.py" "$TAM/de"; [ $# = 0 ] && set -- meo-mun capybara tho hamster vit mo-vit
for c in "$@"; do
  for d in "" -giua; do for v in $VIEC; do echo "$c/$v$d"; done | TAM="$TAM" xargs -P 6 -n 1 "$0" --mot; done
  echo "$c: $(ls "$G/$c"/*.webp | grep -vc mau.webp)/38 bảng"; [ -e "$TAM/het" ] && exit 1
done; exit 0
