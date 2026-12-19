package com.bmsce.hospital.repository;

import com.bmsce.hospital.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    boolean existsByDoctorCode(String doctorCode);
    List<Doctor> findByDepartmentDepartmentId(Long departmentId);
    List<Doctor> findByFullNameContainingIgnoreCaseOrDoctorCodeContainingIgnoreCase(String name, String code);
    long countByDepartmentDepartmentIdAndActiveTrue(Long departmentId);
}
