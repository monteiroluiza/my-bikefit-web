import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ToastService } from '@app/core/services/toast.service';
import { AppointmentStatus } from '@app/core/models';
import { Button } from '@app/shared/components/button/button';
import { Calendar } from '@app/shared/components/calendar/calendar';
import { EmptyState } from '@app/shared/components/empty-state/empty-state';
import { Icon } from '@app/shared/components/icon/icon';
import { ICON_NAMES } from '@app/shared/components/icon/icons';
import { Media } from '@app/shared/components/media/media';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import { DurationPipe } from '@app/shared/pipes/duration.pipe';
import { MoneyPipe } from '@app/shared/pipes/money.pipe';
import { addDays, todayKey } from '@app/shared/utils/date.utils';

/** Pagina temporaria para validar tokens e componentes compartilhados. Remover antes do deploy. */
@Component({
  selector: 'app-styleguide',
  imports: [Button, Calendar, EmptyState, Icon, Media, StatusBadge, MoneyPipe, DurationPipe],
  templateUrl: './styleguide.html',
  styleUrl: './styleguide.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Styleguide {
  protected readonly toast = inject(ToastService);
  protected readonly icons = ICON_NAMES;
  protected readonly statuses: AppointmentStatus[] = ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'];
  protected readonly swatches = [
    { name: 'bg', token: '--color-bg' },
    { name: 'surface', token: '--color-surface' },
    { name: 'surface-raised', token: '--color-surface-raised' },
    { name: 'light', token: '--color-light' },
    { name: 'light-alt', token: '--color-light-alt' },
    { name: 'text-muted', token: '--color-text-muted' },
    { name: 'text-faint', token: '--color-text-faint' },
    { name: 'highlight', token: '--color-highlight' },
    { name: 'status-pending', token: '--status-pending-bg' },
    { name: 'danger', token: '--color-danger' },
  ];

  protected readonly selectedDay = signal(addDays(todayKey(), 1));
  /** Dias de exemplo com horario: proximos 20 dias, exceto sabado e domingo. */
  protected readonly availableDates: ReadonlySet<string> = new Set(
    Array.from({ length: 40 }, (_, i) => addDays(todayKey(), i)).filter((key) => {
      const dow = new Date(`${key}T12:00:00Z`).getUTCDay();
      return dow !== 0 && dow !== 6;
    }),
  );
}
