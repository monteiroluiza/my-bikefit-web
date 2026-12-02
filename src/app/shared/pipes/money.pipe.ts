import { Pipe, PipeTransform } from '@angular/core';

/** Centavos em moeda: 45000 -> "R$ 450,00". */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(cents: number | null | undefined, currency = 'BRL'): string {
    if (cents == null) return '';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(cents / 100);
  }
}
