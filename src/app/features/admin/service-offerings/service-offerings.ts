import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ApiError, ServiceOffering } from '@app/core/models';
import { CatalogApiService } from '@app/core/services/catalog-api.service';
import { ToastService } from '@app/core/services/toast.service';
import { Button } from '@app/shared/components/button/button';
import { EmptyState } from '@app/shared/components/empty-state/empty-state';
import { DurationPipe } from '@app/shared/pipes/duration.pipe';
import { MoneyPipe } from '@app/shared/pipes/money.pipe';
import { errorMessage, showError } from '@app/shared/utils/form-errors';
import { centsToInput, maskPrice, parsePriceToCents } from '@app/shared/utils/money.utils';
import { priceValidator } from '@app/shared/utils/validators';

const EMPTY = { name: '', description: '', durationMinutes: 120, price: '' };
const SERVER_FIELD: Record<string, 'name' | 'description' | 'durationMinutes' | 'price'> = {
  name: 'name',
  description: 'description',
  durationMinutes: 'durationMinutes',
  priceCents: 'price',
};

@Component({
  selector: 'app-service-offerings',
  imports: [ReactiveFormsModule, Button, EmptyState, DurationPipe, MoneyPipe],
  templateUrl: './service-offerings.html',
  styleUrl: './service-offerings.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServiceOfferings {
  private readonly api = inject(CatalogApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly items = signal<ServiceOffering[]>([]);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);

  protected readonly showError = showError;
  protected readonly errorMessage = errorMessage;

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', Validators.maxLength(2000)],
    durationMinutes: [120, [Validators.required, Validators.min(1), Validators.max(1440)]],
    price: ['', [Validators.required, priceValidator]],
  });

  constructor() {
    this.load();
  }

  protected edit(s: ServiceOffering): void {
    this.editingId.set(s.id);
    this.submitted.set(false);
    this.form.reset({
      name: s.name,
      description: s.description ?? '',
      durationMinutes: s.durationMinutes,
      price: centsToInput(s.priceCents),
    });
  }

  protected onPriceInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.form.controls.price.setValue(maskPrice(input.value));
  }

  protected resetForm(): void {
    this.editingId.set(null);
    this.submitted.set(false);
    this.form.reset(EMPTY);
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.saving()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const body = {
      name: v.name.trim(),
      description: v.description.trim() || null,
      durationMinutes: Number(v.durationMinutes),
      priceCents: parsePriceToCents(v.price) ?? 0,
    };
    const id = this.editingId();
    const request$ = id ? this.api.update(id, body) : this.api.create(body);

    this.saving.set(true);
    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.toast.show(id ? 'Serviço atualizado.' : 'Serviço cadastrado.');
        this.resetForm();
        this.load();
      },
      error: (e: ApiError) => this.showServerError(e),
    });
  }

  protected toggleActive(s: ServiceOffering): void {
    this.api.setActive(s.id, !s.active).subscribe({
      next: () => {
        this.toast.show(s.active ? 'Serviço desativado. Ele não aparece mais para novos horários.' : 'Serviço ativado.');
        this.load();
      },
      error: (e: ApiError) => this.toast.error(e.message),
    });
  }

  private load(): void {
    this.api.listAll().subscribe({
      next: (list) => this.items.set(list),
      error: (e: ApiError) => this.toast.error(e.message),
    });
  }

  private showServerError(e: ApiError): void {
    const controls = this.form.controls as Record<string, AbstractControl>;
    let mapped = false;
    for (const [field, message] of Object.entries(e.fieldErrors)) {
      const control = controls[SERVER_FIELD[field] ?? ''];
      if (!control) continue;
      control.setErrors({ server: message });
      control.markAsTouched();
      mapped = true;
    }
    if (!mapped) this.toast.error(e.message);
  }
}
