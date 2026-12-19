package com.bmsce.hospital.repository;

import com.bmsce.hospital.entity.Appointment;
import com.bmsce.hospital.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    boolean existsBySlotSlotIdAndStatusIn(Long slotId, Collection<AppointmentStatus> statuses);
    List<Appointment> findByAppointmentDateOrderBySlotStartTimeAsc(LocalDate date);
    List<Appointment> findByAppointmentDateAndDoctorDoctorIdOrderBySlotStartTimeAsc(LocalDate date, Long doctorId);
    List<Appointment> findByPatientPatientIdOrderByAppointmentDateDesc(Long patientId);
    boolean existsByPatientPatientId(Long patientId);
    boolean existsByDoctorDoctorId(Long doctorId);
    long countByAppointmentDate(LocalDate date);
    long countByAppointmentDateAndStatus(LocalDate date, AppointmentStatus status);
}
