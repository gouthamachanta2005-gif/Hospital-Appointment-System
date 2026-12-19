# Hospital Appointment and Patient Administration System

BMS College of Engineering – AIML, Section 3D

| Name | USN |
|---|---|
| Premkumar | 1BM26AI443-T |
| Varshini T | 1BM26AI429-T |
| Goutham Achanta | 1BM26AI434-T |
| Durgesh V | 1BM26AI444-T |

Clinic administration app: departments, doctors, patients, doctor availability slots and appointments
(book / reschedule / cancel) with double-booking prevention. Administrative demo only – no clinical records.

**Stack:** Angular 17 (standalone components, Router, Reactive Forms, HttpClient, Bootstrap 5) · Spring Boot 3.2 (Java 17, Spring Data JPA, Bean Validation) · MySQL 8 (InnoDB)

## Folder structure
```
hospital-appointment-system/
├── backend/                Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/bmsce/hospital/
│       ├── entity/         Department, Doctor, Patient, AvailabilitySlot, Appointment (+ enums)
│       ├── repository/     Spring Data JPA repositories
│       ├── service/        Business rules (validation, conflict checks, slot release)
│       ├── controller/     REST controllers (/api/...)
│       ├── dto/            AppointmentRequest, DashboardSummary
│       ├── exception/      JSON error handling (400 / 404 / 409)
│       └── config/         CORS for http://localhost:4200
├── frontend/               Angular app
│   └── src/app/
│       ├── models/         TypeScript interfaces
│       ├── services/       HttpClient services (one per resource) + AlertService
│       └── components/     dashboard, departments, doctors, patients, patient-detail,
│                           slots, appointments, appointment-detail, confirm-dialog,
│                           status-badge, alert
├── database/schema.sql     MySQL DDL (PK, FK, UNIQUE, NOT NULL)
├── database/sample-data.sql
├── docs/er-diagram.png
└── postman/Hospital-API.postman_collection.json
```

## Prerequisites
Java 17, Maven 3.9+, Node.js 18+ (npm), MySQL 8, Angular CLI (`npm i -g @angular/cli@17`, optional).

## 1. Database
```sql
-- MySQL Workbench or mysql CLI
source database/schema.sql;
```
(Or skip it: Spring Boot creates `hospital_db` and the tables automatically on first start.)

## 2. Backend (port 8080)
Edit `backend/src/main/resources/application.properties` if your MySQL user is not `root`, and set your password
through an environment variable (do **not** commit it):
```bash
cd backend
# Windows PowerShell:  $env:DB_PASSWORD="your_password"
export DB_PASSWORD=your_password
mvn spring-boot:run
```
Then load demo data (optional): `source database/sample-data.sql;`

## 3. Frontend (port 4200)
```bash
cd frontend
npm install
npm start          # = ng serve
```
Open http://localhost:4200

## REST API summary
| Resource | Endpoints |
|---|---|
| Departments | `GET /api/departments?search=` · `GET /api/departments/{id}` · `POST` · `PUT /{id}` · `DELETE /{id}` (deactivates if it has doctors) |
| Doctors | `GET /api/doctors?search=&departmentId=` · `GET /{id}` · `POST` · `PUT /{id}` · `DELETE /{id}` (deactivates if it has slots/appointments) |
| Patients | `GET /api/patients?search=` · `GET /{id}` · `GET /{id}/appointments` · `POST` · `PUT /{id}` · `DELETE /{id}` (deactivates if it has history) |
| Availability slots | `GET /api/availability-slots?doctorId=&date=&status=` · `GET /{id}` · `POST` · `PUT /{id}` · `DELETE /{id}` (not allowed when BOOKED) |
| Appointments | `GET /api/appointments?date=&doctorId=` · `GET /{id}` · `POST` (book) · `PUT /{id}` (reason / COMPLETED) · `PUT /{id}/reschedule` `{ "newSlotId": n }` · `DELETE /{id}` (status-based cancel, releases slot) |
| Dashboard | `GET /api/dashboard/summary` |

Status codes: 200 OK, 201 Created, 204 No Content, 400 validation error (with `fieldErrors`), 404 not found, 409 business-rule conflict.

## Business rules
* A slot can have only one active (SCHEDULED/RESCHEDULED) appointment – a second booking returns **409**.
* Booking sets slot → BOOKED; cancelling sets appointment → CANCELLED and slot → AVAILABLE.
* Rescheduling reserves the new slot and releases the old one in a single transaction.
* Slots for the same doctor cannot overlap; end time must be after start time; no past dates.
* Doctors/patients with history are deactivated, never hard-deleted.
* Unique business codes: department_code, doctor_code, patient_code, appointment_number.

## Testing
Import `postman/Hospital-API.postman_collection.json` into Postman and run the requests in order.
