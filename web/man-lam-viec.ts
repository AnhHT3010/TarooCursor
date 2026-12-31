/** Màn hình làm việc trong Sân chơi, đúng cỡ thật 1:1: mỗi chỗ có một loại con trỏ, kéo và bấm được như thật. */
export const LOAI_TRO: [string, string][] = [['default', 'Mũi tên'], ['pointer', 'Bàn tay'], ['text', 'Gõ chữ'], ['grab', 'Nắm kéo'], ['nwse-resize', 'Kéo giãn'], ['crosshair', 'Chữ thập'], ['zoom-in', 'Phóng to'], ['wait', 'Đang chờ'], ['not-allowed', 'Bị cấm']];
const g = (d: string): string => `<svg viewBox="0 0 24 24" fill="#fff" stroke="#1d1f27" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const GLYPH: Record<string, string> = {
  pointer: g('<path d="M9 13V4.500a1.600 1.600 0 013.200 0V10l5 1c1.500.300 2.300 1.300 2.100 2.800L18.700 18c-.300 2-1.700 3.500-4 3.500h-2c-1.500 0-2.600-.600-3.500-1.800L5.500 15c-.900-1.300.600-2.800 1.900-1.900z"/>'),
  text: g('<path fill="none" d="M8 4c2 0 4 .500 4 2v12c0 1.500-2 2-4 2M16 4c-2 0-4 .500-4 2M16 20c-2 0-4-.500-4-2M10 12h4"/>'),
  grab: g('<path d="M7 12V7.500a1.400 1.400 0 012.800 0V6a1.400 1.400 0 012.800 0v.500a1.400 1.400 0 012.800 0V8a1.400 1.400 0 012.800 0v6.500c0 4-2 6.500-5.500 6.500-3 0-4.300-1.200-5.500-3.500l-2.400-4c-.700-1.400 1-2.700 2.200-1.500z"/>'),
  'nwse-resize': g('<path d="M5 5h6l-2 2 8 8 2-2v6h-6l2-2-8-8-2 2z"/>'), crosshair: g('<path fill="none" d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="3.500" fill="none"/>'),
  'zoom-in': g('<circle cx="10.500" cy="10.500" r="6.500"/><path fill="none" d="M15.500 15.500L21 21M10.500 8v5M8 10.500h5"/>'), wait: g('<circle cx="12" cy="12" r="8.500"/><path fill="none" d="M12 7v5l3.500 2"/>'), 'not-allowed': g('<circle cx="12" cy="12" r="8.500"/><path fill="none" d="M6 6l12 12"/>'),
};
const TEP = '<svg viewBox="0 0 38 44"><path d="M5 2h19l10 10v27a3 3 0 01-3 3H5a3 3 0 01-3-3V5a3 3 0 013-3z" fill="#fff" stroke="#c8cbd3" stroke-width="1.500"/><path d="M24 2v7a3 3 0 003 3h7" fill="#eef0f4" stroke="#c8cbd3" stroke-width="1.500"/><path d="M9 20h20M9 26h20M9 32h12" stroke="#c8cbd3" stroke-width="2" stroke-linecap="round"/></svg>';
const TRANH = '<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice"><path fill="#bfe3f7" d="M0 0h200v140H0z"/><circle cx="146" cy="42" r="15" fill="#ffd56b"/><path d="M0 96l48-46 34 34 30-24 88 62v28H0z" fill="#8fb8c9"/><path d="M48 50l14 14-9 5-7-4-8 5z" fill="#fff"/><path d="M0 108c40-18 78-8 108 2s66 6 92-8v38H0z" fill="#9ecb8b"/><path d="M0 124c50-14 120 6 200-8v24H0z" fill="#7fb672"/></svg>';
const HOM = '<svg viewBox="0 0 56 48"><path d="M4 12a5 5 0 015-5h12l5 6h21a5 5 0 015 5v3H4z" fill="#4f9fe6"/><rect x="4" y="16" width="48" height="28" rx="5" fill="#7cc0f7"/></svg>';
let daCat = 0;
/** Vị trí các cửa sổ nhỏ được giữ khi trang vẽ lại. */
const cho = new Map<string, string>();

export const manLamViec = (san: HTMLElement, vao: (ct: string) => void, keoDo: (k: 'tep' | 'cuaSo' | 'coGian' | null) => void): void => {
  const gio = new Date().toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' });
  san.dataset.ct = 'default';
  san.innerHTML = `<svg class="doi" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60C70 20 130 30 200 58S330 76 400 34V120H0z" fill="#d3e6cd"/><path d="M0 90C90 56 170 92 250 84S360 62 400 74V120H0z" fill="#bfdab8"/></svg>
  <div class="mb"><b>Bàn làm việc</b><span>Tệp</span><span>Sửa</span><span>Hiển thị</span><span>Cửa sổ</span><i>${gio}</i></div>
  <section class="cs b1" data-id="b1" style="left:104px;top:140px;width:min(480px,42%);height:min(380px,calc(100% - 370px))"><div class="td" data-keo><s></s><s></s><s></s><span>Ghi chú</span></div><div class="nd2"><h3>Việc hôm nay</h3><p contenteditable="plaintext-only" spellcheck="false" data-ct="text" style="cursor:text;margin:0">Bấm vào đây rồi gõ thử vài chữ, nhân vật sẽ nhìn bạn gõ. Bôi đen một đoạn rồi nhấn ⌘C để xem nó chụp ảnh.</p><p style="margin-top:12px">Mở <a data-ct="pointer" style="cursor:pointer">lịch tuần này</a> hoặc <a data-ct="pointer" style="cursor:pointer">danh sách khách mời</a></p><div class="nut2"><span data-ct="pointer" style="cursor:pointer">Lưu lại</span><span class="khoa" data-ct="not-allowed" style="cursor:not-allowed">Đã khoá</span></div></div><div class="goc" data-ct="nwse-resize" style="cursor:nwse-resize"></div></section>
  <section class="cs b2" data-id="b2" style="left:calc(104px + min(480px,42%) + 28px);top:140px;width:min(420px,30%);height:min(300px,calc(100% - 490px))"><div class="td" data-keo><s></s><s></s><s></s><span>Ảnh chuyến đi</span></div><div class="anh" data-ct="grab" style="cursor:grab">${TRANH}</div><div class="cc"><span data-ct="crosshair" style="cursor:crosshair">Cắt</span><span data-ct="zoom-in" style="cursor:zoom-in">Phóng to</span></div></section>
  <section class="cs b3" data-id="b3" style="left:calc(104px + min(480px,42%) + 28px);top:calc(140px + min(300px,100% - 490px) + 24px);width:min(340px,28%);height:72px"><div class="tai" data-ct="wait" style="cursor:wait"><i></i><span>Đang tải tệp…</span></div></section>
  <div class="tep" data-id="t1" data-keo style="left:112px;bottom:206px">${TEP}ke-hoach.txt</div>
  <div class="tep hom" data-id="t2" data-keo style="left:236px;bottom:206px">${HOM}<b>0</b>Tài liệu</div>
  <div class="dock">${['📁', '✉️', '📅', '🎵', '🗂️'].map((e) => `<span data-ct="pointer" style="cursor:pointer">${e}</span>`).join('')}</div>`;
  san.querySelector('.hom b')!.textContent = String(daCat);
  for (const e of san.querySelectorAll<HTMLElement>('[data-id]')) if (cho.has(e.dataset.id!)) e.style.cssText = cho.get(e.dataset.id!)!;
  san.addEventListener('pointerover', (e) => { const z = (e.target as Element).closest<HTMLElement>('[data-ct]'); if (z) vao(z.dataset.ct!); });
  san.addEventListener('dragstart', (e) => e.preventDefault());
  san.addEventListener('pointerdown', (e) => {
    const t = e.target as HTMLElement; if (e.button !== 0) return;
    const tranh = t.closest<HTMLElement>('.anh'), goc = t.closest('.goc'), keo = t.closest('[data-keo]'), el = t.closest<HTMLElement>('[data-id]'); if (!el) return;
    el.parentElement!.querySelectorAll<HTMLElement>('.cs').forEach((c) => { c.style.zIndex = c === el ? '2' : '1'; });
    if (!tranh && !goc && !keo) return;
    e.preventDefault(); san.setPointerCapture(e.pointerId); const S = san.getBoundingClientRect(), R = el.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, anh = tranh?.firstElementChild as SVGElement | undefined, a0 = anh ? [parseFloat(anh.style.marginLeft) || 0, parseFloat(anh.style.marginTop) || 0] as const : null;
    const kep = (v: number, a: number, b: number): number => Math.min(Math.max(v, a), Math.max(a, b));
    san.style.cursor = goc ? 'nwse-resize' : 'grabbing';
    const laTep = el.dataset.id === 't1', hom = san.querySelector<HTMLElement>('.hom')!; let daBao = false;
    const trenHom = (m: PointerEvent): boolean => { const h = hom.getBoundingClientRect(); return laTep && m.clientX > h.left - 14 && m.clientX < h.right + 14 && m.clientY > h.top - 14 && m.clientY < h.bottom + 14; };
    const di = (m: PointerEvent): void => {
      if (!daBao && !tranh && Math.hypot(m.clientX - x0, m.clientY - y0) > 5) { daBao = true; keoDo(goc ? 'coGian' : laTep || el === hom ? 'tep' : 'cuaSo'); if (laTep) el.classList.add('dang-keo'); }
      hom.classList.toggle('mo', trenHom(m));
      const dx = m.clientX - x0, dy = m.clientY - y0;
      if (anh && a0) { anh.style.marginLeft = `${kep(a0[0] + dx, -R.width * 0.18, R.width * 0.18)}px`; anh.style.marginTop = `${kep(a0[1] + dy, -R.height * 0.12, R.height * 0.12)}px`; return; }
      if (goc) { el.style.width = `${kep(R.width + dx, 170, S.right - R.left - 8)}px`; el.style.height = `${kep(R.height + dy, 110, S.bottom - R.top - 8)}px`; } else { el.style.right = el.style.bottom = 'auto'; el.style.left = `${kep(R.left - S.left + dx, 4, S.width - R.width - 4)}px`; el.style.top = `${kep(R.top - S.top + dy, 28, S.height - R.height - 4)}px`; }
      cho.set(el.dataset.id!, el.style.cssText);
    };
    const xong = (m: PointerEvent): void => { if (daBao) keoDo(null);
      el.classList.remove('dang-keo'); hom.classList.remove('mo');
      // Thả tệp vào thư mục: tệp chui vào, lát sau có tệp mới để thử lại.
      if (daBao && trenHom(m)) { daCat++; hom.querySelector('b')!.textContent = String(daCat); hom.classList.add('nhan-tep'); el.style.visibility = 'hidden'; setTimeout(() => { hom.classList.remove('nhan-tep'); el.style.cssText = 'left:112px;bottom:206px'; cho.delete('t1'); }, 1500); }
      san.style.cursor = ''; san.removeEventListener('pointermove', di); san.removeEventListener('pointerup', xong); san.removeEventListener('pointercancel', xong); };
    san.addEventListener('pointermove', di); san.addEventListener('pointerup', xong); san.addEventListener('pointercancel', xong);
  });
};
