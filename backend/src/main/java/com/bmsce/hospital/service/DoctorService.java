package com.bmsce.hospital.service;

import com.bmsce.hospital.entity.Department;
import com.bmsce.hospital.entity.Doctor;
import com.bmsce.hospital.exception.BusinessRuleException;
import com.bmsce.hospital.exception.ResourceNotFoundException;
import com.bmsce.hospital.repository.AppointmentRepository;
import com.bmsce.hospital.repository.AvailabilitySlotRepository;
import com.bmsce.hospital.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DoctorService {
    private final DoctorRepository repo;
    private final DepartmentService departmentService;
    private final AppointmentRepository appointmentRepo;
    private final AvailabilitySlotRepository slotRepo;

    public DoctorService(DoctorRepository repo, DepartmentService departmentService,
                         AppointmentRepository appointmentRepo, AvailabilitySlotRepository slotRepo) {
        this.repo = repo;
        this.departmentService = departmentService;
        this.appointmentRepo = appointmentRepo;
        this.slotRepo = slotRepo;
    }

    public List<Doctor> findAll(String search, Long departmentId) {
        if (departmentId != null) return repo.findByDepartmentDepartmentId(departmentId);
        if (search == null || search.isBlank()) return repo.findAll();
        return repo.findByFullNameContainingIgnoreCaseOrDoctorCodeContainingIgnoreCase(search, search);
    }

    public Doctor findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Doctor " + id + " not found"));
    }

    private Department resolveDepartment(Doctor d) {
        Department dept = departmentService.findById(d.getDepartment().getDepartmentId());
        if (!Boolean.TRUE.equals(dept.getActive()))
            throw new BusinessRuleException("Cannot assign doctor to an inactive department");
        return dept;
    }

    @Transactional
    public Doctor create(Doctor d) {
        if (repo.existsByDoctorCode(d.getDoctorCode()))
            throw new BusinessRuleException("Doctor code " + d.getDoctorCode() + " already exists");
        d.setDoctorId(null);
        d.setDepartment(resolveDepartment(d));
        if (d.getActive() == null) d.setActive(true);
        return repo.save(d);
    }

    @Transactional
    public Doctor update(Long id, Doctor d) {
        Doctor existing = findById(id);
        if (!existing.getDoctorCode().equals(d.getDoctorCode()) && repo.existsByDoctorCode(d.getDoctorCode()))
            throw new BusinessRuleException("Doctor code " + d.getDoctorCode() + " already exists");
        existing.setDoctorCode(d.getDoctorCode());
        existing.setFullName(d.getFullName());
        existing.setQualification(d.getQualification());
        existing.setPhone(d.getPhone());
        existing.setEmail(d.getEmail());
        existing.setDepartment(resolveDepartment(d));
        if (d.getActive() != null) existing.setActive(d.getActive());
        return repo.save(existing);
    }

    /** Doctors with appointment history or slots are deactivated instead of deleted. Returns true if deactivated. */
    @Transactional
    public boolean delete(Long id) {
        Doctor d = findById(id);
        if (appointmentRepo.existsByDoctorDoctorId(id) || !slotRepo.findByDoctorDoctorIdOrderBySlotDateAscStartTimeAsc(id).isEmpty()) {
            d.setActive(false);
            repo.save(d);
            return true;
        }
        repo.delete(d);
        return false;
    }
}
