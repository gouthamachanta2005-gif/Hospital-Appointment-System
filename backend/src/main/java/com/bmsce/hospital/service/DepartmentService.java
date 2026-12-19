package com.bmsce.hospital.service;

import com.bmsce.hospital.entity.Department;
import com.bmsce.hospital.exception.BusinessRuleException;
import com.bmsce.hospital.exception.ResourceNotFoundException;
import com.bmsce.hospital.repository.DepartmentRepository;
import com.bmsce.hospital.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {
    private final DepartmentRepository repo;
    private final DoctorRepository doctorRepo;

    public DepartmentService(DepartmentRepository repo, DoctorRepository doctorRepo) {
        this.repo = repo;
        this.doctorRepo = doctorRepo;
    }

    public List<Department> findAll(String search) {
        if (search == null || search.isBlank()) return repo.findAll();
        return repo.findByDepartmentNameContainingIgnoreCaseOrDepartmentCodeContainingIgnoreCase(search, search);
    }

    public Department findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Department " + id + " not found"));
    }

    @Transactional
    public Department create(Department d) {
        if (repo.existsByDepartmentCode(d.getDepartmentCode()))
            throw new BusinessRuleException("Department code " + d.getDepartmentCode() + " already exists");
        d.setDepartmentId(null);
        if (d.getActive() == null) d.setActive(true);
        return repo.save(d);
    }

    @Transactional
    public Department update(Long id, Department d) {
        Department existing = findById(id);
        if (!existing.getDepartmentCode().equals(d.getDepartmentCode()) && repo.existsByDepartmentCode(d.getDepartmentCode()))
            throw new BusinessRuleException("Department code " + d.getDepartmentCode() + " already exists");
        existing.setDepartmentName(d.getDepartmentName());
        existing.setDepartmentCode(d.getDepartmentCode());
        existing.setLocation(d.getLocation());
        if (d.getActive() != null) existing.setActive(d.getActive());
        return repo.save(existing);
    }

    /** Hard delete only when no doctors belong to it; otherwise deactivate. Returns true if deactivated. */
    @Transactional
    public boolean delete(Long id) {
        Department d = findById(id);
        if (!doctorRepo.findByDepartmentDepartmentId(id).isEmpty()) {
            d.setActive(false);
            repo.save(d);
            return true;
        }
        repo.delete(d);
        return false;
    }
}
