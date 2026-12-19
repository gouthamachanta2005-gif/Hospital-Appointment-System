package com.bmsce.hospital.controller;

import com.bmsce.hospital.dto.AppointmentRequest;
import com.bmsce.hospital.entity.Appointment;
import com.bmsce.hospital.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
    private final AppointmentService service;

    public AppointmentController(AppointmentService service) { this.service = service; }

    @GetMapping
    public List<Appointment> list(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                  @RequestParam(required = false) Long doctorId) {
        return service.findAll(date, doctorId);
    }

    @GetMapping("/{id}")
    public Appointment get(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Appointment> book(@Valid @RequestBody AppointmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.book(req));
    }

    @PutMapping("/{id}")
    public Appointment update(@PathVariable Long id, @RequestBody Appointment changes) { return service.update(id, changes); }

    @PutMapping("/{id}/reschedule")
    public Appointment reschedule(@PathVariable Long id, @RequestBody Map<String, Long> body) {
        return service.reschedule(id, body.get("newSlotId"));
    }

    /** DELETE performs a status-based cancellation; the record is kept for history. */
    @DeleteMapping("/{id}")
    public Appointment cancel(@PathVariable Long id) { return service.cancel(id); }
}
