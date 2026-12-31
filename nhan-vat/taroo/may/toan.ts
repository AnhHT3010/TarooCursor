export const RAD = Math.PI / 180;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const smooth = (a: number, b: number, v: number): number => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
export const wrap180 = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180;

/** Uốn mặt phẳng trơn (thin-plate spline) đi qua các cặp điểm mốc: src[i] -> dst[i]. */
export const tps = (src: number[], dst: number[], lam: number): ((x: number, y: number) => [number, number]) => {
  const n = src.length / 2, N = n + 3;
  const U = (d2: number): number => (d2 < 1e-9 ? 0 : d2 * Math.log(d2));
  const M = Array.from({ length: N }, () => new Float64Array(N + 2));
  for (let i = 0; i < n; i++) {
    const r = M[i]!, x = src[2 * i]!, y = src[2 * i + 1]!;
    for (let j = 0; j < n; j++) r[j] = U((x - src[2 * j]!) ** 2 + (y - src[2 * j + 1]!) ** 2);
    r[i] = r[i]! + lam;
    r[n] = 1; r[n + 1] = x; r[n + 2] = y;
    M[n]![i] = 1; M[n + 1]![i] = x; M[n + 2]![i] = y;
    r[N] = dst[2 * i]! - x; r[N + 1] = dst[2 * i + 1]! - y;
  }
  for (let c = 0; c < N; c++) {
    let p = c;
    for (let r = c + 1; r < N; r++) if (Math.abs(M[r]![c]!) > Math.abs(M[p]![c]!)) p = r;
    [M[c], M[p]] = [M[p]!, M[c]!];
    const a = M[c]!, d = a[c]! || 1e-12;
    for (let r = c + 1; r < N; r++) {
      const b = M[r]!, f = b[c]! / d;
      if (f) for (let k = c; k < N + 2; k++) b[k] = b[k]! - f * a[k]!;
    }
  }
  const wx = new Float64Array(N), wy = new Float64Array(N);
  for (let i = N - 1; i >= 0; i--) {
    const r = M[i]!;
    let sx = r[N]!, sy = r[N + 1]!;
    for (let j = i + 1; j < N; j++) { sx -= r[j]! * wx[j]!; sy -= r[j]! * wy[j]!; }
    wx[i] = sx / (r[i]! || 1e-12); wy[i] = sy / (r[i]! || 1e-12);
  }
  return (x, y) => {
    let dx = wx[n]! + wx[n + 1]! * x + wx[n + 2]! * y, dy = wy[n]! + wy[n + 1]! * x + wy[n + 2]! * y;
    for (let i = 0; i < n; i++) { const u = U((x - src[2 * i]!) ** 2 + (y - src[2 * i + 1]!) ** 2); dx += wx[i]! * u; dy += wy[i]! * u; }
    return [dx, dy];
  };
};
