import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AppointmentService } from '../services/appointment.service';
import { SlotService } from '../services/slot.service';
import { AlertService } from '../services/alert.service';
import { Appointment, AvailabilitySlot } from '../models/models';
import { StatusBadgeComponent } from './status-badge.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { today } from './util';

@Component({
  selector: 'app-appointment-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
  <a routerLink="/appointments" class="btn btn-link px-0">← Back to appointments</a>
  @if (appt) {
    <div class="card p-3 mb-3">
      <h4>{{appt.appointmentNumber}} <app-status-badge [status]="appt.status"/></h4>
      <div class="row">
        <div class="col-md-4"><strong>Patient:</strong> <a [routerLink]="['/patients', appt.patient.patientId]">{{appt.patient.fullName}}</a></div>
        <div class="col-md-4"><strong>Doctor:</strong> {{appt.doctor.fullName}}</div>
        <div class="col-md-4"><strong>Department:</strong> {{appt.doctor.department.departmentName}}</div>
        <div class="col-md-4"><strong>Date:</strong> {{appt.appointmentDate}}</div>
        <div class="col-md-4"><strong>Time:</strong> {{appt.slot.startTime.slice(0,5)}}–{{appt.slot.endTime.slice(0,5)}}</div>
        <div class="col-md-4"><strong>Slot #:</strong> {{appt.slot.slotId}} (<app-status-badge [status]="appt.slot.slotStatus"/>)</div>
      </div>
    </div>
    @if (isActive) {
      <div class="row g-3">
        <div class="col-md-6"><div class="card p-3">
          <h5>Update reason for visit</h5>
          <input class="form-control" [(ngModel)]="reason" maxlength="255">
          <div class="d-flex gap-2 mt-2">
            <button class="btn btn-primary" (click)="saveReason()">Save</button>
            <button class="btn btn-success" (click)="complete()">Mark completed</button>
          </div>
        </div></div>
        <div class="col-md-6"><div class="card p-3">
          <h5>Reschedule</h5>
          <select class="form-select" [(ngModel)]="newSlotId">
            <option [ngValue]="0" disabled>Select a free slot for {{appt.doctor.fullName}}</option>
            @for (s of freeSlots; track s.slotId) { <option [ngValue]="s.slotId">{{s.slotDate}} {{s.startTime.slice(0,5)}}–{{s.endTime.slice(0,5)}}</option> }
          </select>
          <div class="d-flex gap-2 mt-2">
            <button class="btn btn-warning" [disabled]="!newSlotId" (click)="reschedule()">Reschedule</button>
            <button class="btn btn-outline-danger" (click)="confirmCancel = true">Cancel appointment</button>
          </div>
        </div></div>
      </div>
    }
  }
  <app-confirm-dialog [open]="confirmCancel" title="Cancel appointment" confirmText="Cancel appointment"
    message="Cancel this appointment? The slot will be released." (confirmed)="cancel()" (cancelled)="confirmCancel = false"/>`
})
export class AppointmentDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(AppointmentService);
  private slotApi = inject(SlotService);
  private alerts = inject(AlertService);

  appt?: Appointment;
  freeSlots: AvailabilitySlot[] = [];
  newSlotId = 0;
  reason = '';
  confirmCancel = false;
  get isActive() { return this.appt?.status === 'SCHEDULED' || this.appt?.status === 'RESCHEDULED'; }

  ngOnInit() { this.load(); }

  load() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getById(id).subscribe({
      next: a => {
        this.appt = a; this.reason = a.reasonForVisit ?? ''; this.newSlotId = 0;
        this.slotApi.getAll({ doctorId: a.doctor.doctorId!, status: 'AVAILABLE' })
          .subscribe({ next: s => this.freeSlots = s.filter(x => x.slotDate >= today()), error: e => this.alerts.error(e) });
      },
      error: e => this.alerts.error(e)
    });
  }

  saveReason() {
    this.api.update(this.appt!.appointmentId, { reasonForVisit: this.reason })
      .subscribe({ next: () => { this.alerts.success('Appointment updated'); this.load(); }, error: e => this.alerts.error(e) });
  }
  complete() {
    this.api.update(this.appt!.appointmentId, { status: 'COMPLETED' })
      .subscribe({ next: () => { this.alerts.success('Marked completed'); this.load(); }, error: e => this.alerts.error(e) });
  }
  reschedule() {
    this.api.reschedule(this.appt!.appointmentId, this.newSlotId).subscribe({
      next: a => { this.alerts.success(`Rescheduled to ${a.appointmentDate} ${a.slot.startTime.slice(0,5)}; old slot released`); this.load(); },
      error: e => this.alerts.error(e)
    });
  }
  cancel() {
    this.confirmCancel = false;
    this.api.cancel(this.appt!.appointmentId)
      .subscribe({ next: () => { this.alerts.success('Appointment cancelled; slot released'); this.load(); }, error: e => this.alerts.error(e) });
  }
}
