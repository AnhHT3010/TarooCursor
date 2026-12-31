import json,time,os,re,subprocess
import sys;T=sys.argv[1];f=T+"/tt"
def lenh(*l):
    open(f+'.tmp','w').write('\n'.join(l));os.rename(f+'.tmp',f+'.lenh')
    while os.path.exists(f+'.lenh'):time.sleep(.03)
def xem():
    for _ in range(20):
        try:
            s=open(f).read();return json.loads(re.search(r'web (.*)',s)[1]),s
        except Exception:time.sleep(.05)
def cho(dk,giay):
    h=time.time()+giay;thay=[]
    while time.time()<h:
        w,s=xem();thay.append(w['dongTac'])
        if dk(w,s):return True,thay
        time.sleep(.1)
    return False,thay
def kq(ten,d,them=''):print(('DAT ' if d else 'HONG'),ten,them,flush=True)
def B(x):return "js San.chuot(%s)"%x
# Mỗi mục: gửi lệnh vào app đang chạy rồi chờ trạng thái đúng như mong đợi.
# 1 bam vao nguoi (gui lien mot loat de chuot that khong chen vao)
lenh("khoa","nhan-vat taroo","js San.cuaSo([])","js San.goiLai(900,1000)","che-do choi");time.sleep(2.5)
bam="(()=>{const o=JSON.parse(San.soi()),x=o.x,y=o.y-40;San.chuot('di',x,y);San.chuot('nhan',x,y);San.chuot('nha',x,y)})()"
lenh("js "+bam);d,t=cho(lambda w,s:w['dongTac'] in('giatMinh','dapTro','tinh'),3);kq('bam vao nguoi',d,set(t))
time.sleep(1.5)
# 2 nhac len, tha du
nhac="(()=>{const o=JSON.parse(San.soi()),x=o.x,y=o.y-40;San.chuot('di',x,y);San.chuot('nhan',x,y);setTimeout(()=>{for(let i=1;i<20;i++)San.chuot('di',x-i*8,y-i*30)},150);setTimeout(()=>San.chuot('nha',x-160,y-600),1100)})()"
lenh("js "+nhac);d,t=cho(lambda w,s:w['bi'],1.2);kq('nhac len',d)
d,t=cho(lambda w,s:w['dongTac']=='roiDu',2);kq('tha tu cao bung du',d,set(t))
time.sleep(2.5)
# 3 dau cua so
d=False
lenh("js San.cuaSo([[9001,300,600,1300,350]])","js San.goiLai(900,500)")
def dau(w,s):return abs(w['y']-601)<1.5 and 300<w['x']<1600
h=time.time()+20
while time.time()<h and not d:
    lenh("js San.cuaSo([[9001,300,600,1300,350]])");d,t=cho(dau,2)
kq('nhay len dau cua so',d,xem()[0])
if d:
    lenh("js San.cuaSo([[9001,300,520,1300,350]])");d2,_=cho(lambda w,s:abs(w['y']-521)<1.5,.8);kq('di theo cua so khi keo',d2)
# 4 ban tay
lenh("che-do theo","ban-tay 1");d,_=cho(lambda w,s:'banTay (32.0, 32.0)' not in s,2);kq('thay ban tay',d)
lenh("ban-tay 0");d,_=cho(lambda w,s:'banTay (32.0, 32.0)' in s,2);kq('tra ban tay',d)
# 5 bong bong
lenh("nhac");d,_=cho(lambda w,s:w['bong'] and 'bat [(' in s,3);kq('bong bong va o bat chuot',d);time.sleep(.6)
s=xem()[1];x=float(re.search(r'san \((-?[\d.]+)',s)[1]);subprocess.run(['screencapture','-x','-C','-D','2' if x>=1920 else '1',T+'/bong.png']);print(s)
lenh("js (()=>{const r=document.querySelector('.bong button').getBoundingClientRect(),x=r.x+9,y=r.y+9;San.chuot('nhan',x,y);San.chuot('nha',x,y)})()")
d,_=cho(lambda w,s:not w['bong'],1);kq('bam Xong thi dong',d)
# 6 tat bat
lenh("bat-tat");d,_=cho(lambda w,s:w['man']=='an' and 'muiTen (28.0, 40.0)' in s and 'dangThay false' in s,2);kq('an thi tra con tro',d)
lenh("bat-tat");d,_=cho(lambda w,s:w['man']=='thuong' and 'dangThay true' in s,2);kq('hien lai',d)
print(open(T+'/log').read())
