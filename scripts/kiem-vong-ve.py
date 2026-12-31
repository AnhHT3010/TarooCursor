"""Vòng vẽ không được nhân đôi: cùng một hàm đặt lịch nhiều lần trong một khung thì chỉ chạy một lần, huỷ rồi thì đặt lại được. Cần WK (trình duyệt ẩn): WK=... kiem-vong-ve.py"""
import json, os, re, socket, subprocess, sys, tempfile, time
P = os.path.dirname(os.path.abspath(__file__)) + '/../'; WEB = os.environ.get('WEB', P + 'ra/web')
JS = r"""window.__r=null;(async()=>{const ngu=g=>new Promise(r=>setTimeout(r,g));let n=0,chay=true;
const f=t=>{n++;ds[t]=(ds[t]||0)+1;if(chay){requestAnimationFrame(f);requestAnimationFrame(f)}},ds={};requestAnimationFrame(f);await ngu(400);chay=false;const doi=Math.max(...Object.values(ds));await ngu(200);
let a=0;const g=()=>{a++};cancelAnimationFrame(requestAnimationFrame(g));await ngu(120);const huy=a;requestAnimationFrame(g);await ngu(120);
San.nhe(true);const k=[];let tr=0;await new Promise(ok=>{const h=performance.now()+900,q=t=>{if(tr)k.push(Math.round(t-tr));tr=t;performance.now()<h?requestAnimationFrame(q):ok()};requestAnimationFrame(q)});San.nhe(false);
window.__r={khung:Object.keys(ds).length,lanMoiKhung:doi,huyVanChay:huy,datLai:a,chayPin:[Math.min(...k),Math.max(...k)]}})()"""
with socket.socket() as s: s.bind(('127.0.0.1', 0)); C = s.getsockname()[1]
h = subprocess.Popen([sys.executable, '-m', 'http.server', str(C), '--bind', '127.0.0.1', '-d', WEB], stdout=-3, stderr=-3); time.sleep(.5); f = tempfile.mkdtemp() + '/a.json'
json.dump([dict(wait=500), dict(js=JS), dict(wait=3500), dict(js="return 'KQ '+JSON.stringify(__r)")], open(f, 'w'))
o = subprocess.run([os.environ['WK'], f'http://127.0.0.1:{C}/san.html', '600', '400', f], capture_output=True, text=True).stdout.replace('\\"', '"'); h.kill()
r = json.loads(re.search(r'KQ (\{.*?\})', o)[1]); dat = r['khung'] > 5 and r['lanMoiKhung'] == 1 and r['huyVanChay'] == 0 and r['datLai'] == 1
print('DAT ' if dat else 'HONG', r); sys.exit(not dat)
