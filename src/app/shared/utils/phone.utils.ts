/** Mascara de telefone brasileiro: "11987654321" -> "(11) 98765-4321". */
export function formatPhone(raw: string): string {
  const n = raw.replace(/\D/g, '').slice(0, 11);
  return n.length > 6 ? `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}` : n;
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}
