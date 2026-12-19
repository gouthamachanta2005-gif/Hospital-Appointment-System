import { Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

export interface Alert { type: 'success' | 'danger' | 'info'; text: string; }

@Injectable({ providedIn: 'root' })
export class AlertService {
  readonly alert = signal<Alert | null>(null);
  private timer: any;

  show(type: Alert['type'], text: string) {
    this.alert.set({ type, text });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.alert.set(null), 5000);
  }
  success(text: string) { this.show('success', text); }

  /** Converts the backend's JSON error body into a readable message. */
  error(err: HttpErrorResponse) {
    if (err.status === 0) { this.show('danger', 'Cannot reach the server. Is the Spring Boot backend running on port 8080?'); return; }
    const body = err.error || {};
    let text = body.message || err.message;
    if (body.fieldErrors) {
      text += ': ' + Object.entries(body.fieldErrors).map(([f, m]) => `${f} – ${m}`).join('; ');
    }
    this.show('danger', `${err.status} ${text}`);
  }
  clear() { this.alert.set(null); }
}
