package com.bmsce.hospital.controller;

import com.bmsce.hospital.entity.Appointment;
import com.bmsce.hospital.entity.Patient;
import com.bmsce.hospital.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
public class PatientController {
    private final PatientService service;

    public PatientController(PatientService service) { this.service = service; }

    @GetMapping
    public List<Patient> list(@RequestParam(required = false) String search) { return service.findAll(search); }

    @GetMapping("/{id}")
    public Patient get(@PathVariable Long id) { return service.findById(id); }

    @GetMapping("/{id}/appointments")
    public List<Appointment> history(@PathVariable Long id) { return service.history(id); }

    @PostMapping
    public ResponseEntity<Patient> create(@Valid @RequestBody Patient p) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(p));
    }

    @PutMapping("/{id}")
    public Patient update(@PathVariable Long id, @Valid @RequestBody Patient p) { return service.update(id, p); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        boolean deactivated = service.delete(id);
        return Map.of("result", deactivated ? "DEACTIVATED" : "DELETED",
                "message", deactivated ? "Patient has appointment history, so the record was deactivated" : "Patient deleted");
    }
}
