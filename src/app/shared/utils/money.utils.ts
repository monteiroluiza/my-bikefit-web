/** "450,00" ou "1.234,56" -> centavos; invalido ou zero -> null. */
export function parsePriceToCents(raw: string): number | null {
  let v = raw.replace(/[^\d.,]/g, '');
  if (!v) return null;
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

const priceFmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 45000 -> "450,00"; 123456 -> "1.234,56". */
export function centsToInput(cents: number): string {
  return priceFmt.format(cents / 100);
}

/** Mascara de digitacao: so numeros, preenchidos da direita para a esquerda ("45000" -> "450,00"). */
export function maskPrice(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
  return digits === '' ? '' : centsToInput(Number(digits));
}
