import { Routes } from '@angular/router';
import { clientGuard, guestGuard, providerGuard } from './core/guards/auth.guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./features/home/home').then((m) => m.Home) },
  {
    path: 'styleguide',
    loadComponent: () => import('./features/dev/styleguide/styleguide').then((m) => m.Styleguide),
  },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login/login').then((m) => m.Login) },
  { path: 'agendamento', canActivate: [clientGuard], loadComponent: () => import('./features/booking/booking').then((m) => m.Booking) },
  { path: 'painel', canActivate: [providerGuard], loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: '**', redirectTo: '' },
];
