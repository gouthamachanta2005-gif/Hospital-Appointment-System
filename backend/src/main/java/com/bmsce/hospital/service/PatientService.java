package com.bmsce.hospital.service;

import com.bmsce.hospital.entity.Appointment;
import com.bmsce.hospital.entity.Patient;
import com.bmsce.hospital.exception.BusinessRuleException;
import com.bmsce.hospital.exception.ResourceNotFoundException;
import com.bmsce.hospital.repository.AppointmentRepository;
import com.bmsce.hospital.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PatientService {
    private final PatientRepository repo;
    private final AppointmentRepository appointmentRepo;

    public PatientService(PatientRepository repo, AppointmentRepository appointmentRepo) {
        this.repo = repo;
        this.appointmentRepo = appointmentRepo;
    }

    public List<Patient> findAll(String search) {
        if (search == null || search.isBlank()) return repo.findAll();
        return repo.findByFullNameContainingIgnoreCaseOrPatientCodeContainingIgnoreCaseOrPhoneContaining(search, search, search);
    }

    public Patient findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Patient " + id + " not found"));
    }

    public List<Appointment> history(Long id) {
        findById(id);
        return appointmentRepo.findByPatientPatientIdOrderByAppointmentDateDesc(id);
    }

    @Transactional
    public Patient create(Patient p) {
        if (repo.existsByPatientCode(p.getPatientCode()))
            throw new BusinessRuleException("Patient code " + p.getPatientCode() + " already exists");
        p.setPatientId(null);
        if (p.getActive() == null) p.setActive(true);
        return repo.save(p);
    }

    @Transactional
    public Patient update(Long id, Patient p) {
        Patient existing = findById(id);
        if (!existing.getPatientCode().equals(p.getPatientCode()) && repo.existsByPatientCode(p.getPatientCode()))
            throw new BusinessRuleException("Patient code " + p.getPatientCode() + " already exists");
        existing.setPatientCode(p.getPatientCode());
        existing.setFullName(p.getFullName());
        existing.setDateOfBirth(p.getDateOfBirth());
        existing.setGender(p.getGender());
        existing.setPhone(p.getPhone());
        existing.setEmail(p.getEmail());
        existing.setAddress(p.getAddress());
        if (p.getActive() != null) existing.setActive(p.getActive());
        return repo.save(existing);
    }

    /** Patients with appointment history are deactivated instead of deleted. Returns true if deactivated. */
    @Transactional
    public boolean delete(Long id) {
        Patient p = findById(id);
        if (appointmentRepo.existsByPatientPatientId(id)) {
            p.setActive(false);
            repo.save(p);
            return true;
        }
        repo.delete(p);
        return false;
    }
}
