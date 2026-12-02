import { Routes } from '@angular/router';
import { clientGuard, guestGuard, providerGuard } from './core/guards/auth.guards';

// As telas reais entram nas subetapas 7.x; ate la, /login, /agendamento e /painel usam a
// pagina temporaria "session-check" para validar sessao e guards.
const sessionCheck = () =>
  import('./features/dev/session-check/session-check').then((m) => m.SessionCheck);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'styleguide' },
  {
    path: 'styleguide',
    loadComponent: () => import('./features/dev/styleguide/styleguide').then((m) => m.Styleguide),
  },
  { path: 'login', canActivate: [guestGuard], loadComponent: sessionCheck, data: { title: 'Login' } },
  { path: 'agendamento', canActivate: [clientGuard], loadComponent: sessionCheck, data: { title: 'Agendamento (cliente)' } },
  { path: 'painel', canActivate: [providerGuard], loadComponent: sessionCheck, data: { title: 'Painel (prestador)' } },
  { path: '**', redirectTo: '' },
];
