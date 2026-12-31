"""Phim soi trên sân thật với đồng hồ giả: phim.py <con> <ảnh ra> <cảnh...>. Cảnh: bam (bấm trái, lần sau là đòn sau), don (bấm dồn dập), phai, keo (kéo tệp), giu (giữ nút).
Mỗi cảnh một hàng; chữ thập đỏ là chỗ bấm, ô trắng là tệp macOS vẽ dưới con trỏ. Cần WK (bản biên dịch wk.swift). WEB: thư mục web đã dựng. CO: chiều cao."""
import json, os, shutil, socket, subprocess, sys, tempfile, time
from PIL import Image
P = os.path.dirname(os.path.abspath(__file__)) + '/../../'; WK = os.environ['WK']; WEB = os.environ.get('WEB', P + 'ra/web'); CO = int(os.environ.get('CO', 150)); COT = int(os.environ.get('COT', 10))
TRUOC = r"""(()=>{let gio=1000,so=0;const hang=new Map(),hen=new Map();performance.now=()=>gio;Date.now=()=>gio;window.requestAnimationFrame=f=>{hang.set(++so,f);return so};window.cancelAnimationFrame=i=>hang.delete(i);
window.setTimeout=(f,g=0,...a)=>{hen.set(++so,{f:()=>f(...a),t:gio+g});return so};window.clearTimeout=i=>hen.delete(i);window.setInterval=(f,g)=>{const i=++so;hen.set(i,{f,t:gio+g,l:g});return i};window.clearInterval=i=>hen.delete(i);const dau=new Map();
window.toi=ms=>{for(const den=gio+ms;gio<den-1e-6;){gio+=Math.min(25/3,den-gio);for(const[i,h]of[...hen])if(h.t<=gio&&hen.has(i)){if(h.l)h.t+=h.l;else hen.delete(i);h.f()}const ds=[...hang.values()];hang.clear();for(const f of ds)f(gio);for(const a of document.getAnimations()){if(!dau.has(a)){a.pause();dau.set(a,gio)}a.currentTime=gio-dau.get(a)}}}})();"""
con, ra, *canh = sys.argv[1:]; T = tempfile.mkdtemp(); shutil.copytree(WEB, T + '/w'); open(T + '/w/truoc.js', 'w').write(TRUOC); h = open(T + '/w/san.html').read(); open(T + '/w/san.html', 'w').write(h.replace('<script src="san.js">', '<script src="truoc.js"></script><script src="san.js">'))
W, H = 1000, 700; X, Y = 500, 380; caiDat = json.dumps(dict(nguon=dict(id=con), macDinh={}, doMo=1, batChuot=True, caiDat=dict(cheDo='theo', co=CO, doMo=1, cach=50, lech=0, tocDo=.8, hieuDong=.7, ngu=46, mau={}, hanh={}, gan={})))
st = [dict(js=f"document.body.style.background='#dfe7ee';Math.random=()=>.3;San.caiDat({caiDat});toi(50)"), dict(wait=500), dict(js=f"""window.dauX=(x,y,tep)=>{{let e=document.getElementById('dd');if(!e){{e=document.createElement('div');e.id='dd';document.body.append(e)}}e.style.cssText=`position:fixed;left:${{x}}px;top:${{y}}px;z-index:9`;e.innerHTML=tep?'<div style="position:absolute;left:-26px;top:-32px;width:52px;height:64px;background:#fff;border:1px solid #9aa;border-radius:4px;box-sizing:border-box"></div>':'<div style="position:absolute;left:-9px;top:-1px;width:18px;height:2px;background:red"></div><div style="position:absolute;left:-1px;top:-9px;width:2px;height:18px;background:red"></div>'}};
window.dung=()=>{{San.keo(null);San.conTro('default');San.goiLai({X},{Y});San.chuot('di',{X},{Y});toi(3500)}}""")]
anh = []; O = int(CO * 2.7)
def chup(i, j, cx=X, cy=Y): f = f'{T}/{i}-{j}.png'; anh.append((i, j, f)); st.append(dict(shot=f, rect=[max(0, min(W - O, cx - O / 2)), max(0, min(H - O, cy - O * .52)), O, O]))
for i, c in enumerate(canh):
    st.append(dict(js=f"dung();dauX({X},{Y},{str(c.startswith('keo')).lower()})"))
    if c[:3] in ('bam', 'don', 'pha'):
        n = 0; nut = 2 if c[:3] == 'pha' else 0; b = f"San.chuot('nhan',{X},{Y},{nut});San.chuot('nha',{X},{Y},{nut});"
        st.append(dict(js=f"for(let i=0;i<{n};i++){{{b}toi(3200)}}{b}"))
        if c == 'don': st.append(dict(js=f"toi(520);{b}toi(60)"))
        for j in range(COT): st.append(dict(js=f"toi({[60, 110, 90, 90, 110, 130, 170, 200, 250, 300][j] if COT == 10 and c != 'don' else 60 if c == 'don' else 1500 / COT});" + (b if c == 'don' and j in (3, 6) else ''))); chup(i, j)
    elif c == 'vong':
        # Chuột chạy quanh: phải, lên, trái, xuống; xem người quay theo đủ hướng.
        st.append(dict(js="San.goiLai(300,560);San.chuot('di',300,560);toi(2500);window.vt=[300,560]")); x, y = 300, 560
        for j, (a, b) in enumerate([(9, 0)] * 3 + [(0, -9)] * 3 + [(-9, 0)] * 3 + [(0, 9)] * 3 + [(9, -9)] * 2): st.append(dict(js=f"for(let g=0;g<150;g+=10){{vt[0]+={a};vt[1]+={b};San.chuot('di',vt[0],vt[1]);dauX(vt[0],vt[1]);toi(10)}}")); x += 15 * a; y += 15 * b; chup(i, j, x, y)
    elif c == 'giu':
        st.append(dict(js=f"San.conTro('pointer');San.chuot('nhan',{X},{Y});toi(1900)"))
        for j in range(COT): st.append(dict(js='toi(110)')); chup(i, j)
        st.append(dict(js=f"San.chuot('nha',{X},{Y})"))
    elif c.startswith('keo'):
        # Đứng yên cầm, kéo nhanh sang phải, dừng, quay ngược sang trái, thả.
        st.append(dict(js="San.keo('tep');window.vt=[%d,%d]" % (X, Y))); buoc = [(0, 180), (0, 220), (0, 500), (5, 260), (7, 260), (0, 420), (-6, 200), (-8, 260), (0, 500), ('tha', 160), ('tha', 300), ('tha', 500)]; x = X
        if c == 'keotha': buoc = [(0, 900), (6, 300)] + [('tha', 60)] * 8
        for j, (v, g) in enumerate(buoc[:max(COT, 12)]):
            if v == 'tha': st.append(dict(js=('San.keo(null);dauX(-99,-99,true);' if buoc[j - 1][0] != 'tha' else '') + f'toi({g})'))
            else: st.append(dict(js=f"for(let g=0;g<{g};g+=10){{vt[0]+={v};San.chuot('di',vt[0],vt[1]);dauX(vt[0],vt[1],true);toi(10)}}")); x += v * -(-g // 10)
            chup(i, j, x)
f = T + '/b.json'; json.dump(st, open(f, 'w'))
with socket.socket() as s: s.bind(('127.0.0.1', 0)); C = s.getsockname()[1]
sv = subprocess.Popen([sys.executable, '-m', 'http.server', str(C), '--bind', '127.0.0.1', '-d', T + '/w'], stdout=-3, stderr=-3); time.sleep(.5)
o = subprocess.run([WK, f'http://127.0.0.1:{C}/san.html', str(W), str(H), f], capture_output=True, text=True).stdout; sv.kill(); print(con, '\n'.join(l for l in o.splitlines() if 'ERR' in l or 'FAIL' in l or 'TIME' in l)[:900] or 'ổn')
K = 230; T2 = Image.new('RGB', (K * (1 + max(j for _, j, _ in anh)), K * len(canh)))
for i, j, f in anh:
    if os.path.exists(f): T2.paste(Image.open(f).convert('RGB').resize((K, K), Image.LANCZOS), (j * K, i * K))
T2.save(ra); shutil.rmtree(T)
