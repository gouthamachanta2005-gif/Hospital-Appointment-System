import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DoctorService } from '../services/doctor.service';
import { DepartmentService } from '../services/department.service';
import { AlertService } from '../services/alert.service';
import { Department, Doctor } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
  <h3 class="mb-3">Doctor Directory</h3>
  <div class="row g-4">
    <div class="col-lg-4">
      <div class="card p-3">
        <h5>{{ editingId ? 'Edit doctor' : 'Add doctor' }}</h5>
        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <label class="form-label mt-2">Doctor code *</label>
          <input class="form-control text-uppercase" formControlName="doctorCode" [class.is-invalid]="invalid('doctorCode')">
          @if (invalid('doctorCode')) { <div class="form-error">Code is required, 3–20 letters/digits</div> }
          <label class="form-label mt-2">Full name *</label>
          <input class="form-control" formControlName="fullName" [class.is-invalid]="invalid('fullName')">
          @if (invalid('fullName')) { <div class="form-error">Full name is required (min 3 chars)</div> }
          <label class="form-label mt-2">Qualification *</label>
          <input class="form-control" formControlName="qualification" [class.is-invalid]="invalid('qualification')">
          @if (invalid('qualification')) { <div class="form-error">Qualification is required</div> }
          <label class="form-label mt-2">Phone *</label>
          <input class="form-control" formControlName="phone" maxlength="10" [class.is-invalid]="invalid('phone')">
          @if (invalid('phone')) { <div class="form-error">Phone must be exactly 10 digits</div> }
          <label class="form-label mt-2">Email</label>
          <input class="form-control" type="email" formControlName="email" [class.is-invalid]="invalid('email')">
          @if (invalid('email')) { <div class="form-error">Enter a valid email</div> }
          <label class="form-label mt-2">Department *</label>
          <select class="form-select" formControlName="departmentId" [class.is-invalid]="invalid('departmentId')">
            <option [ngValue]="0" disabled>Select department</option>
            @for (d of departments; track d.departmentId) { <option [ngValue]="d.departmentId">{{d.departmentName}}</option> }
          </select>
          @if (invalid('departmentId')) { <div class="form-error">Department is required</div> }
          <div class="form-check mt-2"><input class="form-check-input" type="checkbox" formControlName="active" id="docActive">
            <label class="form-check-label" for="docActive">Active</label></div>
          <div class="mt-3 d-flex gap-2">
            <button class="btn btn-primary" type="submit">{{ editingId ? 'Update' : 'Save' }}</button>
            <button class="btn btn-outline-secondary" type="button" (click)="reset()">Clear</button>
          </div>
        </form>
      </div>
    </div>
    <div class="col-lg-8">
      <div class="card p-3">
        <div class="row g-2 mb-3">
          <div class="col-md-6"><input class="form-control" placeholder="Search name or code" #q (keyup.enter)="load(q.value)"></div>
          <div class="col-md-4">
            <select class="form-select" #dep (change)="load('', +dep.value)">
              <option value="0">All departments</option>
              @for (d of departments; track d.departmentId) { <option [value]="d.departmentId">{{d.departmentName}}</option> }
            </select>
          </div>
          <div class="col-md-2"><button class="btn btn-outline-primary w-100" (click)="load(q.value)">Search</button></div>
        </div>
        <table class="table table-hover">
          <thead><tr><th>Code</th><th>Name</th><th>Department</th><th>Phone</th><th>Status</th><th></th></tr></thead>
          <tbody>
          @for (d of doctors; track d.doctorId) {
            <tr>
              <td>{{d.doctorCode}}</td><td>{{d.fullName}}<br><small class="text-muted">{{d.qualification}}</small></td>
              <td>{{d.department.departmentName}}</td><td>{{d.phone}}</td>
              <td><app-status-badge [status]="d.active"/></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(d)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete = d">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="6" class="text-muted">No doctors found</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <app-confirm-dialog [open]="!!toDelete" title="Delete doctor"
    [message]="'Delete ' + (toDelete?.fullName ?? '') + '? Doctors with slots or appointment history are deactivated instead.'"
    (confirmed)="remove()" (cancelled)="toDelete = undefined"/>`
})
export class DoctorsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(DoctorService);
  private deptApi = inject(DepartmentService);
  private alerts = inject(AlertService);

  doctors: Doctor[] = [];
  departments: Department[] = [];
  editingId?: number;
  toDelete?: Doctor;

  form = this.fb.nonNullable.group({
    doctorCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9]{3,20}$/)]],
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    qualification: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email: ['', Validators.email],
    departmentId: [0, Validators.min(1)],
    active: [true]
  });

  ngOnInit() {
    this.deptApi.getAll().subscribe({ next: d => this.departments = d, error: e => this.alerts.error(e) });
    this.load();
  }
  invalid(c: string) { const f = this.form.get(c)!; return f.invalid && (f.touched || f.dirty); }

  load(search = '', departmentId?: number) {
    this.api.getAll(search, departmentId || undefined).subscribe({ next: d => this.doctors = d, error: e => this.alerts.error(e) });
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const doctor: Doctor = {
      doctorCode: v.doctorCode.toUpperCase(), fullName: v.fullName, qualification: v.qualification,
      phone: v.phone, email: v.email || undefined, active: v.active, department: { departmentId: v.departmentId }
    };
    const req = this.editingId ? this.api.update(this.editingId, doctor) : this.api.create(doctor);
    req.subscribe({
      next: s => { this.alerts.success(`Doctor ${s.fullName} saved`); this.reset(); this.load(); },
      error: e => this.alerts.error(e)
    });
  }

  edit(d: Doctor) {
    this.editingId = d.doctorId;
    this.form.setValue({ doctorCode: d.doctorCode, fullName: d.fullName, qualification: d.qualification, phone: d.phone,
      email: d.email ?? '', departmentId: d.department.departmentId, active: !!d.active });
  }

  remove() {
    const d = this.toDelete!; this.toDelete = undefined;
    this.api.delete(d.doctorId!).subscribe({ next: r => { this.alerts.success(r.message); this.load(); }, error: e => this.alerts.error(e) });
  }

  reset() {
    this.editingId = undefined;
    this.form.reset({ doctorCode: '', fullName: '', qualification: '', phone: '', email: '', departmentId: 0, active: true });
  }
}
