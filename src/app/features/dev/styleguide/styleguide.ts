import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '@app/shared/components/icon/icon';
import { ICON_NAMES } from '@app/shared/components/icon/icons';

/** Pagina temporaria para validar tokens, tipografia, campos e icones. Remover antes do deploy. */
@Component({
  selector: 'app-styleguide',
  imports: [Icon],
  templateUrl: './styleguide.html',
  styleUrl: './styleguide.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Styleguide {
  protected readonly icons = ICON_NAMES;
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
}
