package com.bmsce.hospital.controller;

import com.bmsce.hospital.entity.AvailabilitySlot;
import com.bmsce.hospital.entity.SlotStatus;
import com.bmsce.hospital.service.AvailabilitySlotService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/availability-slots")
public class AvailabilitySlotController {
    private final AvailabilitySlotService service;

    public AvailabilitySlotController(AvailabilitySlotService service) { this.service = service; }

    @GetMapping
    public List<AvailabilitySlot> list(@RequestParam(required = false) Long doctorId,
                                       @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                       @RequestParam(required = false) SlotStatus status) {
        return service.findAll(doctorId, date, status);
    }

    @GetMapping("/{id}")
    public AvailabilitySlot get(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<AvailabilitySlot> create(@Valid @RequestBody AvailabilitySlot s) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(s));
    }

    @PutMapping("/{id}")
    public AvailabilitySlot update(@PathVariable Long id, @Valid @RequestBody AvailabilitySlot s) { return service.update(id, s); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
