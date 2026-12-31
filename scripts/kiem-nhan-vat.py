# Kiểm nhân vật nhãn dán, động tác gán, khoảng cách, khu chơi thử. Chạy sau chay-kiem.sh: scripts/kiem-nhan-vat.py <thư mục tạm>
import json, math, os, re, sys, time
T = sys.argv[1]; f = T + '/tt'; hong = 0
def lenh(*l):
    open(f + '.tmp', 'w').write('\n'.join(l)); os.rename(f + '.tmp', f + '.lenh')
    h = time.time() + 5
    while os.path.exists(f + '.lenh'):
        if time.time() > h: sys.exit('App không trả lời, có thể đã tắt.')
        time.sleep(.03)
def xem():
    for _ in range(40):
        try: s = open(f).read(); return json.loads(re.search(r'web (.*)', s)[1])
        except Exception: time.sleep(.05)
def cho(dk, giay):
    h = time.time() + giay; thay = []
    while time.time() < h:
        w = xem(); thay.append(w['dongTac'])
        if dk(w): return True, thay
        time.sleep(.08)
    return False, thay
def kq(ten, d, them=''):
    global hong; hong += not d; print('DAT ' if d else 'HONG', ten, them, flush=True)
def dat(**k): lenh('dat ' + json.dumps(k))
def di(x, y): return f"js San.chuot('di',{x},{y})"
lenh('khoa', 'js San.cuaSo([])')
CON = sys.argv[3].split(',') if len(sys.argv) > 3 else None  # chỉ kiểm những con này
NHOM = sys.argv[2] if len(sys.argv) > 2 else ''  # 'tay': chỉ kiểm phần giữ nút, kéo đồ và khu chơi
for id in () if NHOM == 'tay' else CON or ('taroo', 'meo-mun', 'vit'):
    lenh('nhan-vat ' + id); dat(cheDo='theo', cach=50, lech=0, co=80, tocDo=1, hieuDong=1); time.sleep(.4)
    lenh('js San.goiLai(400,500)', di(400, 500)); time.sleep(.3)
    lenh(di(1200, 500)); time.sleep(.1); lenh(di(1201, 500)); d, t = cho(lambda w: abs(w['x'] - 1200) < 140 and not w['ban'], 4); time.sleep(1); a = xem(); kq(f'{id}: chạy tới con trỏ', d, set(t))
    dat(cach=250); d, _ = cho(lambda w: abs(abs(w['x'] - 1201) - abs(a['x'] - 1201) - 200) < 14 and not w['ban'], 3); kq(f'{id}: kéo khoảng cách thì đứng xa ra ngay', d, (round(a['x']), round(xem()['x'])))
    dat(cach=50); time.sleep(1.2)
    dt = 'chup'
    lenh('gan bamTrai ' + dt, "js San.chuot('nhan',1201,500);San.chuot('nha',1201,500)"); d, t = cho(lambda w: w['dongTac'] == dt, 1.5); kq(f'{id}: bấm trái ra động tác đã gán', d, set(t)); time.sleep(1.6)
    dt = 'haiTay' if id == 'taroo' else 'rieng'
    lenh('js San.space()'); d, t = cho(lambda w: w['dongTac'] == dt, 1.5); kq(f'{id}: phím Space', d, set(t)); time.sleep(1.6)
    lenh("js (()=>{const o=JSON.parse(San.soi()),x=o.x,y=o.y-40;San.chuot('di',x,y);San.chuot('nhan',x,y);setTimeout(()=>{for(let i=1;i<20;i++)San.chuot('di',x-i*8,y-i*10)},150);setTimeout(()=>San.chuot('nha',x-160,y-190),1500)})()")
    d, t = cho(lambda w: w['bi'], 1.6); kq(f'{id}: nhấc lên', d, set(t)); d, t = cho(lambda w: not w['bi'] and not w['ban'], 9); kq(f'{id}: thả xuống rồi đứng lại', d, set(t))
