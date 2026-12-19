import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { DeleteResult, Department } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private url = `${API_BASE}/departments`;
  constructor(private http: HttpClient) {}

  getAll(search = ''): Observable<Department[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<Department[]>(this.url, { params });
  }
  getById(id: number): Observable<Department> { return this.http.get<Department>(`${this.url}/${id}`); }
  create(d: Department): Observable<Department> { return this.http.post<Department>(this.url, d); }
  update(id: number, d: Department): Observable<Department> { return this.http.put<Department>(`${this.url}/${id}`, d); }
  delete(id: number): Observable<DeleteResult> { return this.http.delete<DeleteResult>(`${this.url}/${id}`); }
}
