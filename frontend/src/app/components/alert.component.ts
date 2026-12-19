import { Component, inject } from '@angular/core';
import { AlertService } from '../services/alert.service';

@Component({
  selector: 'app-alert',
  standalone: true,
  template: `
  @if (alerts.alert(); as a) {
    <div class="alert alert-{{a.type}} alert-dismissible" role="alert">
      {{ a.text }}
      <button type="button" class="btn-close" (click)="alerts.clear()"></button>
    </div>
  }`
})
export class AlertComponent { alerts = inject(AlertService); }
