export function parseNum(v: unknown, precision = 2): number {
  if (v === null || v === undefined) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? (precision !== undefined ? Number(n.toFixed(precision)) : n) : 0;
}
