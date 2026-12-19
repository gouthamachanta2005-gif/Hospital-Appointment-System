import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PatientService } from '../services/patient.service';
import { AlertService } from '../services/alert.service';
import { Appointment, Patient } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  template: `
  <a routerLink="/patients" class="btn btn-link px-0">← Back to patients</a>
  @if (patient) {
    <div class="card p-3 mb-3">
      <h4>{{patient.fullName}} <app-status-badge [status]="patient.active"/></h4>
      <div class="row">
        <div class="col-md-4"><strong>Code:</strong> {{patient.patientCode}}</div>
        <div class="col-md-4"><strong>DOB:</strong> {{patient.dateOfBirth}}</div>
        <div class="col-md-4"><strong>Gender:</strong> {{patient.gender}}</div>
        <div class="col-md-4"><strong>Phone:</strong> {{patient.phone}}</div>
        <div class="col-md-4"><strong>Email:</strong> {{patient.email || '—'}}</div>
        <div class="col-md-4"><strong>Address:</strong> {{patient.address || '—'}}</div>
      </div>
    </div>
    <div class="card p-3">
      <h5>Appointment history</h5>
      <table class="table table-sm">
        <thead><tr><th>Number</th><th>Date</th><th>Time</th><th>Doctor</th><th>Status</th></tr></thead>
        <tbody>
        @for (a of history; track a.appointmentId) {
          <tr><td><a [routerLink]="['/appointments', a.appointmentId]">{{a.appointmentNumber}}</a></td>
            <td>{{a.appointmentDate}}</td><td>{{a.slot.startTime.slice(0,5)}}</td><td>{{a.doctor.fullName}}</td>
            <td><app-status-badge [status]="a.status"/></td></tr>
        } @empty { <tr><td colspan="5" class="text-muted">No appointments yet</td></tr> }
        </tbody>
      </table>
    </div>
  }`
})
export class PatientDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(PatientService);
  private alerts = inject(AlertService);
  patient?: Patient;
  history: Appointment[] = [];

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getById(id).subscribe({ next: p => this.patient = p, error: e => this.alerts.error(e) });
    this.api.getHistory(id).subscribe({ next: h => this.history = h, error: e => this.alerts.error(e) });
  }
}
