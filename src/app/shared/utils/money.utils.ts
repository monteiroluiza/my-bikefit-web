/** "450,00" ou "1.234,56" -> centavos; invalido ou zero -> null. */
export function parsePriceToCents(raw: string): number | null {
  let v = raw.replace(/[^\d.,]/g, '');
  if (!v) return null;
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

/** 45000 -> "450,00". */
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',');
}
