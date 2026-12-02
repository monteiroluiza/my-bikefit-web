import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { formatDateLong, todayKey } from '@app/shared/utils/date.utils';
import { Icon } from '../icon/icon';

interface Month {
  year: number;
  month: number; // 0-11
}

interface Day {
  key: string;
  n: number;
  available: boolean;
  label: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Calendario mensal (semana comecando na segunda). Dias sem horario ficam desabilitados. */
@Component({
  selector: 'app-calendar',
  imports: [Icon],
  templateUrl: './calendar.html',
  styleUrl: './calendar.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Calendar {
  /** Dia selecionado ("AAAA-MM-DD"). */
  readonly selected = input('');
  /** Dias que possuem horario ("AAAA-MM-DD"). */
  readonly availableDates = input<ReadonlySet<string>>(new Set());
  readonly selectedChange = output<string>();
  /** Emitido quando a pessoa troca de mes (para buscar os horarios do novo mes). */
  readonly monthChange = output<Month>();

  protected readonly weekdays = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

  /** Acompanha o dia selecionado, mas a navegacao manual prevalece ate a proxima selecao. */
  private readonly month = linkedSignal<string, Month>({
    source: () => this.selected() || todayKey(),
    computation: (key) => {
      const [year, month] = key.split('-').map(Number);
      return { year, month: month - 1 };
    },
  });

  protected readonly label = computed(() => {
    const { year, month } = this.month();
    const text = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(Date.UTC(year, month, 1)),
    );
    return text.charAt(0).toUpperCase() + text.slice(1);
  });

  protected readonly blanks = computed(() => {
    const { year, month } = this.month();
    return Array.from({ length: (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7 });
  });

  protected readonly days = computed<Day[]>(() => {
    const { year, month } = this.month();
    const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const today = todayKey();
    const available = this.availableDates();
    return Array.from({ length: total }, (_, i) => {
      const key = `${year}-${pad(month + 1)}-${pad(i + 1)}`;
      return { key, n: i + 1, available: key >= today && available.has(key), label: formatDateLong(key) };
    });
  });

  protected shift(delta: number): void {
    const { year, month } = this.month();
    const next = new Date(Date.UTC(year, month + delta, 1));
    const value = { year: next.getUTCFullYear(), month: next.getUTCMonth() };
    this.month.set(value);
    this.monthChange.emit(value);
  }
}
