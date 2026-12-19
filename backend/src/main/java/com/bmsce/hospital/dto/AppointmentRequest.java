package com.bmsce.hospital.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class AppointmentRequest {
    @NotNull(message = "Patient is required")
    private Long patientId;

    @NotNull(message = "Slot is required")
    private Long slotId;

    @Size(max = 255, message = "Reason must be at most 255 characters")
    private String reasonForVisit;

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }
    public Long getSlotId() { return slotId; }
    public void setSlotId(Long slotId) { this.slotId = slotId; }
    public String getReasonForVisit() { return reasonForVisit; }
    public void setReasonForVisit(String reasonForVisit) { this.reasonForVisit = reasonForVisit; }
}
