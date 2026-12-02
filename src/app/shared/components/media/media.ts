import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';

/**
 * Imagem ou video de capa. Preenche o contêiner (o pai define o tamanho).
 * Posicao do recorte: variavel CSS --media-position no pai (padrao: center).
 */
@Component({
  selector: 'app-media',
  templateUrl: './media.html',
  styleUrl: './media.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Media {
  readonly src = input<string | null>(null);
  readonly type = input<'image' | 'video'>('image');
  readonly alt = input('');
  readonly grayscale = input(true);

  /** Volta a false sempre que a origem muda. */
  protected readonly failed = linkedSignal<string | null, boolean>({
    source: this.src,
    computation: () => false,
  });
}
