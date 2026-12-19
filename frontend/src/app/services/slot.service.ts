import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { AvailabilitySlot, SlotStatus } from '../models/models';

@Injectable({ providedIn: 'root' })
export class SlotService {
  private url = `${API_BASE}/availability-slots`;
  constructor(private http: HttpClient) {}

  getAll(filter: { doctorId?: number; date?: string; status?: SlotStatus } = {}): Observable<AvailabilitySlot[]> {
    let params = new HttpParams();
    if (filter.doctorId) params = params.set('doctorId', filter.doctorId);
    if (filter.date) params = params.set('date', filter.date);
    if (filter.status) params = params.set('status', filter.status);
    return this.http.get<AvailabilitySlot[]>(this.url, { params });
  }
  getById(id: number): Observable<AvailabilitySlot> { return this.http.get<AvailabilitySlot>(`${this.url}/${id}`); }
  create(s: AvailabilitySlot): Observable<AvailabilitySlot> { return this.http.post<AvailabilitySlot>(this.url, s); }
  update(id: number, s: AvailabilitySlot): Observable<AvailabilitySlot> { return this.http.put<AvailabilitySlot>(`${this.url}/${id}`, s); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
