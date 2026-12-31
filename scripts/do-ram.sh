#!/bin/bash
# Bộ nhớ thật (footprint, số Activity Monitor hiện) của app đang chạy và các tiến trình WebKit nó mở.
python3 - <<'P'
import ctypes, re, subprocess as sp
chu = ctypes.CDLL('/usr/lib/libSystem.dylib').responsibility_get_pid_responsible_for_pid
r = lambda *a: sp.run(a, capture_output=True, text=True).stdout
tuoi = lambda p: sum(int(v) * n for v, n in zip(reversed(re.split('[:-]', r('ps', '-o', 'etime=', '-p', str(p)).strip() or '0')), (1, 60, 3600, 86400)))
app = [int(p) for p in r('pgrep', '-x', 'TarooCursor').split()]; goc = {chu(p) for p in app}; t0 = max(map(tuoi, app), default=0)
# Cùng chủ với app và mở sau app: đúng là tiến trình WebKit của nó, kể cả khi app được mở từ dòng lệnh.
ds = app + [int(p) for p in r('pgrep', '-f', 'com.apple.WebKit').split() if chu(int(p)) in goc and tuoi(p) <= t0 + 1]; tong = 0
for p in ds:
    m = re.search(r'Footprint: ([\d.]+) ([KMG])B', r('footprint', '-p', str(p)))
    if m: v = float(m[1]) * {'K': 1 / 1024, 'M': 1, 'G': 1024}[m[2]]; tong += v; print(f"{v:7.1f} MB  {r('ps', '-o', 'comm=', '-p', str(p)).strip().split('/')[-1]}")
print(f'{tong:7.1f} MB  tổng')
P
