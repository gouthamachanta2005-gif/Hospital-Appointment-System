package com.bmsce.hospital.controller;

import com.bmsce.hospital.entity.Doctor;
import com.bmsce.hospital.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {
    private final DoctorService service;

    public DoctorController(DoctorService service) { this.service = service; }

    @GetMapping
    public List<Doctor> list(@RequestParam(required = false) String search,
                             @RequestParam(required = false) Long departmentId) {
        return service.findAll(search, departmentId);
    }

    @GetMapping("/{id}")
    public Doctor get(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Doctor> create(@Valid @RequestBody Doctor d) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(d));
    }

    @PutMapping("/{id}")
    public Doctor update(@PathVariable Long id, @Valid @RequestBody Doctor d) { return service.update(id, d); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        boolean deactivated = service.delete(id);
        return Map.of("result", deactivated ? "DEACTIVATED" : "DELETED",
                "message", deactivated ? "Doctor has slots/appointment history, so the record was deactivated" : "Doctor deleted");
    }
}
