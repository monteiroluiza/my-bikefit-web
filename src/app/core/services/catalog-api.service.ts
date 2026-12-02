import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ServiceOffering, ServiceRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  listActive(): Observable<ServiceOffering[]> {
    return this.http.get<ServiceOffering[]>(`${this.base}/public/services`);
  }

  listAll(): Observable<ServiceOffering[]> {
    return this.http.get<ServiceOffering[]>(`${this.base}/admin/services`);
  }

  create(body: ServiceRequest): Observable<ServiceOffering> {
    return this.http.post<ServiceOffering>(`${this.base}/admin/services`, body);
  }

  update(id: string, body: ServiceRequest): Observable<ServiceOffering> {
    return this.http.patch<ServiceOffering>(`${this.base}/admin/services/${id}`, body);
  }

  setActive(id: string, active: boolean): Observable<ServiceOffering> {
    const action = active ? 'activate' : 'deactivate';
    return this.http.post<ServiceOffering>(`${this.base}/admin/services/${id}/${action}`, {});
  }
}
