import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Reusable confirmation dialog (Bootstrap modal markup, no JS dependency). */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
  @if (open) {
    <div class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">{{ title }}</h5></div>
          <div class="modal-body"><p class="mb-0">{{ message }}</p></div>
          <div class="modal-footer">
            <button class="btn btn-outline-secondary" (click)="cancelled.emit()">No</button>
            <button class="btn btn-danger" (click)="confirmed.emit()">{{ confirmText }}</button>
          </div>
        </div>
      </div>
    </div>
  }`
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Please confirm';
  @Input() message = 'Are you sure?';
  @Input() confirmText = 'Yes';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
