-- Hospital Appointment and Patient Administration System
-- MySQL 8 schema (InnoDB). Spring Boot (ddl-auto=update) creates the same tables;
-- run this script manually if you prefer to create them yourself.

CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

CREATE TABLE IF NOT EXISTS department (
    department_id   BIGINT       NOT NULL AUTO_INCREMENT,
    department_name VARCHAR(100) NOT NULL,
    department_code VARCHAR(20)  NOT NULL,
    location        VARCHAR(100),
    active          BIT(1)       NOT NULL DEFAULT 1,
    PRIMARY KEY (department_id),
    CONSTRAINT uk_department_code UNIQUE (department_code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS doctor (
    doctor_id     BIGINT       NOT NULL AUTO_INCREMENT,
    doctor_code   VARCHAR(20)  NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    qualification VARCHAR(100) NOT NULL,
    phone         VARCHAR(15)  NOT NULL,
    email         VARCHAR(100),
    department_id BIGINT       NOT NULL,
    active        BIT(1)       NOT NULL DEFAULT 1,
    PRIMARY KEY (doctor_id),
    CONSTRAINT uk_doctor_code  UNIQUE (doctor_code),
    CONSTRAINT uk_doctor_email UNIQUE (email),
    CONSTRAINT fk_doctor_department FOREIGN KEY (department_id) REFERENCES department (department_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS patient (
    patient_id    BIGINT       NOT NULL AUTO_INCREMENT,
    patient_code  VARCHAR(20)  NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    date_of_birth DATE         NOT NULL,
    gender        VARCHAR(10)  NOT NULL,
    phone         VARCHAR(15)  NOT NULL,
    email         VARCHAR(100),
    address       VARCHAR(255),
    active        BIT(1)       NOT NULL DEFAULT 1,
    PRIMARY KEY (patient_id),
    CONSTRAINT uk_patient_code UNIQUE (patient_code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS availability_slot (
    slot_id     BIGINT      NOT NULL AUTO_INCREMENT,
    doctor_id   BIGINT      NOT NULL,
    slot_date   DATE        NOT NULL,
    start_time  TIME        NOT NULL,
    end_time    TIME        NOT NULL,
    slot_status VARCHAR(15) NOT NULL DEFAULT 'AVAILABLE',  -- AVAILABLE | BOOKED | BLOCKED
    PRIMARY KEY (slot_id),
    CONSTRAINT uk_doctor_slot UNIQUE (doctor_id, slot_date, start_time),
    CONSTRAINT fk_slot_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS appointment (
    appointment_id     BIGINT       NOT NULL AUTO_INCREMENT,
    appointment_number VARCHAR(30)  NOT NULL,
    patient_id         BIGINT       NOT NULL,
    doctor_id          BIGINT       NOT NULL,
    slot_id            BIGINT       NOT NULL,
    appointment_date   DATE         NOT NULL,
    reason_for_visit   VARCHAR(255),
    status             VARCHAR(15)  NOT NULL DEFAULT 'SCHEDULED', -- SCHEDULED | RESCHEDULED | COMPLETED | CANCELLED
    created_at         DATETIME     NOT NULL,
    PRIMARY KEY (appointment_id),
    CONSTRAINT uk_appointment_number UNIQUE (appointment_number),
    CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES patient (patient_id),
    CONSTRAINT fk_appt_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctor (doctor_id),
    CONSTRAINT fk_appt_slot    FOREIGN KEY (slot_id)    REFERENCES availability_slot (slot_id)
) ENGINE=InnoDB;
