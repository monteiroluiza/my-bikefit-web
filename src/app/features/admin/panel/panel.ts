import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PanelState } from '../panel-state.service';

@Component({
  selector: 'app-panel',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './panel.html',
  styleUrl: './panel.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Panel {
  protected readonly state = inject(PanelState);

  protected readonly tabs = [
    { path: 'solicitacoes', label: 'Agenda / Solicitações', badge: true },
    { path: 'horarios', label: 'Horários disponíveis', badge: false },
    { path: 'servicos', label: 'Serviços', badge: false },
    { path: 'configuracoes', label: 'Configurações', badge: false },
    { path: 'banner', label: 'Banner da Home', badge: false },
  ];

  constructor() {
    this.state.refresh();
  }
}
