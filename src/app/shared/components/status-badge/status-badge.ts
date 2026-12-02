import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppointmentStatus } from '@app/core/models';

const LABELS: Record<AppointmentStatus, string> = {
  pending: 'Aguardando aprovação',
  confirmed: 'Confirmado',
  completed: 'Realizado',
  rejected: 'Recusado',
  cancelled: 'Cancelado',
  no_show: 'Não compareceu',
  expired: 'Expirado',
};

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-tone]': 'tone()' },
})
export class StatusBadge {
  readonly status = input.required<AppointmentStatus>();

  protected readonly label = computed(() => LABELS[this.status()]);
  protected readonly tone = computed(() => {
    const s = this.status();
    return s === 'pending' ? 'pending' : s === 'confirmed' || s === 'completed' ? 'confirmed' : 'closed';
  });
}
