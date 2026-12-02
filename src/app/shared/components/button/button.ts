import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icons';

export type ButtonVariant = 'solid' | 'outline';

/** Uso: <button app-button>, <a app-button routerLink="..."> com variant e icon opcionais. */
@Component({
  selector: 'button[app-button], a[app-button]',
  imports: [Icon],
  templateUrl: './button.html',
  styleUrl: './button.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.outline]': "variant() === 'outline'" },
})
export class Button {
  readonly variant = input<ButtonVariant>('solid');
  readonly icon = input<IconName | null>(null);
}
