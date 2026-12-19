package com.bmsce.hospital.service;

import com.bmsce.hospital.dto.DashboardSummary;
import com.bmsce.hospital.entity.AppointmentStatus;
import com.bmsce.hospital.entity.SlotStatus;
import com.bmsce.hospital.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class DashboardService {
    private final DepartmentRepository deptRepo;
    private final DoctorRepository doctorRepo;
    private final PatientRepository patientRepo;
    private final AppointmentRepository appointmentRepo;
    private final AvailabilitySlotRepository slotRepo;

    public DashboardService(DepartmentRepository deptRepo, DoctorRepository doctorRepo, PatientRepository patientRepo,
                            AppointmentRepository appointmentRepo, AvailabilitySlotRepository slotRepo) {
        this.deptRepo = deptRepo;
        this.doctorRepo = doctorRepo;
        this.patientRepo = patientRepo;
        this.appointmentRepo = appointmentRepo;
        this.slotRepo = slotRepo;
    }

    public DashboardSummary summary() {
        LocalDate today = LocalDate.now();
        long slots = slotRepo.countBySlotDate(today);
        long booked = slotRepo.countBySlotDateAndSlotStatus(today, SlotStatus.BOOKED);
        double util = slots == 0 ? 0 : Math.round(booked * 1000.0 / slots) / 10.0;
        return new DashboardSummary(
                deptRepo.count(), doctorRepo.count(), patientRepo.count(),
                appointmentRepo.countByAppointmentDate(today),
                appointmentRepo.countByAppointmentDateAndStatus(today, AppointmentStatus.CANCELLED),
                slots, booked, util);
    }
}
