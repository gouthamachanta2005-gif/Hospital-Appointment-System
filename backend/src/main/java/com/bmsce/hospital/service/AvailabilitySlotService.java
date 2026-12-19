package com.bmsce.hospital.service;

import com.bmsce.hospital.entity.AvailabilitySlot;
import com.bmsce.hospital.entity.Doctor;
import com.bmsce.hospital.entity.SlotStatus;
import com.bmsce.hospital.exception.BusinessRuleException;
import com.bmsce.hospital.exception.ResourceNotFoundException;
import com.bmsce.hospital.repository.AvailabilitySlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AvailabilitySlotService {
    private final AvailabilitySlotRepository repo;
    private final DoctorService doctorService;

    public AvailabilitySlotService(AvailabilitySlotRepository repo, DoctorService doctorService) {
        this.repo = repo;
        this.doctorService = doctorService;
    }

    public List<AvailabilitySlot> findAll(Long doctorId, LocalDate date, SlotStatus status) {
        if (doctorId != null && status != null)
            return repo.findByDoctorDoctorIdAndSlotStatusOrderBySlotDateAscStartTimeAsc(doctorId, status);
        if (doctorId != null) return repo.findByDoctorDoctorIdOrderBySlotDateAscStartTimeAsc(doctorId);
        if (date != null) return repo.findBySlotDateOrderByStartTimeAsc(date);
        return repo.findAll();
    }

    public AvailabilitySlot findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Slot " + id + " not found"));
    }

    private void validate(AvailabilitySlot s, Long selfId) {
        if (!s.getEndTime().isAfter(s.getStartTime()))
            throw new BusinessRuleException("End time must be after start time");
        if (s.getSlotDate().isBefore(LocalDate.now()))
            throw new BusinessRuleException("Slot date cannot be in the past");
        boolean overlap = repo.findByDoctorDoctorIdOrderBySlotDateAscStartTimeAsc(s.getDoctor().getDoctorId()).stream()
                .filter(o -> selfId == null || !o.getSlotId().equals(selfId))
                .filter(o -> o.getSlotDate().equals(s.getSlotDate()))
                .anyMatch(o -> o.getStartTime().isBefore(s.getEndTime()) && o.getEndTime().isAfter(s.getStartTime()));
        if (overlap) throw new BusinessRuleException("Slot overlaps an existing slot for this doctor");
    }

    @Transactional
    public AvailabilitySlot create(AvailabilitySlot s) {
        Doctor doctor = doctorService.findById(s.getDoctor().getDoctorId());
        if (!Boolean.TRUE.equals(doctor.getActive()))
            throw new BusinessRuleException("Cannot create slots for an inactive doctor");
        s.setSlotId(null);
        s.setDoctor(doctor);
        s.setSlotStatus(s.getSlotStatus() == SlotStatus.BLOCKED ? SlotStatus.BLOCKED : SlotStatus.AVAILABLE);
        validate(s, null);
        return repo.save(s);
    }

    @Transactional
    public AvailabilitySlot update(Long id, AvailabilitySlot s) {
        AvailabilitySlot existing = findById(id);
        if (existing.getSlotStatus() == SlotStatus.BOOKED)
            throw new BusinessRuleException("A booked slot cannot be edited; reschedule or cancel the appointment first");
        existing.setDoctor(doctorService.findById(s.getDoctor().getDoctorId()));
        existing.setSlotDate(s.getSlotDate());
        existing.setStartTime(s.getStartTime());
        existing.setEndTime(s.getEndTime());
        if (s.getSlotStatus() != null && s.getSlotStatus() != SlotStatus.BOOKED) existing.setSlotStatus(s.getSlotStatus());
        validate(existing, id);
        return repo.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        AvailabilitySlot s = findById(id);
        if (s.getSlotStatus() == SlotStatus.BOOKED)
            throw new BusinessRuleException("A booked slot cannot be deleted");
        repo.delete(s);
    }
}
