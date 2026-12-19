import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppointmentService } from '../services/appointment.service';
import { SlotService } from '../services/slot.service';
import { AlertService } from '../services/alert.service';
import { Appointment, AvailabilitySlot, DashboardSummary } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';
import { today } from './util';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DecimalPipe, StatusBadgeComponent],
  template: `
  <h3 class="mb-3">Clinic Dashboard <small class="text-muted fs-6">{{ date }}</small></h3>
  @if (summary) {
  <div class="row g-3 mb-4">
    <div class="col-6 col-md-3"><div class="card stat-card p-3"><div class="text-muted">Departments</div><div class="value">{{summary.totalDepartments}}</div></div></div>
    <div class="col-6 col-md-3"><div class="card stat-card p-3"><div class="text-muted">Doctors</div><div class="value">{{summary.totalDoctors}}</div></div></div>
    <div class="col-6 col-md-3"><div class="card stat-card p-3"><div class="text-muted">Patients</div><div class="value">{{summary.totalPatients}}</div></div></div>
    <div class="col-6 col-md-3"><div class="card stat-card p-3"><div class="text-muted">Today's appointments</div><div class="value">{{summary.todaysAppointments}}</div>
      <small class="text-danger">{{summary.todaysCancelled}} cancelled</small></div></div>
  </div>
  <div class="card p-3 mb-4">
    <div class="d-flex justify-content-between"><strong>Today's slot utilization</strong>
      <span>{{summary.todaysBookedSlots}} / {{summary.todaysSlots}} slots booked ({{summary.slotUtilizationPercent | number:'1.0-1'}}%)</span></div>
    <div class="progress mt-2"><div class="progress-bar" [style.width.%]="summary.slotUtilizationPercent"></div></div>
  </div>
  }
  <div class="card p-3">
    <div class="d-flex justify-content-between align-items-center mb-2">
      <h5 class="mb-0">Daily doctor-wise schedule</h5>
      <a class="btn btn-primary btn-sm" routerLink="/appointments">+ Book appointment</a>
    </div>
    @for (group of schedule; track group.doctor) {
      <h6 class="mt-3 text-primary">{{ group.doctor }}</h6>
      <table class="table table-sm">
        <thead><tr><th>Time</th><th>Patient</th><th>Reason</th><th>Status</th></tr></thead>
        <tbody>
        @for (a of group.items; track a.appointmentId) {
          <tr><td>{{a.slot.startTime.slice(0,5)}}–{{a.slot.endTime.slice(0,5)}}</td>
              <td><a [routerLink]="['/appointments', a.appointmentId]">{{a.patient.fullName}}</a></td>
              <td>{{a.reasonForVisit}}</td><td><app-status-badge [status]="a.status"/></td></tr>
        }
        </tbody>
      </table>
    } @empty { <p class="text-muted mb-0">No appointments today.</p> }
  </div>`
})
export class DashboardComponent implements OnInit {
  private appts = inject(AppointmentService);
  private alerts = inject(AlertService);
  date = today();
  summary?: DashboardSummary;
  schedule: { doctor: string; items: Appointment[] }[] = [];

  ngOnInit() {
    this.appts.dashboard().subscribe({ next: s => this.summary = s, error: e => this.alerts.error(e) });
    this.appts.getAll(this.date).subscribe({
      next: list => {
        const map = new Map<string, Appointment[]>();
        list.forEach(a => { const k = a.doctor.fullName; map.set(k, [...(map.get(k) ?? []), a]); });
        this.schedule = [...map.entries()].map(([doctor, items]) => ({ doctor, items }));
      },
      error: e => this.alerts.error(e)
    });
  }
}
