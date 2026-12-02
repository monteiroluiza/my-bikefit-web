import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, concatMap, finalize, from, map, of, toArray } from 'rxjs';
import { ApiError, ServiceOffering, Slot } from '@app/core/models';
import { AvailabilityApiService } from '@app/core/services/availability-api.service';
import { CatalogApiService } from '@app/core/services/catalog-api.service';
import { ToastService } from '@app/core/services/toast.service';
import { Button } from '@app/shared/components/button/button';
import { Calendar } from '@app/shared/components/calendar/calendar';
import { Icon } from '@app/shared/components/icon/icon';
import { DurationPipe } from '@app/shared/pipes/duration.pipe';
import { MoneyPipe } from '@app/shared/pipes/money.pipe';
import { formatDateLong, formatTime, monthRange, toDateKey, todayKey, zonedToInstant } from '@app/shared/utils/date.utils';

// A API aceita no maximo 92 dias por consulta; meses alem da janela sao buscados ao navegar no calendario.
const WINDOW_DAYS = 90;
const MAX_BATCH = 40;

const toMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};
const toTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

type PublishResult = { ok: true } | { ok: false; message: string };

@Component({
  selector: 'app-schedule',
  imports: [FormsModule, Button, Calendar, Icon, DurationPipe, MoneyPipe],
  templateUrl: './schedule.html',
  styleUrl: './schedule.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Schedule {
  private readonly catalog = inject(CatalogApiService);
  private readonly availability = inject(AvailabilityApiService);
  private readonly toast = inject(ToastService);

  protected readonly today = todayKey();
  protected readonly services = signal<ServiceOffering[]>([]);
  protected readonly slots = signal<Slot[]>([]);
  protected readonly date = signal(this.today);
  protected readonly serviceId = signal('');
  protected readonly start = signal('08:00');
  protected readonly end = signal('18:00');
  protected readonly publishing = signal(false);
  protected readonly removingId = signal<string | null>(null);

  protected readonly selectedService = computed(() => this.services().find((s) => s.id === this.serviceId()) ?? null);

  /** Horarios consecutivos que cabem na janela, cada um com a duracao do servico. */
  protected readonly planned = computed(() => {
    const service = this.selectedService();
    if (!service || !this.start() || !this.end()) return [];
    const times: string[] = [];
    for (let m = toMinutes(this.start()); m + service.durationMinutes <= toMinutes(this.end()); m += service.durationMinutes) {
      times.push(toTime(m));
      if (times.length > MAX_BATCH) break;
    }
    return times;
  });
  protected readonly tooMany = computed(() => this.planned().length > MAX_BATCH);

  private readonly published = computed(() => this.slots().filter((s) => s.status === 'published'));
  protected readonly availableDates = computed(() => new Set(this.published().map((s) => toDateKey(s.startsAt))));
  protected readonly daySlots = computed(() =>
    this.published()
      .filter((s) => toDateKey(s.startsAt) === this.date())
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  );
  protected readonly dayLabel = computed(() => (this.date() ? formatDateLong(this.date()) : ''));

  constructor() {
    this.catalog.listAll().subscribe({
      next: (all) => {
        const active = all.filter((s) => s.active);
        this.services.set(active);
        if (!this.serviceId() && active.length > 0) this.serviceId.set(active[0].id);
      },
      error: (e: ApiError) => this.toast.error(e.message),
    });
    this.loadSlots();
  }

  protected time(iso: string): string {
    return formatTime(iso);
  }

  protected publish(): void {
    const service = this.selectedService();
    const times = this.planned();
    const day = this.date();
    if (!service || !day) {
      this.toast.error('Escolha a data e o serviço.');
      return;
    }
    if (times.length === 0 || this.tooMany()) {
      this.toast.error(
        this.tooMany()
          ? `Muitos horários de uma vez (máximo ${MAX_BATCH}). Reduza a janela.`
          : 'A janela deve comportar ao menos um atendimento.',
      );
      return;
    }

    this.publishing.set(true);
    from(times)
      .pipe(
        concatMap((t) =>
          this.availability.create({ serviceId: service.id, startsAt: zonedToInstant(day, t) }).pipe(
            map((): PublishResult => ({ ok: true })),
            catchError((e: ApiError) => of<PublishResult>({ ok: false, message: e.message })),
          ),
        ),
        toArray(),
        finalize(() => this.publishing.set(false)),
      )
      .subscribe((results) => {
        const created = results.filter((r) => r.ok).length;
        const failures = results.filter((r): r is { ok: false; message: string } => !r.ok);
        if (failures.length === 0) {
          this.toast.show(`${created} horário(s) publicado(s) para seus clientes.`);
        } else if (created === 0) {
          this.toast.error(failures[0].message);
        } else {
          this.toast.show(`${created} publicado(s); ${failures.length} não pôde(ram) ser publicado(s): ${failures[0].message}`);
        }
        this.loadSlots();
      });
  }

  /** Busca os horarios do mes exibido quando ele esta alem da janela inicial. */
  protected loadMonth(m: { year: number; month: number }): void {
    const { from, to } = monthRange(m.year, m.month);
    this.availability.listForProvider(from, to).subscribe({
      next: (list) =>
        this.slots.update((current) => {
          const known = new Set(current.map((s) => s.id));
          return [...current, ...list.filter((s) => !known.has(s.id))];
        }),
      error: () => undefined,
    });
  }

  protected remove(slot: Slot): void {
    this.removingId.set(slot.id);
    this.availability
      .unpublish(slot.id)
      .pipe(finalize(() => this.removingId.set(null)))
      .subscribe({
        next: () => {
          this.toast.show('Horário removido.');
          this.loadSlots();
        },
        error: (e: ApiError) => {
          this.toast.error(e.message);
          this.loadSlots();
        },
      });
  }

  private loadSlots(): void {
    const fromDate = new Date(zonedToInstant(todayKey(), '00:00'));
    const to = new Date(fromDate.getTime() + WINDOW_DAYS * 24 * 60 * 60 * 1000);
    this.availability.listForProvider(fromDate, to).subscribe({
      next: (list) => this.slots.set(list),
      error: (e: ApiError) => this.toast.error(e.message),
    });
  }
}
