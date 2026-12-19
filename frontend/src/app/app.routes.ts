import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard.component';
import { DepartmentsComponent } from './components/departments.component';
import { DoctorsComponent } from './components/doctors.component';
import { PatientsComponent } from './components/patients.component';
import { PatientDetailComponent } from './components/patient-detail.component';
import { SlotsComponent } from './components/slots.component';
import { AppointmentsComponent } from './components/appointments.component';
import { AppointmentDetailComponent } from './components/appointment-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'departments', component: DepartmentsComponent },
  { path: 'doctors', component: DoctorsComponent },
  { path: 'patients', component: PatientsComponent },
  { path: 'patients/:id', component: PatientDetailComponent },
  { path: 'slots', component: SlotsComponent },
  { path: 'appointments', component: AppointmentsComponent },
  { path: 'appointments/:id', component: AppointmentDetailComponent },
  { path: '**', redirectTo: 'dashboard' }
];
