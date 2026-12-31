"""Kiểm công tắc chung trên app đang chạy: tắt là app thôi nghe thật. Chạy sau scripts/chay-kiem.sh: kiem-tinh-nang.py <thư mục tạm>"""
import json, os, re, sys, time
f = sys.argv[1] + '/tt'; hong = 0
def lenh(*l):
    open(f + '.tmp', 'w').write('\n'.join(l)); os.rename(f + '.tmp', f + '.lenh')
    while os.path.exists(f + '.lenh'): time.sleep(.03)
def cho(dk, giay=2.5):
    h = time.time() + giay; s = ''
    while time.time() < h:
        try: s = open(f).read()
        except OSError: pass
        if dk(s): return True, s
        time.sleep(.1)
    return False, s
def dat(**k): lenh('tinh-nang ' + json.dumps(k))
def kq(ten, r):
    global hong; hong += not r[0]; print('DAT ' if r[0] else 'HONG', ten, '' if r[0] else r[1][-300:], flush=True)
co = lambda *t: (lambda s: all(x in s for x in t))
kq('mặc định nghe đủ', cho(co('bam true cuon true phim true chep true keo true', 'dongHoPhim true', 'dangThay true')))
for k, t in [('ngheBam', 'bam'), ('ngheCuon', 'cuon'), ('ngheChep', 'chep'), ('ngheKeo', 'keo')]:
    dat(**{k: False}); kq(f'tắt {k}', cho(co(f'{t} false'))); dat(**{k: True}); kq(f'bật lại {k}', cho(co(f'{t} true')))
dat(nghePhim=False); kq('tắt gõ phím thì không còn đồng hồ hỏi phím', cho(co('phim false', 'dongHoPhim false')))
dat(nghePhim=True); kq('bật lại gõ phím', cho(co('phim true', 'dongHoPhim true')))
dat(thayConTro=False); kq('tắt thay con trỏ thì trả con trỏ gốc, nhân vật vẫn hiện', cho(co('dangThay false', '"man":"thuong"')))
dat(thayConTro=True); kq('bật lại con trỏ', cho(co('dangThay true')))
dat(dauCuaSo=False); kq('tắt vị trí cửa sổ thì sân không còn cửa sổ', cho(lambda s: '"khung":0' in s))
dat(dauCuaSo=True); kq('bật lại vị trí cửa sổ', cho(lambda s: re.search(r'"khung":[1-9]', s)))
lenh('bat-tat'); kq('ẩn nhân vật thì thôi nghe hết', cho(co('nghe khong', 'dongHoPhim false'))); lenh('bat-tat'); kq('hiện lại', cho(co('dongHoPhim true')))
sys.exit(hong > 0)
