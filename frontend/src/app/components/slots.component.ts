import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { SlotService } from '../services/slot.service';
import { DoctorService } from '../services/doctor.service';
import { AlertService } from '../services/alert.service';
import { AvailabilitySlot, Doctor, SlotStatus } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { today } from './util';

function endAfterStart(g: AbstractControl): ValidationErrors | null {
  const s = g.get('startTime')?.value, e = g.get('endTime')?.value;
  return s && e && e <= s ? { timeOrder: true } : null;
}

@Component({
  selector: 'app-slots',
  standalone: true,
  imports: [ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
  <h3 class="mb-3">Doctor Availability Slots</h3>
  <div class="row g-4">
    <div class="col-lg-4">
      <div class="card p-3">
        <h5>{{ editingId ? 'Edit slot' : 'Create slot' }}</h5>
        <form [formGroup]="form" (ngSubmit)="save()" novalidate>
          <label class="form-label mt-2">Doctor *</label>
          <select class="form-select" formControlName="doctorId" [class.is-invalid]="invalid('doctorId')">
            <option [ngValue]="0" disabled>Select doctor</option>
            @for (d of activeDoctors; track d.doctorId) { <option [ngValue]="d.doctorId">{{d.fullName}} – {{d.department.departmentName}}</option> }
          </select>
          @if (invalid('doctorId')) { <div class="form-error">Doctor is required</div> }
          <label class="form-label mt-2">Date *</label>
          <input class="form-control" type="date" formControlName="slotDate" [min]="todayStr" [class.is-invalid]="invalid('slotDate')">
          @if (invalid('slotDate')) { <div class="form-error">Date is required</div> }
          <div class="row">
            <div class="col"><label class="form-label mt-2">Start *</label><input class="form-control" type="time" formControlName="startTime"></div>
            <div class="col"><label class="form-label mt-2">End *</label><input class="form-control" type="time" formControlName="endTime"></div>
          </div>
          @if (form.hasError('timeOrder')) { <div class="form-error">End time must be after start time</div> }
          @if (editingId) {
            <label class="form-label mt-2">Status</label>
            <select class="form-select" formControlName="slotStatus">
              <option value="AVAILABLE">AVAILABLE</option><option value="BLOCKED">BLOCKED</option>
            </select>
          }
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
          <div class="col-md-5">
            <select class="form-select" #doc (change)="filterDoctor = +doc.value; load()">
              <option value="0">All doctors</option>
              @for (d of doctors; track d.doctorId) { <option [value]="d.doctorId">{{d.fullName}}</option> }
            </select>
          </div>
          <div class="col-md-4"><input class="form-control" type="date" #dt (change)="filterDate = dt.value; load()"></div>
          <div class="col-md-3"><button class="btn btn-outline-secondary w-100" (click)="filterDoctor = 0; filterDate = ''; doc.value='0'; dt.value=''; load()">Reset</button></div>
        </div>
        <table class="table table-hover">
          <thead><tr><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th></th></tr></thead>
          <tbody>
          @for (s of slots; track s.slotId) {
            <tr>
              <td>{{s.doctor.fullName}}</td><td>{{s.slotDate}}</td>
              <td>{{s.startTime.slice(0,5)}}–{{s.endTime.slice(0,5)}}</td>
              <td><app-status-badge [status]="s.slotStatus"/></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-primary me-1" [disabled]="s.slotStatus === 'BOOKED'" (click)="edit(s)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" [disabled]="s.slotStatus === 'BOOKED'" (click)="toDelete = s">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="5" class="text-muted">No slots found</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  </div>
  <app-confirm-dialog [open]="!!toDelete" title="Delete slot" message="Delete this availability slot?"
    (confirmed)="remove()" (cancelled)="toDelete = undefined"/>`
})
export class SlotsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(SlotService);
  private doctorApi = inject(DoctorService);
  private alerts = inject(AlertService);

  todayStr = today();
  slots: AvailabilitySlot[] = [];
  doctors: Doctor[] = [];
  get activeDoctors() { return this.doctors.filter(d => d.active); }
  filterDoctor = 0;
  filterDate = '';
  editingId?: number;
  toDelete?: AvailabilitySlot;

  form = this.fb.nonNullable.group({
    doctorId: [0, Validators.min(1)],
    slotDate: [today(), Validators.required],
    startTime: ['09:00', Validators.required],
    endTime: ['09:30', Validators.required],
    slotStatus: ['AVAILABLE' as SlotStatus]
  }, { validators: endAfterStart });

  ngOnInit() {
    this.doctorApi.getAll().subscribe({ next: d => this.doctors = d, error: e => this.alerts.error(e) });
    this.load();
  }
  invalid(c: string) { const f = this.form.get(c)!; return f.invalid && (f.touched || f.dirty); }

  load() {
    this.api.getAll({ doctorId: this.filterDoctor || undefined, date: this.filterDate || undefined })
      .subscribe({ next: s => this.slots = s, error: e => this.alerts.error(e) });
  }

  private withSeconds(t: string) { return t.length === 5 ? t + ':00' : t; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const slot: AvailabilitySlot = { doctor: { doctorId: v.doctorId }, slotDate: v.slotDate,
      startTime: this.withSeconds(v.startTime), endTime: this.withSeconds(v.endTime), slotStatus: v.slotStatus };
    const req = this.editingId ? this.api.update(this.editingId, slot) : this.api.create(slot);
    req.subscribe({ next: () => { this.alerts.success('Slot saved'); this.reset(); this.load(); }, error: e => this.alerts.error(e) });
  }

  edit(s: AvailabilitySlot) {
    this.editingId = s.slotId;
    this.form.setValue({ doctorId: s.doctor.doctorId, slotDate: s.slotDate, startTime: s.startTime.slice(0, 5),
      endTime: s.endTime.slice(0, 5), slotStatus: s.slotStatus ?? 'AVAILABLE' });
  }

  remove() {
    const s = this.toDelete!; this.toDelete = undefined;
    this.api.delete(s.slotId!).subscribe({ next: () => { this.alerts.success('Slot deleted'); this.load(); }, error: e => this.alerts.error(e) });
  }

  reset() {
    this.editingId = undefined;
    this.form.reset({ doctorId: 0, slotDate: today(), startTime: '09:00', endTime: '09:30', slotStatus: 'AVAILABLE' });
  }
}
