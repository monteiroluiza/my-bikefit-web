import { Pipe, PipeTransform } from '@angular/core';

/** Minutos em texto: 120 -> "2 horas", 90 -> "1h30", 45 -> "45 min". */
@Pipe({ name: 'duration' })
export class DurationPipe implements PipeTransform {
  transform(minutes: number | null | undefined): string {
    if (minutes == null) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return h === 1 ? '1 hora' : `${h} horas`;
    return `${h}h${String(m).padStart(2, '0')}`;
  }
}
