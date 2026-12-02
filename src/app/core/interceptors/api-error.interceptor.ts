import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ApiError } from '../models';

/** Converte qualquer falha HTTP em ApiError e derruba a sessao quando ela expira (401). */
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  // inject() so funciona de forma sincrona, por isso as dependencias sao resolvidas aqui.
  const auth = inject(AuthService);
  const router = inject(Router);
  return next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse)) {
        return throwError(() => err);
      }
      // 401 fora do fluxo de autenticacao = sessao expirada ou invalidada (ex.: troca de senha).
      if (err.status === 401 && !req.url.includes('/auth/')) {
        auth.clearSession();
        router.navigate(['/login']);
      }
      return throwError(() => toApiError(err));
    }),
  );
};

export function toApiError(err: HttpErrorResponse): ApiError {
  if (err.status === 0) {
    return {
      code: 'NETWORK_ERROR',
      message: 'Não foi possível conectar ao servidor. Verifique sua conexão.',
      fieldErrors: {},
      status: 0,
    };
  }
  const body = err.error as Partial<ApiError> | null;
  return {
    code: body?.code ?? 'UNKNOWN_ERROR',
    message: body?.message ?? 'Algo deu errado. Tente novamente.',
    fieldErrors: body?.fieldErrors ?? {},
    status: err.status,
  };
}
