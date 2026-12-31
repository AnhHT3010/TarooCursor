"""Đo lúc nhân vật chạy theo chuột trên từng màn hình: nhịp vẽ, khung lỡ, CPU từng tiến trình. Chạy sau chay-kiem.sh: do-chay.py <thư mục tạm> [nhân vật...]"""
import json, os, re, subprocess as sp, sys, time
f = sys.argv[1] + '/tt'
def lenh(*l):
    open(f + '.tmp', 'w').write('\n'.join(l)); os.rename(f + '.tmp', f + '.lenh')
    while os.path.exists(f + '.lenh'): time.sleep(.03)
def cpu():
    # Giây CPU đã dùng của app và các tiến trình WebKit mới nhất (của app vừa mở).
    r = lambda *a: sp.run(a, capture_output=True, text=True).stdout; ds = {}
    for l in r('ps', '-axo', 'pid=,time=,comm=').splitlines():
        p, t, c = l.split(None, 2); n = c.split('/')[-1]
        if n in ('TarooCursor', 'com.apple.WebKit.GPU', 'com.apple.WebKit.WebContent', 'WindowServer'): ds.setdefault(n, {})[int(p)] = sum(float(v) * k for v, k in zip(reversed(t.split(':')), (1, 60, 3600)))
    return {n: v[max(v)] if n != 'TarooCursor' else sum(v.values()) for n, v in ds.items()}
def do(ten, giay, *l):
    lenh(f'js San.doMuot({giay})', *l); a = cpu(); time.sleep(giay); b = cpu(); time.sleep(.8)
    m = json.loads(re.search(r'web (.*)', open(f).read())[1])['muot']
    print(f'{ten:20} nhịp {m["p50"]} ms, lỡ {m["lo"]}/{m["khung"]}, dài nhất {m["dai"]}, js {m["viecMs"]} ms | CPU%', {k.split('.')[-1]: round((b[k] - a.get(k, 0)) / giay * 100) for k in b}, flush=True)
lenh('khoa'); time.sleep(.5)
for man in (0, 1):
    for con in sys.argv[2:] or ('taroo', 'capybara'):
        lenh('nhan-vat ' + con, f'man-hinh {man}'); time.sleep(2); do(f'màn {man} {con} chạy', 4, 'luot 4')
