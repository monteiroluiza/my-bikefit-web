import { AbstractControl, ValidationErrors } from '@angular/forms';

export function showError(control: AbstractControl, submitted = false): boolean {
  return control.invalid && (control.touched || submitted);
}

/** Mensagem em portugues para o primeiro erro do campo (inclui erro vindo da API em errors.server). */
export function errorMessage(control: AbstractControl, requiredMessage = 'Campo obrigatório.'): string {
  const e: ValidationErrors | null = control.errors;
  if (!e) return '';
  if (typeof e['server'] === 'string') return e['server'];
  if (e['required']) return requiredMessage;
  if (e['email']) return 'Informe um e-mail válido.';
  if (e['price']) return 'Informe um valor válido, como 450,00.';
  if (e['minlength']) return `Use ao menos ${e['minlength'].requiredLength} caracteres.`;
  if (e['maxlength']) return `Use no máximo ${e['maxlength'].requiredLength} caracteres.`;
  if (e['min']) return `O valor mínimo é ${e['min'].min}.`;
  if (e['max']) return `O valor máximo é ${e['max'].max}.`;
  if (e['mismatch']) return 'As senhas não conferem.';
  return 'Valor inválido.';
}
