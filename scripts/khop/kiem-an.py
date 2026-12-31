"""Kiểm phản ứng từng con trong trình duyệt ẩn, không cần màn hình, không đụng con trỏ máy: kiem-an.py <con ...>. Cần WK (bản biên dịch wk.swift)."""
import json, os, socket, subprocess, sys, tempfile, time
P = os.path.dirname(os.path.abspath(__file__)) + '/../../'; WK = os.environ['WK']; WEB = os.environ.get('WEB', P + 'ra/web')
JS = r"""window.__kq=[];(async()=>{const S=()=>JSON.parse(San.soi()),ngu=g=>new Promise(r=>setTimeout(r,g)),di=(x,y)=>San.chuot('di',x,y),kq=(t,d,x='')=>__kq.push([t,!!d,typeof x==='string'?x:JSON.stringify(x)]);
const cho=async(dk,g)=>{const h=performance.now()+g,t=new Set();while(performance.now()<h){const w=S();t.add(w.dongTac);if(dk(w))return[true,[...t]];await ngu(30)}return[false,[...t]]};
let r,w;di(200,450);San.goiLai(200,450);await ngu(300);di(700,450);await ngu(100);di(701,450);r=await cho(w=>Math.abs(w.x-701)<140&&!w.ban,4000);kq('chạy tới con trỏ',r[0],r[1]);await ngu(900);
San.space();r=await cho(w=>w.dongTac==='rieng',1500);kq('phím Space ra trò riêng',r[0],r[1]);await ngu(2300);
w=S();const x=w.x,y=w.y-40;di(x,y);San.chuot('nhan',x,y);await ngu(150);for(let i=1;i<20;i++)di(x-i*8,y-i*10);r=await cho(w=>w.bi,1200);kq('nhấc lên',r[0],r[1]);await ngu(700);San.chuot('nha',x-160,y-190);r=await cho(w=>!w.bi&&!w.ban,7000);kq('thả xuống rồi đứng lại',r[0],r[1]);
San.goiLai(300,450);di(300,450);await ngu(2000);const duoi=w=>w.lech<5;
San.keo('tep');di(650,450);r=await cho(duoi,1200);kq('kéo tệp thì bám đúng chỗ trên tệp',r[0],S());let lech=0;await ngu(500);for(let i=0;i<60;i++){di(650-Math.round(260*Math.sin(i/9)),450+Math.round(60*Math.sin(i/5)));await ngu(16);lech=Math.max(lech,S().lech)}kq('kéo nhanh vẫn không rời tệp',lech<({hamster:48,tho:48}[window.CON]??16),Math.round(lech));di(650,450);await ngu(600);if(window.CON==='tho'){const e=document.querySelector('.xe-tho');kq('xe nằm ngay dưới tệp',e&&Math.abs(parseFloat(e.style.translate)-650)<1,e?e.style.translate:'không có xe')}
const la=new Set();for(let i=1;i<112;i++){di(600+(i%8<4?1:-1)*(i%4)*45,440+(i%5)*20);if(i%6==0)San.cuon(60);if(i%7==0)San.go();if(i%9==0){San.chuot('nhan',600,440,2);San.viec('chep');San.space()}if(i%10==0)San.conTro(i%20?'pointer':'text');la.add(S().dongTac);await ngu(16)}kq('đang kéo không việc gì chen vào',[...la].every(t=>t==='mang'||t==='om'),[...la]);
San.conTro('default');di(600,440);r=await cho(duoi,1200);San.keo(null);const e=await cho(w=>w.dongTac==='tha',1500);kq('thả đúng chỗ rồi mừng',r[0]&&e[0],e[1]);await ngu(1700);
{const thay=new Set();for(let k=0;k<4;k++){San.chuot('nhan',600,440);San.chuot('nha',600,440);const c=await cho(w=>w.danh,300);if(c[0])thay.add(S().dongTac);await cho(w=>!w.danh,2600);await ngu(500)}kq('bấm trái đổi hai đòn riêng',thay.size===2&&![...thay].some(t=>['daNut','damNut','giamNut'].includes(t)),[...thay])}
{const e=[];for(let k=0;k<3;k++){San.chuot('nhan',600,440,2);const c=await cho(w=>['rieng','tha','thaTim','phao','chup','vay','chi'].includes(w.dongTac),400);if(c[0])e.push(S().dongTac);await cho(w=>w.dongTac==='dung',2600)}kq('bấm phải ra ba trò khác nhau',new Set(e).size===3,e)}
San.conTro('pointer');San.chuot('nhan',600,440);r=await cho(w=>w.dongTac==='an',1500);kq('giữ nút thì ấn theo',r[0],r[1]);San.chuot('nha',600,440);San.conTro('default');r=await cho(w=>w.dongTac!=='an',1000);kq('nhả nút thì đứng lên',r[0],r[1]);
let n=0,max=0,t0=performance.now(),tr=t0,h=t0+2500,a=0;await new Promise(ok=>{const f=t=>{const d=t-tr;if(n)max=Math.max(max,d);tr=t;n++;a+=.05;di(500+150*Math.cos(a),420+60*Math.sin(a));performance.now()<h?requestAnimationFrame(f):ok()};requestAnimationFrame(f)});kq('đo',true,`${n} khung trong 2,5 giây, khung lâu nhất ${Math.round(max)} ms`);
__kq.push(['xong',true,''])})().catch(e=>__kq.push(['lỗi '+e,false,'']))"""
with socket.socket() as s: s.bind(('127.0.0.1', 0)); C = s.getsockname()[1]
h = subprocess.Popen([sys.executable, '-m', 'http.server', str(C), '--bind', '127.0.0.1', '-d', WEB], stdout=-3, stderr=-3); time.sleep(.5); T = tempfile.mkdtemp(); ds = []; hong = 0
for con in sys.argv[1:]:
    cd = json.dumps(dict(nguon=dict(id=con), macDinh=dict(space='rieng'), doMo=1, batChuot=True, caiDat=dict(cheDo='theo', co=80, doMo=1, cach=50, lech=0, tocDo=1, hieuDong=1, ngu=46, mau={}, hanh={}, gan={})))
    f = f'{T}/{con}.json'; json.dump([dict(js=f"window.CON={json.dumps(con)};San.caiDat({cd});San.chuot('di',500,450);San.goiLai(500,450)"), dict(wait=1500), dict(js=JS), dict(wait=42000), dict(js="return 'KQ '+JSON.stringify(__kq)")], open(f, 'w'))
    ds.append((con, subprocess.Popen([WK, f'http://127.0.0.1:{C}/san.html', '1000', '700', f], stdout=-1, stderr=-2, text=True)))
for con, p in ds:
    o = p.communicate()[0]; d = [l for l in o.splitlines() if 'KQ ' in l]
    if not d: print('HONG', con, 'không có kết quả', o[-300:]); hong += 1; continue
    k = json.JSONDecoder().raw_decode(d[-1].split('KQ ', 1)[1].replace('\\"', '"') if '[["' not in d[-1] else d[-1].split('KQ ', 1)[1])[0]
    if k[-1][0] != 'xong': hong += 1; print('HONG', con, 'chưa chạy hết')
    for t, ok, x in k:
        if t != 'xong': hong += not ok; print('DAT ' if ok else 'HONG', f'{con}: {t}', x if not ok or t == 'đo' else '')
h.kill(); sys.exit(hong > 0)
