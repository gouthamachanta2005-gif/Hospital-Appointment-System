package com.bmsce.hospital.controller;

import com.bmsce.hospital.entity.Department;
import com.bmsce.hospital.service.DepartmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {
    private final DepartmentService service;

    public DepartmentController(DepartmentService service) { this.service = service; }

    @GetMapping
    public List<Department> list(@RequestParam(required = false) String search) { return service.findAll(search); }

    @GetMapping("/{id}")
    public Department get(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Department> create(@Valid @RequestBody Department d) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(d));
    }

    @PutMapping("/{id}")
    public Department update(@PathVariable Long id, @Valid @RequestBody Department d) { return service.update(id, d); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        boolean deactivated = service.delete(id);
        return Map.of("result", deactivated ? "DEACTIVATED" : "DELETED",
                "message", deactivated ? "Department has doctors, so it was deactivated" : "Department deleted");
    }
}
