import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, firstValueFrom, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChangePasswordRequest, LoginRequest, RegisterRequest, Role, User } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;

  private readonly _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly isProvider = computed(() => this._user()?.role === 'PROVIDER');
  readonly firstName = computed(() => this._user()?.name.split(' ')[0] ?? '');

  /** Chamado na inicializacao do app: o cookie HttpOnly e validado por GET /auth/me. */
  restoreSession(): Promise<void> {
    return firstValueFrom(
      this.http.get<User>(`${this.url}/me`).pipe(
        tap((user) => this._user.set(user)),
        map(() => undefined),
        catchError(() => of(undefined)),
      ),
    );
  }

  login(body: LoginRequest): Observable<User> {
    return this.http.post<User>(`${this.url}/login`, body).pipe(tap((u) => this._user.set(u)));
  }

  register(body: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.url}/register`, body).pipe(tap((u) => this._user.set(u)));
  }

  changePassword(body: ChangePasswordRequest): Observable<User> {
    return this.http
      .post<User>(`${this.url}/change-password`, body)
      .pipe(tap((u) => this._user.set(u)));
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${this.url}/logout`, {})
      .pipe(tap({ next: () => this.clearSession(), error: () => this.clearSession() }));
  }

  clearSession(): void {
    this._user.set(null);
  }

  /** Rota inicial de cada papel apos o login. */
  homeFor(role: Role): string {
    return role === 'PROVIDER' ? '/painel' : '/agendamento';
  }
}
