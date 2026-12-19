import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { Appointment, DeleteResult, Patient } from '../models/models';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private url = `${API_BASE}/patients`;
  constructor(private http: HttpClient) {}

  getAll(search = ''): Observable<Patient[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<Patient[]>(this.url, { params });
  }
  getById(id: number): Observable<Patient> { return this.http.get<Patient>(`${this.url}/${id}`); }
  getHistory(id: number): Observable<Appointment[]> { return this.http.get<Appointment[]>(`${this.url}/${id}/appointments`); }
  create(p: Patient): Observable<Patient> { return this.http.post<Patient>(this.url, p); }
  update(id: number, p: Patient): Observable<Patient> { return this.http.put<Patient>(`${this.url}/${id}`, p); }
  delete(id: number): Observable<DeleteResult> { return this.http.delete<DeleteResult>(`${this.url}/${id}`); }
}
