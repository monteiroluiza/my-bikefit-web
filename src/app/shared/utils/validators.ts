import { AbstractControl, ValidationErrors } from '@angular/forms';
import { parsePriceToCents } from './money.utils';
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

/** Valor em reais (ex.: "450,00") maior que zero. */
export function priceValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value ?? '';
  return value === '' || parsePriceToCents(value) !== null ? null : { price: true };
}
