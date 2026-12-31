# Đo độ mượt: scripts/do-muot.py <thư mục tạm> [nhân vật ...]. Chạy sau chay-kiem.sh.
# khung: số khung hình; p95, max: khoảng cách giữa hai khung (ms, đều là 16.7); rot: số khung rớt; viecMs: công mỗi khung; lech: đi càng đều càng gần 0.
import json, os, re, subprocess, sys, time
T = sys.argv[1]; f = T + '/tt'
def lenh(*l):
    open(f + '.tmp', 'w').write('\n'.join(l)); os.rename(f + '.tmp', f + '.lenh'); h = time.time() + 5
    while os.path.exists(f + '.lenh'):
        if time.time() > h: sys.exit('App không trả lời.')
        time.sleep(.03)
def xem():
    for _ in range(40):
        try: return json.loads(re.search(r'web (.*)', open(f).read())[1])
        except Exception: time.sleep(.05)
def cpu():
    o = subprocess.run(['ps', '-axo', 'pid,time,command'], capture_output=True, text=True).stdout; app = subprocess.run(['pgrep', '-x', 'TarooCursor'], capture_output=True, text=True).stdout.split()
    def g(t): a = [float(v) for v in t.split(':')]; return sum(v * 60 ** i for i, v in enumerate(reversed(a)))
    return sum(g(l.split()[1]) for l in o.splitlines() if l.split()[0] in app)
lenh('khoa')
for con in sys.argv[2:] or ['taroo', 'meo-mun']:
    lenh('nhan-vat ' + con, 'che-do theo', "js San.keo(null);San.goiLai(900,500)"); time.sleep(2.5)
    for ten, l in (('đứng yên', []), ('đi theo', ['luot 4']), ('kéo tệp', ["js San.keo('tep')", 'luot 4 giu'])):
        c = cpu(); lenh(*l, 'js San.doMuot(3.5)'); time.sleep(4.2); print(f'{con:9}{ten:9}', xem()['muot'], 'app %.0f%%' % ((cpu() - c) / 4.2 * 100), flush=True)
        if 'tep' in ''.join(l): lenh('js San.keo(null)')
