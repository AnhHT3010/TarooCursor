/** Vẽ các mảnh tranh bằng lưới uốn được (WebGL). Một khung vẽ dùng chung cho mọi nhân vật, vẽ xong chép sang khung riêng của từng con. */
export interface O { x: number; y: number; w: number; h: number }
/** Mảnh lưới: đỉnh (x, y trên hình vẽ; u, v trên tranh) và tam giác. */
export interface Luoi { d: Float32Array; i: Uint16Array }

const VS = '#version 300 es\nin vec4 a;in vec2 b;uniform mat3 m;uniform vec2 k;out vec2 t;out vec2 r;void main(){vec3 p=m*vec3(a.xy,1.);gl_Position=vec4(p.x*k.x-1.,1.-p.y*k.y,0.,1.);t=a.zw;r=b;}';
// Lấy mẫu hơi nghiêng về mức nét hơn, để thu nhỏ mà nét viền không mềm đi.
const FS = '#version 300 es\nprecision mediump float;in vec2 t;in vec2 r;uniform sampler2D s;uniform float toi;uniform float bien;out vec4 o;void main(){vec4 c=texture(s,t,-.6);if(bien>0.)c=mix(c,texture(s,r,-.6),bien);o=vec4(c.rgb*toi,c.a);}';
let gl: WebGL2RenderingContext | null = null, cv: HTMLCanvasElement, oM: WebGLUniformLocation, oK: WebGLUniformLocation, oT: WebGLUniformLocation, oB: WebGLUniformLocation, aB = -1, bD: WebGLBuffer, bI: WebGLBuffer;
const tranh = new Map<string, WebGLTexture>();
const mo = (): WebGL2RenderingContext | null => {
  if (gl && !gl.isContextLost()) return gl;
  cv = document.createElement('canvas'); tranh.clear(); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) return null;
  const g = gl, p = g.createProgram()!; for (const [loai, ma] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const s = g.createShader(loai)!; g.shaderSource(s, ma); g.compileShader(s); g.attachShader(p, s); }
  g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); g.useProgram(p); oM = g.getUniformLocation(p, 'm')!; oK = g.getUniformLocation(p, 'k')!; oT = g.getUniformLocation(p, 'toi')!; oB = g.getUniformLocation(p, 'bien')!; aB = g.getAttribLocation(p, 'b');
  bD = g.createBuffer()!; bI = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, bD); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, bI); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 4, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); return g;
};
/** Tờ tranh có hai cỡ. Bản một nửa (khop/nho/) đủ nét tới 0,46 điểm ảnh cho mỗi đơn vị tranh, và nhẹ hơn bốn lần cả trên đĩa lẫn trong bộ nhớ. Toạ độ trên tranh là tỉ lệ nên dùng bản nào cũng như nhau. */
export const chonTranh = (ten: string, tiLe: number): string => `nhan-vat/khop/${tiLe > 0.46 ? '' : 'nho/'}${ten}.webp`;
/** Màn Cài đặt có nhiều con: nạp thưa ra, vì tiến trình đồ hoạ dùng chung với sân, dồn cục thì nhân vật khựng theo. Và giữ tranh lại, vì hình nhỏ chỉ vẽ một lần. */
let thua = false;
export const napThua = (): void => { thua = true; };
/** Giải mã ở luồng khác, ra tấm hình sẵn để đưa thẳng lên card đồ hoạ. */
const nap = async (duong: string): Promise<ImageBitmap> => { const i = new Image(); i.src = duong; await i.decode(); const b = await createImageBitmap(i, { premultiplyAlpha: 'premultiply' }); i.src = ''; return b; };
let luot: Promise<unknown> = Promise.resolve(), dangXep = false;
/** cho: ai đang đợi tờ nào. hang: tờ đã giải mã, đợi lên card đồ hoạ. dungLuc: lần cuối vẽ bằng tờ đó. */
const cho = new Map<string, (() => void)[]>(), hang: [string, ImageBitmap][] = [], dungLuc = new Map<string, number>();
/** Mỗi khung hình đưa lên một tấm, để không khung nào phải gánh nhiều. Lên xong thì trả ngay bản đã giải mã: chỉ còn một bản, nằm trên card đồ hoạ. */
const xep = (): void => {
  const d = hang.shift(); if (!d) { dangXep = false; return; }
  const [duong, b] = d, g = mo(); if (g) dua(g, duong, b); b.close(); const ds = cho.get(duong) ?? []; cho.delete(duong); ds.forEach((f) => f()); requestAnimationFrame(xep);
};
export const sanSang = (duong: string, xong: () => void): boolean => {
  if (tranh.has(duong)) return true; const c = cho.get(duong); if (c) { c.push(xong); return false; }
  cho.set(duong, [xong]); luot = luot.then(() => nap(duong)).then((b) => { hang.push([duong, b]); if (!dangXep) { dangXep = true; requestAnimationFrame(xep); } return new Promise((r) => setTimeout(r, thua ? 40 : 0)); }).catch(() => cho.delete(duong)); return false;
};
const dua = (g: WebGL2RenderingContext, duong: string, b: ImageBitmap): void => {
  const t = g.createTexture()!; tranh.set(duong, t); dungLuc.set(duong, performance.now()); g.bindTexture(g.TEXTURE_2D, t);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
};
/** Tờ đã bị dọn (hay card đồ hoạ vừa khởi động lại) thì nạp lại, vài khung sau là có. */
const layTranh = (g: WebGL2RenderingContext, duong: string): boolean => {
  const t = tranh.get(duong); if (!t) { sanSang(duong, () => {}); return false; }
  dungLuc.set(duong, performance.now()); g.bindTexture(g.TEXTURE_2D, t); return true;
};
/** Dọn tranh của con vừa đổi đi, hay của cỡ cũ. Tờ đồ dùng thì giữ, để lúc lấy đồ ra không trống mất vài khung. */
const don = (): void => { if (thua || !gl) return; const n = performance.now(); for (const [d, t] of tranh) if (n - (dungLuc.get(d) ?? 0) > 20_000 && !d.endsWith('/do.webp')) { gl.deleteTexture(t); tranh.delete(d); } };
if (typeof document !== 'undefined') setInterval(don, 10_000);
/** Bắt đầu một hình rộng w, cao h điểm ảnh thật. */
export const batDau = (w: number, h: number): boolean => { const g = mo(); if (!g) return false; if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); } g.viewport(0, cv.height - h, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(oK, 2 / w, 2 / h); return true; };
/** m: phép biến đổi [a, b, c, d, e, f] như canvas. toi: 1 là đúng màu, nhỏ hơn là sẫm đi. */
export const veLuoi = (duong: string, l: Luoi, m: readonly number[], toi = 1): void => {
  const g = gl!; if (!layTranh(g, duong)) return; g.uniformMatrix3fv(oM, false, [m[0]!, m[1]!, 0, m[2]!, m[3]!, 0, m[4]!, m[5]!, 1]); g.uniform1f(oT, toi);
  g.bufferData(g.ARRAY_BUFFER, l.d, g.STREAM_DRAW); g.bufferData(g.ELEMENT_ARRAY_BUFFER, l.i, g.STREAM_DRAW); g.drawElements(g.TRIANGLES, l.i.length, g.UNSIGNED_SHORT, 0);
};
/** Mảnh đang biến từ góc nhìn này sang góc nhìn kia: mỗi đỉnh có hai chỗ trên tranh, bien là phần của góc sau. Mỗi đỉnh sáu số. */
export const veBien = (duong: string, l: Luoi, m: readonly number[], bien: number, toi = 1): void => {
  const g = gl!; if (!layTranh(g, duong)) return; g.uniformMatrix3fv(oM, false, [m[0]!, m[1]!, 0, m[2]!, m[3]!, 0, m[4]!, m[5]!, 1]); g.uniform1f(oT, toi); g.uniform1f(oB, bien);
  g.bufferData(g.ARRAY_BUFFER, l.d, g.STREAM_DRAW); g.bufferData(g.ELEMENT_ARRAY_BUFFER, l.i, g.STREAM_DRAW); g.vertexAttribPointer(0, 4, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(aB); g.vertexAttribPointer(aB, 2, g.FLOAT, false, 24, 16);
  g.drawElements(g.TRIANGLES, l.i.length, g.UNSIGNED_SHORT, 0); g.disableVertexAttribArray(aB); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.uniform1f(oB, 0);
};
export const chep = (c: CanvasRenderingContext2D, w: number, h: number): void => { gl!.flush(); c.drawImage(cv, 0, 0, w, h, 0, 0, w, h); };

/** Lưới ô vuông phủ một mảnh tranh; doi trả về chỗ mới của điểm (x, y) tính từ trục xoay, theo đơn vị tranh. */
export const luoi = (o: O, rong: number, cao: number, truc: readonly [number, number], n: number, m: number, doi: (x: number, y: number) => [number, number]): Luoi => {
  const d = new Float32Array((n + 1) * (m + 1) * 4), i = new Uint16Array(n * m * 6); let k = 0, q = 0;
  for (let b = 0; b <= m; b++) for (let a = 0; a <= n; a++) { const x = (a / n) * o.w, y = (b / m) * o.h, [X, Y] = doi(x - truc[0], y - truc[1]); d[k++] = X; d[k++] = Y; d[k++] = (o.x + x) / rong; d[k++] = (o.y + y) / cao; }
  for (let b = 0; b < m; b++) for (let a = 0; a < n; a++) { const s = b * (n + 1) + a; i[q++] = s; i[q++] = s + 1; i[q++] = s + n + 1; i[q++] = s + 1; i[q++] = s + n + 2; i[q++] = s + n + 1; }
  return { d, i };
};
