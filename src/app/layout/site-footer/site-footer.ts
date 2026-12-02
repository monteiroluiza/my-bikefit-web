import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE_CONTENT } from '@app/core/config/site-content';
import { Brand } from '@app/shared/components/brand/brand';
import { Icon } from '@app/shared/components/icon/icon';

@Component({
  selector: 'app-site-footer',
  imports: [Brand, Icon],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  protected readonly contact = SITE_CONTENT.contact;
  protected readonly year = new Date().getFullYear();
}
