import { AbstractControl, ValidationErrors } from '@angular/forms';
import { phoneDigits } from './phone.utils';

/** Nome e sobrenome (ao menos duas palavras). */
export function fullNameValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = (control.value ?? '').trim();
  return value === '' || value.split(/\s+/).length >= 2 ? null : { fullName: true };
}

/** Telefone com DDD (10 ou 11 digitos). */
export function phoneValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value ?? '';
  if (value === '') return null;
  const digits = phoneDigits(value).length;
  return digits >= 10 && digits <= 11 ? null : { phone: true };
}
