import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateSlotRequest, Slot } from '../models';

@Injectable({ providedIn: 'root' })
export class AvailabilityApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /** Horarios livres para o cliente (publicados e ainda sem reserva). */
  listFree(from: Date, to: Date): Observable<Slot[]> {
    return this.http.get<Slot[]>(`${this.base}/availability`, { params: this.range(from, to) });
  }

  /** Agenda do prestador (inclui reservados). */
  listForProvider(from: Date, to: Date): Observable<Slot[]> {
    return this.http.get<Slot[]>(`${this.base}/admin/availability`, {
      params: this.range(from, to),
    });
  }

  create(body: CreateSlotRequest): Observable<Slot> {
    return this.http.post<Slot>(`${this.base}/admin/availability`, body);
  }

  unpublish(id: string): Observable<Slot> {
    return this.http.post<Slot>(`${this.base}/admin/availability/${id}/unpublish`, {});
  }

  private range(from: Date, to: Date): HttpParams {
    return new HttpParams().set('from', from.toISOString()).set('to', to.toISOString());
  }
}
