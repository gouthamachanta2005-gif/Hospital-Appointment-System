import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PatientService } from '../services/patient.service';
import { AlertService } from '../services/alert.service';
import { Patient } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { today } from './util';

function pastDate(c: AbstractControl): ValidationErrors | null {
  return c.value && c.value >= today() ? { future: true } : null;
}

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
  <h3 class="mb-3">Patient Registration & Search</h3>
  <div class="row g-4">
    <div class="col-lg-4">
      <div class="card p-3">
        <h5>{{ editingId ? 'Edit patient' : 'Register patient' }}</h5>
        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <label class="form-label mt-2">Patient code *</label>
          <input class="form-control text-uppercase" formControlName="patientCode" [class.is-invalid]="invalid('patientCode')">
          @if (invalid('patientCode')) { <div class="form-error">Code is required, 3–20 letters/digits</div> }
          <label class="form-label mt-2">Full name *</label>
          <input class="form-control" formControlName="fullName" [class.is-invalid]="invalid('fullName')">
          @if (invalid('fullName')) { <div class="form-error">Full name is required (min 3 chars)</div> }
          <label class="form-label mt-2">Date of birth *</label>
          <input class="form-control" type="date" formControlName="dateOfBirth" [max]="todayStr" [class.is-invalid]="invalid('dateOfBirth')">
          @if (invalid('dateOfBirth')) { <div class="form-error">A past date of birth is required</div> }
          <label class="form-label mt-2">Gender *</label>
          <select class="form-select" formControlName="gender" [class.is-invalid]="invalid('gender')">
            <option value="" disabled>Select</option><option value="MALE">Male</option>
            <option value="FEMALE">Female</option><option value="OTHER">Other</option>
          </select>
          @if (invalid('gender')) { <div class="form-error">Gender is required</div> }
          <label class="form-label mt-2">Phone *</label>
          <input class="form-control" formControlName="phone" maxlength="10" [class.is-invalid]="invalid('phone')">
          @if (invalid('phone')) { <div class="form-error">Phone must be exactly 10 digits</div> }
          <label class="form-label mt-2">Email</label>
          <input class="form-control" type="email" formControlName="email" [class.is-invalid]="invalid('email')">
          @if (invalid('email')) { <div class="form-error">Enter a valid email</div> }
          <label class="form-label mt-2">Address</label>
          <textarea class="form-control" rows="2" formControlName="address"></textarea>
          <div class="form-check mt-2"><input class="form-check-input" type="checkbox" formControlName="active" id="pActive">
            <label class="form-check-label" for="pActive">Active</label></div>
          <div class="mt-3 d-flex gap-2">
            <button class="btn btn-primary" type="submit">{{ editingId ? 'Update' : 'Register' }}</button>
            <button class="btn btn-outline-secondary" type="button" (click)="reset()">Clear</button>
          </div>
        </form>
      </div>
    </div>
    <div class="col-lg-8">
      <div class="card p-3">
        <div class="input-group mb-3">
          <input class="form-control" placeholder="Search by name, code or phone" #q (keyup.enter)="load(q.value)">
          <button class="btn btn-outline-primary" (click)="load(q.value)">Search</button>
        </div>
        <table class="table table-hover">
          <thead><tr><th>Code</th><th>Name</th><th>DOB</th><th>Phone</th><th>Status</th><th></th></tr></thead>
          <tbody>
          @for (p of patients; track p.patientId) {
            <tr>
              <td>{{p.patientCode}}</td><td><a [routerLink]="['/patients', p.patientId]">{{p.fullName}}</a></td>
              <td>{{p.dateOfBirth}}</td><td>{{p.phone}}</td><td><app-status-badge [status]="p.active"/></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(p)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete = p">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="6" class="text-muted">No patients found</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <app-confirm-dialog [open]="!!toDelete" title="Delete patient"
    [message]="'Delete ' + (toDelete?.fullName ?? '') + '? Patients with appointment history are deactivated instead.'"
    (confirmed)="remove()" (cancelled)="toDelete = undefined"/>`
})
export class PatientsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(PatientService);
  private alerts = inject(AlertService);

  todayStr = today();
  patients: Patient[] = [];
  editingId?: number;
  toDelete?: Patient;

  form = this.fb.nonNullable.group({
    patientCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9]{3,20}$/)]],
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    dateOfBirth: ['', [Validators.required, pastDate]],
    gender: ['' as Patient['gender'], Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email: ['', Validators.email],
    address: ['', Validators.maxLength(255)],
    active: [true]
  });

  ngOnInit() { this.load(); }
  invalid(c: string) { const f = this.form.get(c)!; return f.invalid && (f.touched || f.dirty); }

  load(search = '') { this.api.getAll(search).subscribe({ next: p => this.patients = p, error: e => this.alerts.error(e) }); }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const p: Patient = { ...v, patientCode: v.patientCode.toUpperCase(), email: v.email || undefined };
    const req = this.editingId ? this.api.update(this.editingId, p) : this.api.create(p);
    req.subscribe({
      next: s => { this.alerts.success(`Patient ${s.fullName} saved`); this.reset(); this.load(); },
      error: e => this.alerts.error(e)
    });
  }

  edit(p: Patient) {
    this.editingId = p.patientId;
    this.form.setValue({ patientCode: p.patientCode, fullName: p.fullName, dateOfBirth: p.dateOfBirth, gender: p.gender,
      phone: p.phone, email: p.email ?? '', address: p.address ?? '', active: !!p.active });
  }

  remove() {
    const p = this.toDelete!; this.toDelete = undefined;
    this.api.delete(p.patientId!).subscribe({ next: r => { this.alerts.success(r.message); this.load(); }, error: e => this.alerts.error(e) });
  }

  reset() {
    this.editingId = undefined;
    this.form.reset({ patientCode: '', fullName: '', dateOfBirth: '', gender: '', phone: '', email: '', address: '', active: true });
  }
}
