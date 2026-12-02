import { Injectable, inject, signal } from '@angular/core';
import { AppointmentApiService } from '@app/core/services/appointment-api.service';

/** Estado compartilhado do painel: contador de solicitacoes pendentes exibido na aba. */
@Injectable({ providedIn: 'root' })
export class PanelState {
  private readonly api = inject(AppointmentApiService);
  readonly pendingCount = signal(0);

  refresh(): void {
    this.api.listForProvider('pending').subscribe({
      next: (list) => this.pendingCount.set(list.length),
      error: () => undefined,
    });
  }
}
