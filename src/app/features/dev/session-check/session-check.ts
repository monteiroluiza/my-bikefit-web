import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiError } from '@app/core/models';
import { AuthService } from '@app/core/services/auth.service';

/** Pagina temporaria para validar login, sessao e guards (6.2). Sera substituida em 7.x. */
@Component({
  selector: 'app-session-check',
  imports: [FormsModule, RouterLink],
  templateUrl: './session-check.html',
  styleUrl: './session-check.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionCheck {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly title = this.route.snapshot.data['title'] as string;
  protected email = '';
  protected password = '';
  protected readonly error = signal('');

  protected login(): void {
    this.error.set('');
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (user) => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(returnUrl ?? this.auth.homeFor(user.role));
      },
      error: (e: ApiError) => this.error.set(`${e.status} ${e.code}: ${e.message}`),
    });
  }

  protected logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
