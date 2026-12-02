import { Routes } from '@angular/router';
import { Panel } from './panel/panel';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: Panel,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'solicitacoes' },
      { path: 'solicitacoes', loadComponent: () => import('./requests/requests').then((m) => m.Requests) },
      { path: 'horarios', loadComponent: () => import('./schedule/schedule').then((m) => m.Schedule) },
      {
        path: 'servicos',
        loadComponent: () => import('./service-offerings/service-offerings').then((m) => m.ServiceOfferings),
      },
      { path: 'configuracoes', loadComponent: () => import('./settings/settings').then((m) => m.Settings) },
      { path: 'banner', loadComponent: () => import('./banner/banner').then((m) => m.Banner) },
    ],
  },
];
