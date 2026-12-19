package com.bmsce.hospital.service;

import com.bmsce.hospital.dto.AppointmentRequest;
import com.bmsce.hospital.entity.*;
import com.bmsce.hospital.exception.BusinessRuleException;
import com.bmsce.hospital.exception.ResourceNotFoundException;
import com.bmsce.hospital.repository.AppointmentRepository;
import com.bmsce.hospital.repository.AvailabilitySlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.EnumSet;
import java.util.List;

@Service
public class AppointmentService {
    private static final EnumSet<AppointmentStatus> ACTIVE =
            EnumSet.of(AppointmentStatus.SCHEDULED, AppointmentStatus.RESCHEDULED);

    private final AppointmentRepository repo;
    private final AvailabilitySlotRepository slotRepo;
    private final PatientService patientService;
    private final AvailabilitySlotService slotService;

    public AppointmentService(AppointmentRepository repo, AvailabilitySlotRepository slotRepo,
                              PatientService patientService, AvailabilitySlotService slotService) {
        this.repo = repo;
        this.slotRepo = slotRepo;
        this.patientService = patientService;
        this.slotService = slotService;
    }

    public List<Appointment> findAll(LocalDate date, Long doctorId) {
        if (date != null && doctorId != null) return repo.findByAppointmentDateAndDoctorDoctorIdOrderBySlotStartTimeAsc(date, doctorId);
        if (date != null) return repo.findByAppointmentDateOrderBySlotStartTimeAsc(date);
        return repo.findAll();
    }

    public Appointment findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Appointment " + id + " not found"));
    }

    /** Checks the slot is free: AVAILABLE status and no active appointment on it. */
    private AvailabilitySlot reserveSlot(Long slotId) {
        AvailabilitySlot slot = slotService.findById(slotId);
        if (slot.getSlotStatus() != SlotStatus.AVAILABLE || repo.existsBySlotSlotIdAndStatusIn(slotId, ACTIVE))
            throw new BusinessRuleException("Slot " + slotId + " is not available (already booked or blocked)");
        if (!Boolean.TRUE.equals(slot.getDoctor().getActive()))
            throw new BusinessRuleException("Doctor is inactive");
        if (slot.getSlotDate().isBefore(LocalDate.now()))
            throw new BusinessRuleException("Cannot book a slot in the past");
        slot.setSlotStatus(SlotStatus.BOOKED);
        return slotRepo.save(slot);
    }

    private void releaseSlot(AvailabilitySlot slot) {
        slot.setSlotStatus(SlotStatus.AVAILABLE);
        slotRepo.save(slot);
    }

    @Transactional
    public Appointment book(AppointmentRequest req) {
        Patient patient = patientService.findById(req.getPatientId());
        if (!Boolean.TRUE.equals(patient.getActive()))
            throw new BusinessRuleException("Patient is inactive");
        AvailabilitySlot slot = reserveSlot(req.getSlotId());

        Appointment a = new Appointment();
        a.setPatient(patient);
        a.setDoctor(slot.getDoctor());
        a.setSlot(slot);
        a.setAppointmentDate(slot.getSlotDate());
        a.setReasonForVisit(req.getReasonForVisit());
        a.setStatus(AppointmentStatus.SCHEDULED);
        a.setAppointmentNumber("TMP");
        a = repo.save(a);
        a.setAppointmentNumber("APT-" + slot.getSlotDate().format(DateTimeFormatter.BASIC_ISO_DATE) + "-" + String.format("%04d", a.getAppointmentId()));
        return repo.save(a);
    }

    /** Update reason or mark COMPLETED. Slot changes go through reschedule. */
    @Transactional
    public Appointment update(Long id, Appointment changes) {
        Appointment a = findById(id);
        if (a.getStatus() == AppointmentStatus.CANCELLED)
            throw new BusinessRuleException("A cancelled appointment cannot be edited");
        if (changes.getReasonForVisit() != null) a.setReasonForVisit(changes.getReasonForVisit());
        if (changes.getStatus() == AppointmentStatus.COMPLETED) a.setStatus(AppointmentStatus.COMPLETED);
        return repo.save(a);
    }

    /** Releases the old slot and reserves the new one in one transaction. */
    @Transactional
    public Appointment reschedule(Long id, Long newSlotId) {
        Appointment a = findById(id);
        if (!ACTIVE.contains(a.getStatus()))
            throw new BusinessRuleException("Only scheduled appointments can be rescheduled");
        if (a.getSlot().getSlotId().equals(newSlotId))
            throw new BusinessRuleException("New slot is the same as the current slot");
        AvailabilitySlot newSlot = reserveSlot(newSlotId);
        releaseSlot(a.getSlot());
        a.setSlot(newSlot);
        a.setDoctor(newSlot.getDoctor());
        a.setAppointmentDate(newSlot.getSlotDate());
        a.setStatus(AppointmentStatus.RESCHEDULED);
        return repo.save(a);
    }

    /** Status-based cancellation: appointment is kept for history, slot is released. */
    @Transactional
    public Appointment cancel(Long id) {
        Appointment a = findById(id);
        if (!ACTIVE.contains(a.getStatus()))
            throw new BusinessRuleException("Appointment is already " + a.getStatus());
        a.setStatus(AppointmentStatus.CANCELLED);
        releaseSlot(a.getSlot());
        return repo.save(a);
    }
}
