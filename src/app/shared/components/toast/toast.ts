import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '@app/core/services/toast.service';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-toast',
  imports: [Icon],
  templateUrl: './toast.html',
  styleUrl: './toast.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Toast {
  protected readonly service = inject(ToastService);
}
