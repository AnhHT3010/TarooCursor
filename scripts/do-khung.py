"""Tìm chỗ khựng lúc chuyển việc trên app đang chạy: lần đầu diễn từng trò, đổi nhân vật, mở Cài đặt. Chạy sau chay-kiem.sh: do-khung.py <thư mục tạm>
lo: số khung bị lỡ nhịp; dai: năm khoảng cách dài nhất giữa hai khung (ms)."""
import json, os, re, sys, time
f = sys.argv[1] + '/tt'
def lenh(*l):
    open(f + '.tmp', 'w').write('\n'.join(l)); os.rename(f + '.tmp', f + '.lenh')
    while os.path.exists(f + '.lenh'): time.sleep(.03)
def do(ten, giay, *l):
    lenh(f'js San.doMuot({giay})', *l); time.sleep(giay + .8); m = json.loads(re.search(r'web (.*)', open(f).read())[1])['muot']
    print(f'{ten:28}', {k: m[k] for k in ('khung', 'p50', 'lo', 'dai', 'viecMs')}, flush=True)
dien = lambda ds, g=700: 'js ' + json.dumps(ds) + f".forEach((t,i)=>setTimeout(()=>San.dien(t),i*{g}+200))"
VIEC = ['chup', 'go', 'cuon', 'gai', 'vui', 'chong', 'rieng']
lenh('khoa'); time.sleep(.5)
for con in ('hamster', 'mo-vit'):
    do(f'đổi sang {con}', 2.5, 'nhan-vat ' + con); do('  lần đầu diễn 7 trò', 5.5, dien(VIEC)); do('  diễn lại 7 trò', 5.5, dien(VIEC))
do('bấm liên tiếp', 4, "js for(let i=0;i<12;i++)setTimeout(()=>{San.chuot('nhan',700+i%3*90,500);San.chuot('nha',700+i%3*90,500)},i*300)")
do('mở Cài đặt', 4, 'cai-dat'); do('Cài đặt đang mở', 4, 'luot 4'); do('đổi con khi Cài đặt mở', 4, 'nhan-vat tho'); do('chuyển trang Cài đặt', 4, *[f"cd setTimeout(()=>CaiDat.muc('{m}'),{i*500+300})" for i, m in enumerate(('nhanVat', 'conTro', 'hanh', 'tinhNang', 'san'))])
lenh('dong')
