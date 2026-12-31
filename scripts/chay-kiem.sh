#!/bin/bash
# Chạy bản vừa dựng với thư mục cài đặt riêng để kiểm: scripts/chay-kiem.sh <thư mục tạm>
T="$1"; pkill -TERM -x TarooCursor 2>/dev/null && sleep 1; mkdir -p "$T/kho"
TAROOCURSOR_THU_MUC="$T/kho" TAROOCURSOR_KIEM="$T/tt" nohup "$(dirname "$0")/../ra/TarooCursor.app/Contents/MacOS/TarooCursor" > "$T/log" 2>&1 &
