import { Component, Input } from '@angular/core';

/** Reusable coloured badge for active/inactive, slot status and appointment status. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge badge-status" [class]="cls">{{ label }}</span>`
})
export class StatusBadgeComponent {
  @Input() status: string | boolean | undefined;
  get label(): string {
    if (this.status === true) return 'ACTIVE';
    if (this.status === false) return 'INACTIVE';
    return String(this.status ?? '');
  }
  get cls(): string {
    const map: Record<string, string> = {
      ACTIVE: 'bg-success', INACTIVE: 'bg-secondary', AVAILABLE: 'bg-success', BOOKED: 'bg-primary',
      BLOCKED: 'bg-dark', SCHEDULED: 'bg-info text-dark', RESCHEDULED: 'bg-warning text-dark',
      COMPLETED: 'bg-success', CANCELLED: 'bg-danger'
    };
    return 'badge badge-status ' + (map[this.label] ?? 'bg-light text-dark');
  }
}
