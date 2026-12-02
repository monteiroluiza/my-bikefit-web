import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MediaUpload, SiteSettings, SiteSettingsRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class SiteApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getPublic(): Observable<SiteSettings> {
    return this.http.get<SiteSettings>(`${this.base}/public/site-settings`);
  }

  update(body: SiteSettingsRequest): Observable<SiteSettings> {
    return this.http.patch<SiteSettings>(`${this.base}/admin/site-settings`, body);
  }

  uploadMedia(file: File, altText?: string): Observable<MediaUpload> {
    const form = new FormData();
    form.append('file', file);
    if (altText) form.append('altText', altText);
    return this.http.post<MediaUpload>(`${this.base}/admin/media`, form);
  }
}
