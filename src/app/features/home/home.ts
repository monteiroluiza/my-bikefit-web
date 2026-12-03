import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { DEFAULT_PHOTO, PHOTOS } from '@app/core/config/site-content';
import { ServiceOffering } from '@app/core/models';
import { AuthService } from '@app/core/services/auth.service';
import { CatalogApiService } from '@app/core/services/catalog-api.service';
import { SiteApiService } from '@app/core/services/site-api.service';
import { SiteFooter } from '@app/layout/site-footer/site-footer';
import { Button } from '@app/shared/components/button/button';
import { Icon } from '@app/shared/components/icon/icon';
import { Media } from '@app/shared/components/media/media';
import { DurationPipe } from '@app/shared/pipes/duration.pipe';
import { DEFAULT_HERO, HOME_CONTENT } from './home.content';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Button, Icon, Media, SiteFooter, DurationPipe],
  templateUrl: './home.html',
  styleUrl: './home.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly auth = inject(AuthService);

  protected readonly content = HOME_CONTENT;
  protected readonly servicePhoto = PHOTOS.service;
  protected readonly aboutPhoto = PHOTOS.about;

  /** undefined = carregando; null = falhou (usa os textos padrao). */
  private readonly settings = toSignal(
    inject(SiteApiService)
      .getPublic()
      .pipe(catchError(() => of(null))),
    { initialValue: undefined },
  );
  private readonly services = toSignal(
    inject(CatalogApiService)
      .listActive()
      .pipe(catchError(() => of([] as ServiceOffering[]))),
    { initialValue: [] as ServiceOffering[] },
  );

  protected readonly loaded = computed(() => this.settings() !== undefined);

  protected readonly hero = computed(() => {
    const s = this.settings();
    return {
      title: s?.heroTitle ?? DEFAULT_HERO.title,
      subtitle: s?.heroSubtitle ?? DEFAULT_HERO.subtitle,
      src: s?.heroMediaUrl ?? DEFAULT_PHOTO,
      type: s?.heroMediaType ?? ('image' as const),
    };
  });

  /** As duas ultimas palavras do titulo ganham o tom suave, como no layout. */
  protected readonly titleParts = computed(() => {
    const title = this.hero().title.trim();
    const words = title.split(/\s+/);
    if (words.length < 4) return { main: title, accent: '' };
    return { main: words.slice(0, -2).join(' '), accent: words.slice(-2).join(' ') };
  });

  /** Duracao do servico ativo (definida pelo prestador); sem servico, o texto some. */
  protected readonly duration = computed(() => this.services()[0]?.durationMinutes ?? null);

  protected readonly bookingLink = computed(() => {
    const user = this.auth.user();
    return user ? this.auth.homeFor(user.role) : '/login';
  });
}