# Tay đang giữ nút, kéo tệp, kéo cửa sổ
for id in CON or ('meo-mun', 'taroo'):
    lenh('nhan-vat ' + id); dat(cheDo='theo', cach=50, lech=0, co=80, tocDo=1, hieuDong=1); lenh('gan bamTrai ', "js San.goiLai(600,500);San.chuot('di',600,500)"); time.sleep(2.2)
    # Áp vào góc dưới của tệp thật macOS đang vẽ ở con trỏ; con trỏ lướt đi thì đứng phía sau và theo kịp.
    duoi = (lambda w: w.get('lech', 99) < 5) if id != 'taroo' else lambda w: 28 < abs(w['x'] - w['px']) < 56 and 35 < w['y'] - w['py'] < 65
    lenh("js San.keo('tep')", di(900, 500)); d, _ = cho(duoi, 1.2); kq(f'{id}: kéo tệp thì chạy tới bám vào tệp', d, xem())
    lenh("js (()=>{let x=900;const h=setInterval(()=>{x-=9;San.chuot('di',x,480);if(x<420)clearInterval(h)},16)})()"); time.sleep(.45); xa = []
    while xem()['px'] > 440: w = xem(); xa.append(w['x'] - w['px'] if id == 'taroo' else w.get('lech', 99)); time.sleep(.03)
    kq(f'{id}: kéo nhanh vẫn bám sát', bool(xa) and (25 < min(xa[-4:]) and max(xa[-4:]) < 60 if id == 'taroo' else max(xa[-4:]) < 15), [round(v) for v in xa])
    # Đang kéo mà lắc chuột, cuộn, gõ, chép, bấm phải, đổi con trỏ, rê lên người: vẫn phải giữ nguyên dáng đỡ đồ.
    lenh("js (()=>{let i=0;const h=setInterval(()=>{i++;San.chuot('di',700+(i%8<4?1:-1)*(i%4)*45,480+(i%5)*20);if(i%6==0)San.cuon(60);if(i%7==0)San.go();if(i%9==0){San.chuot('nhan',700,480,2);San.viec('chep');San.space()}if(i%10==0)San.conTro(i%20?'pointer':'text');if(i%15==0)San.keo(i%30?'cuaSo':'boi');if(i>110)clearInterval(h)},16)})()")
    la = set(); h = time.time() + 1.9
    while time.time() < h: la.add(xem()['dongTac']); time.sleep(.04)
    kq(f'{id}: đang kéo thì không việc gì chen vào được', la <= {'mang', 'om'}, la); lenh("js San.conTro('default')", di(700, 480))
    d, _ = cho(duoi, 1); lenh('js San.keo(null)'); e, t = cho(lambda w: w['dongTac'] in ('vui', 'tha', 'haiTay'), 1.5); kq(f'{id}: thả thì ở đúng chỗ thả và mừng', d and e, set(t)); time.sleep(1.5)
    lenh("js San.keo('cuaSo')"); d, _ = cho(lambda w: w['day'], 1); lenh('js San.keo(null)'); e, _ = cho(lambda w: not w['day'], 1); kq(f'{id}: kéo cửa sổ thì có dây, thả thì hết', d and e); time.sleep(1.5)
lenh('nhan-vat meo-mun', "js San.conTro('pointer')"); time.sleep(3.5); lenh("js San.chuot('nhan',900,500)"); d, t = cho(lambda w: w['dongTac'] == 'an', 1); kq('giữ nút thì dậm theo', d, set(t)); lenh("js San.chuot('nha',900,500);San.conTro('default')"); d, t = cho(lambda w: w['dongTac'] != 'an', 1); kq('nhả nút thì đứng lên', d, set(t))
# Khu chơi thử trong cửa sổ Cài đặt
def tho(): return open(f).read()
def vao(x, y): a, b = re.search(r'gocCuaSo (\S+) (\S+)', tho()).groups(); return f'chuot {x - float(a)} {float(b) - y}'  # điểm trên màn hình, đổi sang toạ độ của cửa sổ Cài đặt
def khu(): return [float(v) for v in re.search(r'khu \(([^)]*)\)', tho())[1].split(',')]
lenh('nhan-vat meo-mun', 'cai-dat'); time.sleep(3)
dat(cach=50); k = khu(); lenh(vao(k[0] + 500, k[1] + k[3] - 400)); time.sleep(.6); kq('trong khu chơi: theo con trỏ thật', 'ao false' in tho())
k = khu(); lenh(vao(k[0] + k[2] - 150, k[1] + k[3] - 250)); time.sleep(2.5); k = khu(); s = tho(); sx, sy, sw, sh = [float(v) for v in re.search(r'san \(([^)]*)\)', s)[1].split(',')]; w = xem(); X = sx + w['x']; Y = sy + sh - w['y']
kq('rê ra thanh trượt: nhân vật ở lại khu chơi', 'ao true' in s and k[0] < X < k[0] + k[2] and k[1] - 40 < Y < k[1] + k[3], (round(X), round(Y), k)); kq('ra thanh trượt thì không chặn cú bấm', ' bat [] ' in s)
sys.exit(hong)
