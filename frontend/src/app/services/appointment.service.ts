import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { Appointment, AppointmentRequest, DashboardSummary } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private url = `${API_BASE}/appointments`;
  constructor(private http: HttpClient) {}

  getAll(date?: string, doctorId?: number): Observable<Appointment[]> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    if (doctorId) params = params.set('doctorId', doctorId);
    return this.http.get<Appointment[]>(this.url, { params });
  }
  getById(id: number): Observable<Appointment> { return this.http.get<Appointment>(`${this.url}/${id}`); }
  book(req: AppointmentRequest): Observable<Appointment> { return this.http.post<Appointment>(this.url, req); }
  update(id: number, changes: Partial<Appointment>): Observable<Appointment> { return this.http.put<Appointment>(`${this.url}/${id}`, changes); }
  reschedule(id: number, newSlotId: number): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.url}/${id}/reschedule`, { newSlotId });
  }
  cancel(id: number): Observable<Appointment> { return this.http.delete<Appointment>(`${this.url}/${id}`); }
  dashboard(): Observable<DashboardSummary> { return this.http.get<DashboardSummary>(`${API_BASE}/dashboard/summary`); }
}
