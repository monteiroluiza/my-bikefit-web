/** Fuso do negocio: toda data exibida ou enviada considera este fuso, nao o do navegador. */
export const BUSINESS_TZ = 'America/Sao_Paulo';

const keyFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: BUSINESS_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const timeFmt = new Intl.DateTimeFormat('pt-BR', {
  timeZone: BUSINESS_TZ,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const longFmt = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** Chave de dia "AAAA-MM-DD" no fuso do negocio. */
export function toDateKey(value: Date | string): string {
  return keyFmt.format(typeof value === 'string' ? new Date(value) : value);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

/** "08:00" no fuso do negocio. */
export function formatTime(iso: string): string {
  return timeFmt.format(new Date(iso));
}

/** "3 de dezembro de 2026" a partir de uma chave de dia. */
export function formatDateLong(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return longFmt.format(new Date(Date.UTC(y, m - 1, d, 12)));
}

/** "3 de dezembro de 2026 · 08:00" a partir de um instante ISO. */
export function formatDateTimeLong(iso: string): string {
  return `${formatDateLong(toDateKey(iso))} · ${formatTime(iso)}`;
}

/** Soma dias a uma chave de dia. */
export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Converte data + hora local do negocio ("2026-12-03", "08:00") em instante ISO (UTC) para a API. */
export function zonedToInstant(dateKey: string, time: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const offset = tzOffsetMs(guess);
  let ts = guess - offset;
  const refined = tzOffsetMs(ts);
  if (refined !== offset) ts = guess - refined;
  return new Date(ts).toISOString();
}

/** Intervalo [inicio do dia, inicio do dia seguinte) de uma chave, em instantes UTC. */
export function dayRange(key: string): { from: Date; to: Date } {
  return {
    from: new Date(zonedToInstant(key, '00:00')),
    to: new Date(zonedToInstant(addDays(key, 1), '00:00')),
  };
}

function tzOffsetMs(ts: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BUSINESS_TZ,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(ts));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - ts;
}

/** Intervalo [inicio do mes, inicio do mes seguinte) no fuso do negocio. month: 0-11. */
export function monthRange(year: number, month: number): { from: Date; to: Date } {
  const pad = (n: number) => String(n).padStart(2, '0');
  const next = new Date(Date.UTC(year, month + 1, 1));
  return {
    from: new Date(zonedToInstant(`${year}-${pad(month + 1)}-01`, '00:00')),
    to: new Date(zonedToInstant(`${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-01`, '00:00')),
  };
}
