import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Role } from '../models';

/** Exige login; sem sessao, vai para /login guardando o destino. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isAuthenticated()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Exige um papel especifico; quem esta logado com outro papel vai para a propria area. */
export const roleGuard =
  (role: Role): CanActivateFn =>
  (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.user();
    if (!user) return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
    return user.role === role ? true : router.createUrlTree([auth.homeFor(user.role)]);
  };

export const clientGuard = roleGuard('CLIENT');
export const providerGuard = roleGuard('PROVIDER');

/** Telas de login/cadastro: quem ja esta logado vai direto para a propria area. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const user = auth.user();
  return user ? inject(Router).createUrlTree([auth.homeFor(user.role)]) : true;
};
