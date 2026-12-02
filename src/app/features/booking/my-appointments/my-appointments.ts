import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Appointment } from '@app/core/models';
import { EmptyState } from '@app/shared/components/empty-state/empty-state';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import { formatDateTimeLong } from '@app/shared/utils/date.utils';

/** Lista "Meus agendamentos". Na v1 o cliente apenas acompanha: o cancelamento e feito pelo prestador. */
@Component({
  selector: 'app-my-appointments',
  imports: [EmptyState, StatusBadge],
  templateUrl: './my-appointments.html',
  styleUrl: './my-appointments.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyAppointments {
  readonly appointments = input.required<Appointment[]>();

  protected readonly sorted = computed(() =>
    [...this.appointments()].sort((a, b) => b.startsAt.localeCompare(a.startsAt)),
  );

  protected when(a: Appointment): string {
    return formatDateTimeLong(a.startsAt);
  }

  protected reason(a: Appointment): string | null {
    return a.status === 'rejected' ? a.rejectionReason : a.status === 'cancelled' ? a.cancellationReason : null;
  }
}
