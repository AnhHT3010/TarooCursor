// Gói phần web vào ra/web, và ghi mô tả từng nhân vật (kèm danh sách động tác) cho app đọc.
import { existsSync } from 'node:fs';
import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
const RA = 'ra/web', doc = async (f) => JSON.parse(await readFile(f, 'utf8'));
await rm(RA, { recursive: true, force: true }); await mkdir(`${RA}/nhan-vat`, { recursive: true });
const thu = await doc('nhan-vat/thu/danh-sach.json'), khungThu = {};
for (const { id } of thu) if (existsSync(`nhan-vat/thu/khung/${id}/khung.json`)) khungThu[id] = await doc(`nhan-vat/thu/khung/${id}/khung.json`); else console.warn(`Chưa có khung cho ${id}, bỏ qua.`);
// Con nào đã có bộ khớp (nhan-vat/khop/tranh) thì vẽ bằng khớp và không cần gói dải khung nữa.
const KHOP = 'nhan-vat/khop/tranh', khop = {}, doKhop = existsSync(`${KHOP}/do.json`) ? await doc(`${KHOP}/do.json`) : { tam: [1, 1], mon: {} };
for (const { id } of thu) if (existsSync(`${KHOP}/${id}.json`)) { khop[id] = await doc(`${KHOP}/${id}.json`); khungThu[id] ??= { cao: 1, viec: {} }; }
await build({ entryPoints: ['web/san.ts', 'web/cai-dat.ts'], bundle: true, minify: true, format: 'iife', target: 'safari17', define: { KHUNG_THU: JSON.stringify(khungThu), KHOP_THU: JSON.stringify(khop), DO_KHOP: JSON.stringify(doKhop) }, outdir: RA, logLevel: 'warning' });
for (const f of ['san.html', 'san.css', 'cai-dat.html', 'cai-dat.css']) await cp(`web/${f}`, `${RA}/${f}`);
await cp('tai-nguyen/logo/bieu-tuong.png', `${RA}/bieu-tuong.png`);
const nap = async (d) => { const r = await build({ entryPoints: [`nhan-vat/${d}/dong-tac.ts`], bundle: true, format: 'esm', write: false }); return (await import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString('base64')}`)); };
const ds = [{ ...await doc('nhan-vat/taroo/nhan-vat.json'), dongTac: (await nap('taroo')).DANH_SACH }];
// Sáu con vẽ tay: chép dải khung, lấy khuôn chung rồi thêm động tác riêng của từng con.
const khuonThu = await doc('nhan-vat/nhan-dan/mau.json'), veTay = await nap('thu'), veKhop = await nap('khop');
const chepKhop = async (t) => { for (const d of ['', 'nho/']) await cp(`${KHOP}/${d}${t}.webp`, `${RA}/nhan-vat/khop/${d}${t}.webp`); };
if (existsSync(`${KHOP}/do.webp`)) await chepKhop('do');
for (const { rieng, ...n } of thu) {
  if (!khungThu[n.id]) continue;
  if (khop[n.id]) await chepKhop(n.id);
  else await cp(`nhan-vat/thu/khung/${n.id}`, `${RA}/nhan-vat/thu/${n.id}`, { recursive: true, filter: (f) => !f.endsWith('.json') });
  ds.push({ ...khuonThu, ...n, trangThai: khuonThu.trangThai.map((t) => (t.khoa === 'space' ? { ...t, dongTac: 'rieng', macDinh: 'rieng' } : t)), dongTac: (khop[n.id] ? veKhop : veTay).DANH_SACH.map((d) => (d.khoa === 'rieng' ? { ...d, ten: rieng } : d)) });
}
const nhanDan = await nap('nhan-dan');
/** Khuôn cho nhân vật người dùng tự thêm từ ảnh hay emoji. */
const khuon = { ...await doc('nhan-vat/nhan-dan/mau.json'), dongTac: nhanDan.DANH_SACH };
await writeFile(`${RA}/nhan-vat/danh-sach.json`, JSON.stringify(ds));
await writeFile(`${RA}/nhan-vat/khuon.json`, JSON.stringify({ ...khuon, id: '', ten: '' }));
await cp('nhan-vat/con-tro.json', `${RA}/nhan-vat/con-tro.json`);
