package com.bmsce.hospital.dto;

public record DashboardSummary(
        long totalDepartments,
        long totalDoctors,
        long totalPatients,
        long todaysAppointments,
        long todaysCancelled,
        long todaysSlots,
        long todaysBookedSlots,
        double slotUtilizationPercent) {}
