import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { DEFAULT_PHOTO } from '@app/core/config/site-content';
import { ApiError, User } from '@app/core/models';
import { AuthService } from '@app/core/services/auth.service';
import { Button } from '@app/shared/components/button/button';
import { Icon } from '@app/shared/components/icon/icon';
import { Media } from '@app/shared/components/media/media';
import { formatPhone } from '@app/shared/utils/phone.utils';
import { fullNameValidator, phoneValidator } from '@app/shared/utils/validators';

type FieldName = 'name' | 'email' | 'phone' | 'password';

const FIELD_BY_CODE: Record<string, FieldName> = {
  EMAIL_ALREADY_REGISTERED: 'email',
  INVALID_PHONE: 'phone',
};

const REQUIRED_MESSAGES: Record<string, string> = {
  name: 'Informe seu nome completo.',
  email: 'Informe seu e-mail.',
  phone: 'Informe seu telefone.',
  password: 'Informe sua senha.',
};

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, Button, Icon, Media],
  templateUrl: './login.html',
  styleUrl: './login.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly photo = DEFAULT_PHOTO;

  /** Abre direto no cadastro com /login?modo=cadastro. */
  protected readonly signup = signal(this.route.snapshot.queryParamMap.get('modo') === 'cadastro');
  protected readonly showPassword = signal(false);
  protected readonly busy = signal(false);
  protected readonly submitted = signal(false);
  protected readonly error = signal('');

  protected readonly submitLabel = computed(() =>
    this.busy() ? 'Aguarde…' : this.signup() ? 'Criar minha conta' : 'Entrar na minha conta',
  );

  /** Um unico formulario: no modo "Entrar", nome e telefone ficam desabilitados. */
  protected readonly form = this.fb.group({
    name: ['', [Validators.required, fullNameValidator]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, phoneValidator]],
    password: ['', Validators.required],
  });

  constructor() {
    this.applyMode();
  }

  protected setMode(signup: boolean): void {
    this.signup.set(signup);
    this.error.set('');
    this.submitted.set(false);
    this.showPassword.set(false);
    this.applyMode();
  }

  protected invalid(field: FieldName): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || this.submitted());
  }

  protected message(field: FieldName): string {
    const errors = this.form.controls[field].errors;
    if (!errors) return '';
    if (typeof errors['server'] === 'string') return errors['server'];
    if (errors['required']) return REQUIRED_MESSAGES[field] ?? 'Campo obrigatório.';
    if (errors['email']) return 'Informe um e-mail válido.';
    if (errors['fullName']) return 'Informe nome e sobrenome.';
    if (errors['phone']) return 'Informe um telefone válido, com DDD.';
    if (errors['minlength'] || errors['maxlength']) return 'A senha deve ter de 8 a 72 caracteres.';
    return 'Valor inválido.';
  }

  protected onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.form.controls.phone.setValue(formatPhone(input.value));
  }

  protected submit(): void {
    this.submitted.set(true);
    this.error.set('');
    if (this.busy()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const email = v.email.trim();
    const request$ = this.signup()
      ? this.auth.register({ name: v.name.trim(), email, phone: v.phone, password: v.password })
      : this.auth.login({ email, password: v.password });

    this.busy.set(true);
    request$.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: (user) => this.afterAuth(user),
      error: (e: ApiError) => this.showError(e),
    });
  }

  private applyMode(): void {
    const c = this.form.controls;
    if (this.signup()) {
      c.name.enable();
      c.phone.enable();
      c.password.setValidators([Validators.required, Validators.minLength(8), Validators.maxLength(72)]);
    } else {
      c.name.disable();
      c.phone.disable();
      c.password.setValidators(Validators.required);
    }
    c.password.updateValueAndValidity();
  }

  private afterAuth(user: User): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const safe = returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//');
    this.router.navigateByUrl(safe ? returnUrl : this.auth.homeFor(user.role));
  }

  private showError(e: ApiError): void {
    const entries = Object.entries(e.fieldErrors);
    for (const [field, message] of entries) {
      const control = (this.form.controls as Record<string, AbstractControl>)[field];
      if (!control) continue;
      control.setErrors({ server: message });
      control.markAsTouched();
    }
    const field = FIELD_BY_CODE[e.code];
    if (entries.length === 0 && field) {
      const control = this.form.controls[field];
      control.setErrors({ server: e.message });
      control.markAsTouched();
    } else if (entries.length === 0) {
      this.error.set(e.message);
    }
  }
}
