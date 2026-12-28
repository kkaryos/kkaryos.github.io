// Small helpers for the scientific drawings.
const f = (n: number) => +n.toFixed(1);
export type P = [number, number];
/** Point at distance r and angle d (degrees, counter-clockwise from the right). */
export const polar = ([cx, cy]: P, r: number, d: number): P => [f(cx + r * Math.cos((d * Math.PI) / 180)), f(cy - r * Math.sin((d * Math.PI) / 180))];
export const line = (...p: P[]) => 'M' + p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');
/** Filled arrowhead at the point `b`, coming from `a`; t < 1 puts it part of the way along. */
export const head = (a: P, b: P, size = 11, t = 1) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / L, v = (b[1] - a[1]) / L;
  const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, w = size * 0.42;
  return `${line([x, y], [x - u * size - v * w, y - v * size + u * w], [x - u * size + v * w, y - v * size - u * w])}Z`;
};
