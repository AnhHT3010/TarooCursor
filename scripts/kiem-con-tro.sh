#!/bin/bash
# Kiểm con trỏ gốc luôn được trả: scripts/kiem-con-tro.sh <thư mục tạm>. Ba ca: thoát thường, bị giết ngang, mất thư mục cài đặt khi đang chạy.
cd "$(dirname "$0")/.."; T="$1"; A="ra/TarooCursor.app/Contents/MacOS/TarooCursor"
hinh() { "$A" --xem-con-tro; }
pkill -TERM -x TarooCursor; sleep 1; GOC=$(hinh); hong=0
for ca in "TERM giu" "KILL giu" "TERM xoa" "KILL xoa"; do
  set -- $ca; ./scripts/chay-kiem.sh "$T"; sleep 2.5; GIUA=$(hinh); [ "$2" = xoa ] && rm -rf "$T/kho"
  P=$(pgrep -x TarooCursor | head -1); pkill -$1 -f 'MacOS/TarooCursor$'; sleep 1.2; SAU=$(hinh)
  if [ "$GIUA" != "$GOC" ] && [ "$SAU" = "$GOC" ]; then echo "DAT  $ca"; else echo "HONG $ca | $GOC | $GIUA | $SAU"; hong=1; fi
done; exit $hong
