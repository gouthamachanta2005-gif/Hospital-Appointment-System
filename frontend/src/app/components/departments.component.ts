import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DepartmentService } from '../services/department.service';
import { DoctorService } from '../services/doctor.service';
import { AlertService } from '../services/alert.service';
import { Department, Doctor } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
  <h3 class="mb-3">Departments</h3>
  <div class="row g-4">
    <div class="col-lg-4">
      <div class="card p-3">
        <h5>{{ editingId ? 'Edit department' : 'Add department' }}</h5>
        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <label class="form-label mt-2">Department name *</label>
          <input class="form-control" formControlName="departmentName" [class.is-invalid]="invalid('departmentName')">
          @if (invalid('departmentName')) { <div class="form-error">Name is required (max 100 chars)</div> }
          <label class="form-label mt-2">Department code *</label>
          <input class="form-control text-uppercase" formControlName="departmentCode" [class.is-invalid]="invalid('departmentCode')">
          @if (invalid('departmentCode')) { <div class="form-error">Code is required, 2–20 letters/digits</div> }
          <label class="form-label mt-2">Location</label>
          <input class="form-control" formControlName="location">
          <div class="form-check mt-2"><input class="form-check-input" type="checkbox" formControlName="active" id="dActive">
            <label class="form-check-label" for="dActive">Active</label></div>
          <div class="mt-3 d-flex gap-2">
            <button class="btn btn-primary" type="submit">{{ editingId ? 'Update' : 'Save' }}</button>
            <button class="btn btn-outline-secondary" type="button" (click)="reset()">Clear</button>
          </div>
        </form>
      </div>
    </div>
    <div class="col-lg-8">
      <div class="card p-3">
        <div class="input-group mb-3">
          <input class="form-control" placeholder="Search by name or code" #q (keyup.enter)="load(q.value)">
          <button class="btn btn-outline-primary" (click)="load(q.value)">Search</button>
        </div>
        <table class="table table-hover">
          <thead><tr><th>Code</th><th>Name</th><th>Location</th><th>Status</th><th></th></tr></thead>
          <tbody>
          @for (d of departments; track d.departmentId) {
            <tr [class.table-active]="selected?.departmentId === d.departmentId">
              <td>{{d.departmentCode}}</td><td>{{d.departmentName}}</td><td>{{d.location}}</td>
              <td><app-status-badge [status]="d.active"/></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-info me-1" (click)="details(d)">Details</button>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(d)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete = d">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="5" class="text-muted">No departments found</td></tr> }
          </tbody>
        </table>
      </div>
      @if (selected) {
        <div class="card p-3 mt-3">
          <h5>{{selected.departmentName}} – doctors</h5>
          <ul class="mb-0">
            @for (doc of selectedDoctors; track doc.doctorId) { <li>{{doc.fullName}} ({{doc.qualification}})</li> }
            @empty { <li class="text-muted">No doctors in this department</li> }
          </ul>
        </div>
      }
    </div>
  </div>
  <app-confirm-dialog [open]="!!toDelete" title="Delete department"
    [message]="'Delete ' + (toDelete?.departmentName ?? '') + '? If it has doctors it will be deactivated instead.'"
    (confirmed)="remove()" (cancelled)="toDelete = undefined"/>`
})
export class DepartmentsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(DepartmentService);
  private doctorApi = inject(DoctorService);
  private alerts = inject(AlertService);

  departments: Department[] = [];
  editingId?: number;
  toDelete?: Department;
  selected?: Department;
  selectedDoctors: Doctor[] = [];

  form = this.fb.nonNullable.group({
    departmentName: ['', [Validators.required, Validators.maxLength(100)]],
    departmentCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9]{2,20}$/)]],
    location: ['', Validators.maxLength(100)],
    active: [true]
  });

  ngOnInit() { this.load(); }
  invalid(c: string) { const f = this.form.get(c)!; return f.invalid && (f.touched || f.dirty); }

  load(search = '') {
    this.api.getAll(search).subscribe({ next: d => this.departments = d, error: e => this.alerts.error(e) });
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const value: Department = { ...this.form.getRawValue() };
    value.departmentCode = value.departmentCode.toUpperCase();
    const req = this.editingId ? this.api.update(this.editingId, value) : this.api.create(value);
    req.subscribe({
      next: saved => { this.alerts.success(`Department ${saved.departmentName} saved`); this.reset(); this.load(); },
      error: e => this.alerts.error(e)
    });
  }

  edit(d: Department) {
    this.editingId = d.departmentId;
    this.form.setValue({ departmentName: d.departmentName, departmentCode: d.departmentCode, location: d.location ?? '', active: !!d.active });
  }

  details(d: Department) {
    this.selected = d;
    this.doctorApi.getAll('', d.departmentId).subscribe({ next: list => this.selectedDoctors = list, error: e => this.alerts.error(e) });
  }

  remove() {
    const d = this.toDelete!; this.toDelete = undefined;
    this.api.delete(d.departmentId!).subscribe({
      next: r => { this.alerts.success(r.message); this.load(); },
      error: e => this.alerts.error(e)
    });
  }

  reset() { this.editingId = undefined; this.form.reset({ departmentName: '', departmentCode: '', location: '', active: true }); }
}
