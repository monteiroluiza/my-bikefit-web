import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, map, of, startWith, switchMap } from 'rxjs';
import { DEFAULT_PHOTO } from '@app/core/config/site-content';
import { ApiError, SiteSettings } from '@app/core/models';
import { SiteApiService } from '@app/core/services/site-api.service';
import { ToastService } from '@app/core/services/toast.service';
import { Button } from '@app/shared/components/button/button';
import { Icon } from '@app/shared/components/icon/icon';
import { Media } from '@app/shared/components/media/media';
import { errorMessage, showError } from '@app/shared/utils/form-errors';

const MB = 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png'];
const VIDEO_TYPES = ['video/mp4', 'video/webm'];

@Component({
  selector: 'app-banner',
  imports: [ReactiveFormsModule, Button, Icon, Media],
  templateUrl: './banner.html',
  styleUrl: './banner.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Banner {
  private readonly site = inject(SiteApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly showError = showError;
  protected readonly errorMessage = errorMessage;

  protected readonly current = signal<SiteSettings | null>(null);
  protected readonly file = signal<File | null>(null);
  protected readonly localUrl = signal<string | null>(null);
  protected readonly removeMedia = signal(false);
  protected readonly fileError = signal('');
  protected readonly saving = signal(false);

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    subtitle: ['', [Validators.required, Validators.maxLength(400)]],
  });
  private readonly values = toSignal(this.form.valueChanges.pipe(startWith(this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });

  protected readonly previewTitle = computed(() => this.values().title ?? '');
  protected readonly previewSubtitle = computed(() => this.values().subtitle ?? '');
  protected readonly preview = computed<{ src: string; type: 'image' | 'video' }>(() => {
    const file = this.file();
    const local = this.localUrl();
    if (file && local) return { src: local, type: file.type.startsWith('video/') ? 'video' : 'image' };
    const current = this.current();
    if (this.removeMedia() || !current?.heroMediaUrl) return { src: DEFAULT_PHOTO, type: 'image' };
    return { src: current.heroMediaUrl, type: current.heroMediaType ?? 'image' };
  });
  protected readonly hasCurrentMedia = computed(
    () => !!this.current()?.heroMediaUrl && !this.removeMedia() && !this.file(),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.revokeLocalUrl());
    this.site.getPublic().subscribe({
      next: (s) => {
        this.current.set(s);
        this.form.reset({ title: s.heroTitle, subtitle: s.heroSubtitle });
      },
      error: (e: ApiError) => this.toast.error(e.message),
    });
  }

  protected onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.fileError.set('');
    if (!file) {
      this.clearFile();
      return;
    }
    const isImage = IMAGE_TYPES.includes(file.type);
    const isVideo = VIDEO_TYPES.includes(file.type);
    let error = '';
    if (!isImage && !isVideo) error = 'Use uma imagem JPEG/PNG ou um vídeo MP4/WebM.';
    else if (isImage && file.size > 5 * MB) error = 'A imagem deve ter até 5 MB.';
    else if (isVideo && file.size > 50 * MB) error = 'O vídeo deve ter até 50 MB.';
    if (error) {
      this.fileError.set(error);
      this.clearFile();
      return;
    }
    this.revokeLocalUrl();
    this.file.set(file);
    this.localUrl.set(URL.createObjectURL(file));
    this.removeMedia.set(false);
  }

  protected removeCurrent(): void {
    this.removeMedia.set(true);
  }

  protected save(): void {
    if (this.saving()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const file = this.file();
    const mediaId$ = file
      ? this.site.uploadMedia(file).pipe(map((m) => m.id))
      : of(this.removeMedia() ? null : (this.current()?.heroMediaId ?? null));

    this.saving.set(true);
    mediaId$
      .pipe(
        switchMap((heroMediaId) =>
          this.site.update({ heroTitle: v.title.trim(), heroSubtitle: v.subtitle.trim(), heroMediaId }),
        ),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (settings) => {
          this.current.set(settings);
          this.clearFile();
          this.removeMedia.set(false);
          this.toast.show('Banner atualizado. A alteração já está na Home.');
        },
        error: (e: ApiError) => this.toast.error(e.message),
      });
  }

  private clearFile(): void {
    this.revokeLocalUrl();
    this.file.set(null);
    const input = this.fileInput()?.nativeElement;
    if (input) input.value = '';
  }

  private revokeLocalUrl(): void {
    const url = this.localUrl();
    if (url) URL.revokeObjectURL(url);
    this.localUrl.set(null);
  }
}
