import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { finalize } from 'rxjs';
import { ApiError } from '@app/core/models';
import { AuthService } from '@app/core/services/auth.service';
import { ToastService } from '@app/core/services/toast.service';
import { Button } from '@app/shared/components/button/button';
import { errorMessage, showError } from '@app/shared/utils/form-errors';

const matchValidator = (group: AbstractControl): ValidationErrors | null =>
  group.get('newPassword')?.value === group.get('confirm')?.value ? null : { mismatch: true };

const FIELD_BY_CODE: Record<string, 'currentPassword' | 'newPassword'> = {
  WRONG_CURRENT_PASSWORD: 'currentPassword',
  SAME_PASSWORD: 'newPassword',
};

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, Button],
  templateUrl: './settings.html',
  styleUrl: './settings.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly showError = showError;
  protected readonly errorMessage = errorMessage;

  protected readonly form = this.fb.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
      confirm: ['', Validators.required],
    },
    { validators: matchValidator },
  );

  protected mismatch(): boolean {
    return this.form.hasError('mismatch') && (this.form.controls.confirm.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.saving()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { currentPassword, newPassword } = this.form.getRawValue();
    this.saving.set(true);
    this.auth
      .changePassword({ currentPassword, newPassword })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.toast.show('Senha atualizada. Use a nova senha no próximo acesso.');
          this.form.reset();
          this.submitted.set(false);
        },
        error: (e: ApiError) => {
          const field = FIELD_BY_CODE[e.code];
          if (field) {
            this.form.controls[field].setErrors({ server: e.message });
            this.form.controls[field].markAsTouched();
          } else {
            this.toast.error(e.message);
          }
        },
      });
  }
}
