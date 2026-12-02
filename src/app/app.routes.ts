import { Routes } from '@angular/router';
import { clientGuard, guestGuard, providerGuard } from './core/guards/auth.guards';

// As telas de /agendamento e /painel entram nas subetapas 7.3 e 7.4; ate la usam a
// pagina temporaria "session-check" para validar sessao e guards.
const sessionCheck = () =>
  import('./features/dev/session-check/session-check').then((m) => m.SessionCheck);

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./features/home/home').then((m) => m.Home) },
  {
    path: 'styleguide',
    loadComponent: () => import('./features/dev/styleguide/styleguide').then((m) => m.Styleguide),
  },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login/login').then((m) => m.Login) },
  { path: 'agendamento', canActivate: [clientGuard], loadComponent: sessionCheck, data: { title: 'Agendamento (cliente)' } },
  { path: 'painel', canActivate: [providerGuard], loadComponent: sessionCheck, data: { title: 'Painel (prestador)' } },
  { path: '**', redirectTo: '' },
];
