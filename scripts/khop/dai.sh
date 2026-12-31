#!/bin/bash
# Dải khung để soi: dai.sh <con> <ảnh ra> <số cột> <động tác...>  (vay<chay: đi từ dáng chạy sang vẫy). GOC: thư mục chứa <con>.json/webp và do.json/webp.
D="$(cd "$(dirname "$0")/../.." && pwd)"; T="${TAM:-${TMPDIR:-/tmp}/taroocursor-khop}/thu-$$"; mkdir -p "$T"; GOC="${GOC:-$D/nhan-vat/khop/tranh}"; WK="${WK:-/tmp/lv-kiem/wk}"; O="${O:-150}"
c=$1; r=$2; n=$3; shift 3; "$D/node_modules/.bin/esbuild" "$D/scripts/khop/thu.ts" --bundle --outfile="$T/thu.js" --log-level=error; ln -sf "$GOC" "$T/g"; echo '<!doctype html><meta charset=utf8><body><script src=thu.js></script>' > "$T/i.html"
P=$((20000 + RANDOM % 20000)); python3 -m http.server $P --bind 127.0.0.1 -d "$T" >/dev/null 2>&1 & H=$!; sleep .5
python3 - "$r" "$n" "$O" "$T/b.json" "$@" <<'P'
import json,sys
r,n,o,f=sys.argv[1:5]; d=sys.argv[5:]; json.dump([{"js":"for(let i=0;i<200&&document.title!='xong';i++)await new Promise(r=>setTimeout(r,30));return 'ms/khung '+window.dai(%s,%s)"%(json.dumps(d),n)},{"wait":120},{"shot":r,"rect":[0,0,int(n)*int(o),len(d)*(int(o)+1)]}],open(f,'w'))
P
"$WK" "http://127.0.0.1:$P/i.html?con=$c&goc=g&o=$O&nen=${NEN:-%23dfe7ee}" $((n * O)) $(($# * (O + 1))) "$T/b.json"; kill $H; rm -rf "$T"
