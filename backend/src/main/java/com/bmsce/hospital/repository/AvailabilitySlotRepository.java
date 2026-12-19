package com.bmsce.hospital.repository;

import com.bmsce.hospital.entity.AvailabilitySlot;
import com.bmsce.hospital.entity.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, Long> {
    List<AvailabilitySlot> findByDoctorDoctorIdOrderBySlotDateAscStartTimeAsc(Long doctorId);
    List<AvailabilitySlot> findBySlotDateOrderByStartTimeAsc(LocalDate date);
    List<AvailabilitySlot> findByDoctorDoctorIdAndSlotStatusOrderBySlotDateAscStartTimeAsc(Long doctorId, SlotStatus status);
    boolean existsByDoctorDoctorIdAndSlotDateAndStartTimeLessThanAndEndTimeGreaterThan(
            Long doctorId, LocalDate date, LocalTime newEnd, LocalTime newStart);
    long countBySlotDate(LocalDate date);
    long countBySlotDateAndSlotStatus(LocalDate date, SlotStatus status);
}
