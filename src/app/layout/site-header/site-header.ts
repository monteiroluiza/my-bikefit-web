import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '@app/core/services/auth.service';
import { Brand } from '@app/shared/components/brand/brand';
import { Button } from '@app/shared/components/button/button';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, Brand, Button],
  templateUrl: './site-header.html',
  styleUrl: './site-header.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  protected readonly onHome = computed(() => this.url().split(/[?#]/)[0] === '/');

  protected readonly sections = [
    { label: 'Serviço', id: 'servico' },
    { label: 'Sobre', id: 'sobre' },
    { label: 'Como funciona', id: 'processo' },
    { label: 'Contato', id: 'contato' },
  ];

  protected logout(): void {
    this.auth.logout().subscribe(() => this.router.navigateByUrl('/'));
  }
}
