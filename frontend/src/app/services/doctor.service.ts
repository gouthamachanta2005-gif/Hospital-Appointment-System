import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { DeleteResult, Doctor } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DoctorService {
  private url = `${API_BASE}/doctors`;
  constructor(private http: HttpClient) {}

  getAll(search = '', departmentId?: number): Observable<Doctor[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (departmentId) params = params.set('departmentId', departmentId);
    return this.http.get<Doctor[]>(this.url, { params });
  }
  getById(id: number): Observable<Doctor> { return this.http.get<Doctor>(`${this.url}/${id}`); }
  create(d: Doctor): Observable<Doctor> { return this.http.post<Doctor>(this.url, d); }
  update(id: number, d: Doctor): Observable<Doctor> { return this.http.put<Doctor>(`${this.url}/${id}`, d); }
  delete(id: number): Observable<DeleteResult> { return this.http.delete<DeleteResult>(`${this.url}/${id}`); }
}
