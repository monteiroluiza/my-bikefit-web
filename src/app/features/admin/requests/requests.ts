import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import { AdminAppointment, ApiError } from '@app/core/models';
import { AppointmentApiService } from '@app/core/services/appointment-api.service';
import { ToastService } from '@app/core/services/toast.service';
import { Button } from '@app/shared/components/button/button';
import { EmptyState } from '@app/shared/components/empty-state/empty-state';
import { PanelState } from '../panel-state.service';
import { RequestCard } from './request-card/request-card';

@Component({
  selector: 'app-requests',
  imports: [Button, EmptyState, RequestCard],
  templateUrl: './requests.html',
  styleUrl: './requests.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Requests {
  private readonly api = inject(AppointmentApiService);
  private readonly state = inject(PanelState);
  private readonly toast = inject(ToastService);

  protected readonly items = signal<AdminAppointment[]>([]);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly busyId = signal<string | null>(null);

  protected readonly pending = computed(() =>
    this.items()
      .filter((a) => a.status === 'pending')
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  );
  protected readonly upcoming = computed(() =>
    this.items()
      .filter((a) => a.status === 'confirmed' && Date.parse(a.endsAt) >= Date.now())
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
  );
  /** Recusados, cancelados e confirmados que ja passaram (a baixa como realizado fica para a v2). */
  protected readonly history = computed(() => {
    const open = new Set([...this.pending(), ...this.upcoming()].map((a) => a.id));
    return this.items()
      .filter((a) => !open.has(a.id))
      .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.api
      .listForProvider()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (list) => {
          this.items.set(list);
          this.syncCount();
        },
        error: () => this.failed.set(true),
      });
  }

  protected approve(a: AdminAppointment): void {
    this.run(a, this.api.approve(a.id), 'Agendamento aprovado.');
  }

  protected reject(a: AdminAppointment, reason?: string): void {
    this.run(a, this.api.reject(a.id, reason), 'Solicitação recusada. O horário está livre.');
  }

  protected cancel(a: AdminAppointment, reason?: string): void {
    this.run(a, this.api.cancel(a.id, reason), 'Agendamento cancelado. O horário está livre.');
  }

  private run(a: AdminAppointment, request$: Observable<AdminAppointment>, success: string): void {
    this.busyId.set(a.id);
    request$.pipe(finalize(() => this.busyId.set(null))).subscribe({
      next: (updated) => {
        this.items.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
        this.syncCount();
        this.toast.show(success);
      },
      error: (e: ApiError) => {
        this.toast.error(e.message);
        this.load();
      },
    });
  }

  private syncCount(): void {
    this.state.pendingCount.set(this.items().filter((a) => a.status === 'pending').length);
  }
}
