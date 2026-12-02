import { Injectable, signal } from '@angular/core';

export interface Toast {
  message: string;
  kind: 'info' | 'error';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toast = signal<Toast | null>(null);
  readonly toast = this._toast.asReadonly();
  private timer: ReturnType<typeof setTimeout> | undefined;

  show(message: string, kind: Toast['kind'] = 'info'): void {
    clearTimeout(this.timer);
    this._toast.set({ message, kind });
    this.timer = setTimeout(() => this.dismiss(), 5000);
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this._toast.set(null);
  }
}
