/** Đo bước nhảy giữa hai khung 1/120 giây, qua mọi động tác và mọi cặp chuyển. Chạy: esbuild ... --bundle --platform=node | node */
import { DONG_TAC, DUNG, type The2 } from '../../nhan-vat/khop/dong-tac';
import { NEP } from '../../nhan-vat/khop/nep';
import { CU, NET } from '../../nhan-vat/khop/rieng';
import { moSong, tinh, type BoKhop } from '../../nhan-vat/khop/hinh';
const B = { dung: {} } as BoKhop, GOC = new Set(['g', 'than', 'dau', 'vN', 'kN', 'vF', 'kF', 'aR', 'bR', 'duoi', 'cong', 'tai']), ds = Object.keys(DONG_TAC).filter((k) => !(k in CU)), con = ['meo-mun', 'tho', 'hamster', 'vit', 'mo-vit', 'capybara'], xau = new Map<string, number>(); let dem = 0, cap = 0;
const h = 1 / 120, chay = (id: string, a: string, b: string, cat: number): void => {
  const s = moSong(); let truoc: The2 | null = null, g = 0; cap++; const p = (x: string): number => (x === 'chay' || x === 'mang' ? 3.4 : 1);
  const mot = (ten: string, tu: number, den: number, ghi: boolean): void => { for (; g < den; g += h) { const v = { ...tinh(s, B, id, ten, (g - tu) * p(ten), g, 0, 0, 1) }; if (truoc && ghi) { dem++; for (const k of Object.keys(DUNG) as (keyof The2)[]) { let d = Math.abs(v[k] - truoc[k]); if (k === 'g') d = Math.min(d % 360, 360 - (d % 360)); const n = d / (k === 'sx' || k === 'sy' ? 0.03 : GOC.has(k) ? (k === 'g' ? 15 : 21) : 27); if (n > 1) { const m = `${id} ${a}>${b} ${k} lúc ${(g - tu).toFixed(2)}`; xau.set(m, Math.max(xau.get(m) ?? 0, n)); } } } truoc = v; } };
  mot(a, 0, cat, false); const t = g; truoc = truoc && { ...truoc }; mot(b, t, t + (DONG_TAC[b]!.dai ?? 1.5) + 0.05, true); mot('dung', g, g + 0.3, true);
};
for (const id of con) { const n = NET[id]!, ds = [...n.bam, n.don, 'rieng', 'tha', 'an', 'mang', 'om', ...Object.keys(NEP).filter((k) => k !== 'chay')]; for (const b of ds) { chay(id, 'dung', b, 0.5); chay(id, 'chay', b, 0.4); for (const a of ds) if (a !== b) { chay(id, a, b, 0.31); chay(id, a, b, 0.62); } } } for (const a of ds) for (const b of ds) if (a !== b) { chay('meo-mun', a, b, 0.31); chay('meo-mun', a, b, 0.62); }
const x = [...xau].sort((a, b) => b[1] - a[1]); console.log(`${cap} lượt, ${dem} khung, ${x.length} chỗ nhảy`); for (const [k, v] of x.slice(0, 25)) console.log(k, v.toFixed(2));
