import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AlertComponent } from './components/alert.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AlertComponent],
  template: `
  <nav class="navbar navbar-expand-lg navbar-dark bg-primary mb-4">
    <div class="container-fluid">
      <a class="navbar-brand fw-semibold" routerLink="/dashboard">🏥 Clinic Admin</a>
      <ul class="navbar-nav flex-row flex-wrap gap-3">
        <li class="nav-item"><a class="nav-link" routerLink="/dashboard" routerLinkActive="active">Dashboard</a></li>
        <li class="nav-item"><a class="nav-link" routerLink="/departments" routerLinkActive="active">Departments</a></li>
        <li class="nav-item"><a class="nav-link" routerLink="/doctors" routerLinkActive="active">Doctors</a></li>
        <li class="nav-item"><a class="nav-link" routerLink="/patients" routerLinkActive="active">Patients</a></li>
        <li class="nav-item"><a class="nav-link" routerLink="/slots" routerLinkActive="active">Doctor Slots</a></li>
        <li class="nav-item"><a class="nav-link" routerLink="/appointments" routerLinkActive="active">Appointments</a></li>
      </ul>
    </div>
  </nav>
  <div class="container pb-5">
    <app-alert></app-alert>
    <router-outlet></router-outlet>
  </div>`
})
export class AppComponent {}
