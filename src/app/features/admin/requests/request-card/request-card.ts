import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminAppointment } from '@app/core/models';
import { Button } from '@app/shared/components/button/button';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import { formatDateTimeLong } from '@app/shared/utils/date.utils';
import { phoneDigits } from '@app/shared/utils/phone.utils';

@Component({
  selector: 'app-request-card',
  imports: [FormsModule, Button, StatusBadge],
  templateUrl: './request-card.html',
  styleUrl: './request-card.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestCard {
  readonly appointment = input.required<AdminAppointment>();
  readonly busy = input(false);

  readonly approve = output<void>();
  readonly reject = output<string | undefined>();
  readonly cancel = output<string | undefined>();

  /** Quando preenchido, mostra o campo de motivo antes de recusar/cancelar. */
  protected readonly mode = signal<'reject' | 'cancel' | null>(null);
  protected readonly reason = signal('');

  protected readonly when = computed(() => formatDateTimeLong(this.appointment().startsAt));
  protected readonly phoneHref = computed(() => `tel:${phoneDigits(this.appointment().client.phone)}`);
  protected readonly canCancel = computed(() => {
    const a = this.appointment();
    return a.status === 'confirmed' && Date.parse(a.endsAt) >= Date.now();
  });
  protected readonly savedReason = computed(() => {
    const a = this.appointment();
    return a.status === 'rejected' ? a.rejectionReason : a.status === 'cancelled' ? a.cancellationReason : null;
  });

  protected confirm(): void {
    const text = this.reason().trim() || undefined;
    if (this.mode() === 'reject') this.reject.emit(text);
    else this.cancel.emit(text);
    this.mode.set(null);
    this.reason.set('');
  }
}
