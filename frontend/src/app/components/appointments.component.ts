import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AppointmentService } from '../services/appointment.service';
import { PatientService } from '../services/patient.service';
import { DoctorService } from '../services/doctor.service';
import { SlotService } from '../services/slot.service';
import { AlertService } from '../services/alert.service';
import { Appointment, AvailabilitySlot, Doctor, Patient } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { today } from './util';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
  <h3 class="mb-3">Appointments</h3>
  <div class="row g-4">
    <div class="col-lg-4">
      <div class="card p-3">
        <h5>Book appointment</h5>
        <form [formGroup]="form" (ngSubmit)="book()" novalidate>
          <label class="form-label mt-2">Patient *</label>
          <select class="form-select" formControlName="patientId" [class.is-invalid]="invalid('patientId')">
            <option [ngValue]="0" disabled>Select patient</option>
            @for (p of patients; track p.patientId) { <option [ngValue]="p.patientId">{{p.patientCode}} – {{p.fullName}}</option> }
          </select>
          @if (invalid('patientId')) { <div class="form-error">Patient is required</div> }
          <label class="form-label mt-2">Doctor *</label>
          <select class="form-select" formControlName="doctorId" (change)="loadFreeSlots()" [class.is-invalid]="invalid('doctorId')">
            <option [ngValue]="0" disabled>Select doctor</option>
            @for (d of doctors; track d.doctorId) { <option [ngValue]="d.doctorId">{{d.fullName}} – {{d.department.departmentName}}</option> }
          </select>
          <label class="form-label mt-2">Available slot *</label>
          <select class="form-select" formControlName="slotId" [class.is-invalid]="invalid('slotId')">
            <option [ngValue]="0" disabled>{{ freeSlots.length ? 'Select slot' : 'Choose a doctor with free slots' }}</option>
            @for (s of freeSlots; track s.slotId) { <option [ngValue]="s.slotId">{{s.slotDate}} {{s.startTime.slice(0,5)}}–{{s.endTime.slice(0,5)}}</option> }
          </select>
          @if (invalid('slotId')) { <div class="form-error">Slot is required</div> }
          <label class="form-label mt-2">Reason for visit</label>
          <input class="form-control" formControlName="reasonForVisit" maxlength="255">
          <button class="btn btn-primary mt-3" type="submit">Book</button>
        </form>
      </div>
    </div>
    <div class="col-lg-8">
      <div class="card p-3">
        <div class="row g-2 mb-3">
          <div class="col-md-5"><input class="form-control" type="date" #dt [value]="filterDate" (change)="filterDate = dt.value; load()"></div>
          <div class="col-md-4"><button class="btn btn-outline-secondary w-100" (click)="filterDate = ''; dt.value=''; load()">Show all dates</button></div>
        </div>
        <table class="table table-hover">
          <thead><tr><th>Number</th><th>Date / time</th><th>Patient</th><th>Doctor</th><th>Status</th><th></th></tr></thead>
          <tbody>
          @for (a of appointments; track a.appointmentId) {
            <tr>
              <td><a [routerLink]="['/appointments', a.appointmentId]">{{a.appointmentNumber}}</a></td>
              <td>{{a.appointmentDate}} {{a.slot.startTime.slice(0,5)}}</td>
              <td>{{a.patient.fullName}}</td><td>{{a.doctor.fullName}}</td>
              <td><app-status-badge [status]="a.status"/></td>
              <td class="text-end text-nowrap">
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/appointments', a.appointmentId]">Reschedule</a>
                <button class="btn btn-sm btn-outline-danger" [disabled]="a.status === 'CANCELLED' || a.status === 'COMPLETED'" (click)="toCancel = a">Cancel</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="6" class="text-muted">No appointments found</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <app-confirm-dialog [open]="!!toCancel" title="Cancel appointment" confirmText="Cancel appointment"
    [message]="'Cancel ' + (toCancel?.appointmentNumber ?? '') + '? The slot will be released.'"
    (confirmed)="cancel()" (cancelled)="toCancel = undefined"/>`
})
export class AppointmentsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(AppointmentService);
  private patientApi = inject(PatientService);
  private doctorApi = inject(DoctorService);
  private slotApi = inject(SlotService);
  private alerts = inject(AlertService);

  appointments: Appointment[] = [];
  patients: Patient[] = [];
  doctors: Doctor[] = [];
  freeSlots: AvailabilitySlot[] = [];
  filterDate = today();
  toCancel?: Appointment;

  form = this.fb.nonNullable.group({
    patientId: [0, Validators.min(1)],
    doctorId: [0, Validators.min(1)],
    slotId: [0, Validators.min(1)],
    reasonForVisit: ['', Validators.maxLength(255)]
  });

  ngOnInit() {
    this.patientApi.getAll().subscribe({ next: p => this.patients = p.filter(x => x.active), error: e => this.alerts.error(e) });
    this.doctorApi.getAll().subscribe({ next: d => this.doctors = d.filter(x => x.active), error: e => this.alerts.error(e) });
    this.load();
  }
  invalid(c: string) { const f = this.form.get(c)!; return f.invalid && (f.touched || f.dirty); }

  load() {
    this.api.getAll(this.filterDate || undefined).subscribe({ next: a => this.appointments = a, error: e => this.alerts.error(e) });
  }

  loadFreeSlots() {
    this.form.patchValue({ slotId: 0 });
    const doctorId = this.form.getRawValue().doctorId;
    this.slotApi.getAll({ doctorId, status: 'AVAILABLE' }).subscribe({
      next: s => this.freeSlots = s.filter(x => x.slotDate >= today()), error: e => this.alerts.error(e)
    });
  }

  book() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.api.book({ patientId: v.patientId, slotId: v.slotId, reasonForVisit: v.reasonForVisit || undefined }).subscribe({
      next: a => {
        this.alerts.success(`Booked ${a.appointmentNumber} for ${a.patient.fullName}`);
        this.form.reset({ patientId: 0, doctorId: 0, slotId: 0, reasonForVisit: '' });
        this.freeSlots = [];
        this.load();
      },
      error: e => this.alerts.error(e)
    });
  }

  cancel() {
    const a = this.toCancel!; this.toCancel = undefined;
    this.api.cancel(a.appointmentId).subscribe({
      next: r => { this.alerts.success(`${r.appointmentNumber} cancelled; slot released`); this.load(); },
      error: e => this.alerts.error(e)
    });
  }
}
