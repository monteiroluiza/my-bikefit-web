import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ApiError, Appointment, ServiceOffering, Slot } from '@app/core/models';
import { AppointmentApiService } from '@app/core/services/appointment-api.service';
import { AvailabilityApiService } from '@app/core/services/availability-api.service';
import { CatalogApiService } from '@app/core/services/catalog-api.service';
import { ToastService } from '@app/core/services/toast.service';
import { Button } from '@app/shared/components/button/button';
import { Calendar } from '@app/shared/components/calendar/calendar';
import { EmptyState } from '@app/shared/components/empty-state/empty-state';
import { DurationPipe } from '@app/shared/pipes/duration.pipe';
import { MoneyPipe } from '@app/shared/pipes/money.pipe';
import { formatDateLong, formatTime, monthRange, toDateKey } from '@app/shared/utils/date.utils';
import { MyAppointments } from './my-appointments/my-appointments';

// A API aceita no maximo 92 dias por consulta; meses alem da janela sao buscados ao navegar no calendario.
const WINDOW_DAYS = 90;

@Component({
  selector: 'app-booking',
  imports: [FormsModule, Button, Calendar, EmptyState, MyAppointments, MoneyPipe, DurationPipe],
  templateUrl: './booking.html',
  styleUrl: './booking.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Booking {
  private readonly availability = inject(AvailabilityApiService);
  private readonly catalog = inject(CatalogApiService);
  private readonly appointments = inject(AppointmentApiService);
  private readonly toast = inject(ToastService);

  protected readonly slots = signal<Slot[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadFailed = signal(false);
  protected readonly mine = signal<Appointment[]>([]);
  private readonly services = signal<ServiceOffering[]>([]);

  protected readonly selectedDay = signal('');
  protected readonly selectedSlotId = signal<string | null>(null);
  protected readonly notes = signal('');
  protected readonly submitting = signal(false);

  /** Chave de idempotencia: nova a cada horario escolhido, reaproveitada em reenvios. */
  private idempotencyKey = crypto.randomUUID();

  protected readonly availableDates = computed(() => new Set(this.slots().map((s) => toDateKey(s.startsAt))));
  protected readonly dayLabel = computed(() => (this.selectedDay() ? formatDateLong(this.selectedDay()) : ''));
  protected readonly daySlots = computed(() =>
    this.slots()
      .filter((s) => toDateKey(s.startsAt) === this.selectedDay())
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  );
  protected readonly selectedSlot = computed(() => this.slots().find((s) => s.id === this.selectedSlotId()) ?? null);
  protected readonly description = computed(
    () => this.services().find((s) => s.id === this.selectedSlot()?.serviceId)?.description ?? null,
  );

  constructor() {
    this.loadSlots();
    this.loadMine();
    this.catalog.listActive().subscribe({ next: (list) => this.services.set(list), error: () => undefined });
  }

  protected time(slot: Slot): string {
    return formatTime(slot.startsAt);
  }

  protected loadSlots(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    const from = new Date();
    const to = new Date(from.getTime() + WINDOW_DAYS * 24 * 60 * 60 * 1000);
    this.availability
      .listFree(from, to)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (slots) => {
          this.slots.set(slots);
          this.keepSelectionValid();
        },
        error: () => this.loadFailed.set(true),
      });
  }

  /** Busca os horarios do mes exibido quando ele esta alem da janela inicial. */
  protected loadMonth(m: { year: number; month: number }): void {
    const { from, to } = monthRange(m.year, m.month);
    const start = from < new Date() ? new Date() : from;
    if (to <= start) return;
    this.availability.listFree(start, to).subscribe({
      next: (list) =>
        this.slots.update((current) => {
          const known = new Set(current.map((s) => s.id));
          return [...current, ...list.filter((s) => !known.has(s.id))];
        }),
      error: () => undefined,
    });
  }

  protected selectDay(key: string): void {
    this.selectedDay.set(key);
    this.selectedSlotId.set(null);
  }

  protected selectSlot(slot: Slot): void {
    this.selectedSlotId.set(slot.id);
    this.idempotencyKey = crypto.randomUUID();
  }

  protected request(): void {
    const slot = this.selectedSlot();
    if (!slot || this.submitting()) return;

    this.submitting.set(true);
    this.appointments
      .request({ slotId: slot.id, clientNotes: this.notes().trim() || null }, this.idempotencyKey)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          this.toast.show('Solicitação enviada. Matheus vai confirmar em breve.');
          this.selectedSlotId.set(null);
          this.notes.set('');
          this.idempotencyKey = crypto.randomUUID();
          this.loadSlots();
          this.loadMine();
        },
        error: (e: ApiError) => {
          this.toast.error(e.message);
          // Horario ocupado ou removido: atualiza a lista para refletir a realidade.
          if (e.status !== 0 && e.status !== 429 && e.status < 500) {
            this.selectedSlotId.set(null);
            this.loadSlots();
          }
        },
      });
  }

  private loadMine(): void {
    this.appointments.listMine().subscribe({
      next: (list) => this.mine.set(list),
      error: (e: ApiError) => this.toast.error(e.message),
    });
  }

  /** Escolhe o primeiro dia com horario e descarta a selecao se o horario sumiu. */
  private keepSelectionValid(): void {
    const dates = [...this.availableDates()].sort();
    if (!dates.includes(this.selectedDay())) this.selectedDay.set(dates[0] ?? '');
    if (!this.slots().some((s) => s.id === this.selectedSlotId())) this.selectedSlotId.set(null);
  }
}
