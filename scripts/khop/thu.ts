/** Trang thử: vẽ dải khung của một động tác để soi. Gọi window.dai(ten, [t...]) */
import { moSong, napXong, tinh, ve, VUNG, type BoKhop, type DoDung } from '../../nhan-vat/khop/hinh';
import { DONG_TAC } from '../../nhan-vat/khop/dong-tac';
import { HUONG_NHIN } from '../../nhan-vat/khop/nep';
const q = new URLSearchParams(location.search), con = q.get('con')!, goc = q.get('goc')!, goc2 = q.get('do') ?? goc;
const W = Number(q.get('o') ?? 150);
const chay = async (): Promise<void> => {
  const B = (await (await fetch(`${goc}/${con}.json`)).json()) as BoKhop, DO = (await (await fetch(`${goc2}/do.json`)).json()) as DoDung, a = `${goc}/${con}.webp`, b = `${goc2}/do.webp`;
  await new Promise<void>((r) => { if (napXong([a, b], () => { if (napXong([a, b], () => {})) r(); })) r(); });
  const he = W / 1250;
  /** Mỗi hàng một động tác, n cột chia đều; giữa hai cột vẫn tính đủ 120 bước mỗi giây để lò xo chạy đúng. */
  (window as never as { dai: unknown }).dai = (ds: string[], n: number, vx = 0): number => {
    document.body.innerHTML = ''; document.body.style.cssText = `margin:0;background:${q.get('nen') ?? '#dfe7ee'};width:${W * n}px`; let ms = 0, dem = 0;
    for (const x of ds) {
      const [ten, truoc] = x.split('<'), D = DONG_TAC[ten!]!, pha = ten === 'chay' || ten === 'mang', dai = D.dai ?? (pha ? 0.6 : 2.4), s = moSong(), hn = HUONG_NHIN[ten!], huong = ten === 'chay' ? 90 : (typeof hn === 'number' ? hn : hn?.[con]) ?? 45, cv = document.createElement('canvas'); cv.width = Math.round(-VUNG[0] * 2 * he * 2); cv.height = Math.round(VUNG[3] * he * 2); const c = cv.getContext('2d')!;
      let g = 0; for (; g < 0.8; g += 1 / 120) tinh(s, B, con, truoc ?? 'dung', g * (truoc === 'chay' ? 3.4 : 1), g, 0, 0, 1); const h = document.createElement('div'); h.style.cssText = `position:relative;height:${W}px;border-bottom:1px solid #0002`; document.body.append(h); const g0 = g;
      for (let i = 0; i < n; i++) { const den = g0 + (dai * (i + 0.5)) / n; let v = s.cu; for (; g < den; g += 1 / 120) { const t0 = performance.now(); v = tinh(s, B, con, ten!, pha ? (g - g0) / 0.3 : g - g0, g, vx || (pha ? 420 : 0), 0, 1, huong, (g - g0) * 0.45); ms += performance.now() - t0; } const t1 = performance.now(); ve(c, he * 2, a, B, b, DO, v, s); ms += performance.now() - t1; dem++;
        const e = document.createElement('canvas'); e.width = cv.width; e.height = cv.height; e.getContext('2d')!.drawImage(cv, 0, 0); e.style.cssText = `position:absolute;width:${cv.width / 2}px;left:${i * W + W / 2 + VUNG[0] * he}px;top:${W * 0.93 + VUNG[1] * he}px`; h.append(e); if (!i) { const l = document.createElement('b'); l.textContent = x; l.style.cssText = 'position:absolute;left:4px;top:2px;font:11px system-ui'; h.append(l); } }
    } return ms / dem;
  };
  document.title = 'xong';
};
void chay();
