#!/bin/bash
# Nhờ Codex vẽ mảnh rời: scripts/khop/ve.sh [<con>/dau|<con>/than|<con>/truoc|<con>/quanh|<con>/nguoi|chung/do ...]. Đã có tranh thì bỏ qua; muốn vẽ lại thì dời tranh cũ đi.
O="$(cd "$(dirname "$0")" && pwd)"; N="$O/../../nhan-vat"; G="$N/khop/goc"; TAM="${TAM:-${TMPDIR:-/tmp}/taroocursor-khop}"; CODEX="${CODEX:-codex}"
if [ "$1" = --mot ]; then
  c=${2%/*}; v=${2#*/}; [ -s "$G/$c/$v.webp" ] && exit 0; T="$TAM/$c-$v"; mkdir -p "$T" "$G/$c"; m=$c; [ "$c" = chung ] && m=meo-mun
  python3 -c "import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2])" "$N/thu/goc/$m/mau.webp" "$T/mau.png"; cp "$TAM/de/$c-$v.md" "$T/de.md"; ANH=(-i "$T/mau.png"); k=''; case $v in truoc|quanh) k=dau;; nguoi) k=than;; esac
  [ -n "$k" ] && python3 -c "import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2])" "$G/$c/$k.webp" "$T/to.png" && ANH+=(-i "$T/to.png")
  (cd "$T" && "$CODEX" exec --sandbox workspace-write --skip-git-repo-check -C "$T" "${ANH[@]}" - < de.md > log.txt 2>&1)
  if [ -s "$T/$v.png" ]; then python3 -c "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],lossless=True)" "$T/$v.png" "$G/$c/$v.webp" && echo "xong $c/$v"; else echo "hỏng $c/$v: $(grep -h 'usage limit' "$T/log.txt" | tail -1)"; fi; exit 0
fi
python3 "$O/de.py" "$TAM/de"
[ $# = 0 ] && set -- chung/do $(for c in meo-mun tho hamster vit mo-vit capybara; do echo $c/dau $c/than $c/truoc $c/quanh $c/nguoi; done)
printf '%s\n' "$@" | TAM="$TAM" xargs -P 5 -n 1 "$0" --mot
