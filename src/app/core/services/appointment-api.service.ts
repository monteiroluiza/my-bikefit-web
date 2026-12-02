import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminAppointment, Appointment, AppointmentStatus, RequestAppointment } from '../models';

@Injectable({ providedIn: 'root' })
export class AppointmentApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /**
   * O idempotencyKey deve ser gerado uma vez por tentativa de envio (ex.: ao abrir o resumo)
   * e reutilizado em reenvios, para nao duplicar a solicitacao.
   */
  request(body: RequestAppointment, idempotencyKey: string): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.base}/appointments`, body, {
      headers: new HttpHeaders({ 'Idempotency-Key': idempotencyKey }),
    });
  }

  listMine(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.base}/me/appointments`);
  }

  listForProvider(status?: AppointmentStatus): Observable<AdminAppointment[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<AdminAppointment[]>(`${this.base}/admin/appointments`, { params });
  }

  approve(id: string): Observable<AdminAppointment> {
    return this.http.post<AdminAppointment>(`${this.base}/admin/appointments/${id}/approve`, {});
  }

  reject(id: string, reason?: string): Observable<AdminAppointment> {
    return this.http.post<AdminAppointment>(`${this.base}/admin/appointments/${id}/reject`, {
      reason: reason ?? null,
    });
  }

  cancel(id: string, reason?: string): Observable<AdminAppointment> {
    return this.http.post<AdminAppointment>(`${this.base}/admin/appointments/${id}/cancel`, {
      reason: reason ?? null,
    });
  }
}
