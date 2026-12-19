-- Sample data (run after the backend has started once, or after schema.sql)
USE hospital_db;

INSERT INTO department (department_name, department_code, location, active) VALUES
 ('General Medicine', 'GEN', 'Block A, Ground Floor', 1),
 ('Cardiology',       'CARD', 'Block B, First Floor', 1),
 ('Orthopaedics',     'ORTHO', 'Block A, Second Floor', 1),
 ('Paediatrics',      'PAED', 'Block C, Ground Floor', 1);

INSERT INTO doctor (doctor_code, full_name, qualification, phone, email, department_id, active) VALUES
 ('DOC001', 'Dr. Anitha Rao',     'MBBS, MD',            '9845012345', 'anitha.rao@clinic.test',   1, 1),
 ('DOC002', 'Dr. Suresh Kumar',   'MBBS, DM Cardiology', '9845023456', 'suresh.kumar@clinic.test', 2, 1),
 ('DOC003', 'Dr. Meera Iyer',     'MBBS, MS Ortho',      '9845034567', 'meera.iyer@clinic.test',   3, 1),
 ('DOC004', 'Dr. Rahul Shetty',   'MBBS, DCH',           '9845045678', 'rahul.shetty@clinic.test', 4, 1);

INSERT INTO patient (patient_code, full_name, date_of_birth, gender, phone, email, address, active) VALUES
 ('PAT001', 'Kiran Gowda',   '1990-05-12', 'MALE',   '9900112233', 'kiran@mail.test',  'Basavanagudi, Bengaluru', 1),
 ('PAT002', 'Lakshmi Nair',  '1985-11-03', 'FEMALE', '9900223344', 'lakshmi@mail.test','Jayanagar, Bengaluru', 1),
 ('PAT003', 'Arjun Reddy',   '2001-02-20', 'MALE',   '9900334455', NULL,               'BTM Layout, Bengaluru', 1);

-- Slots for today and tomorrow (relative dates so the dashboard always has data)
INSERT INTO availability_slot (doctor_id, slot_date, start_time, end_time, slot_status) VALUES
 (1, CURDATE(), '09:00:00', '09:30:00', 'AVAILABLE'),
 (1, CURDATE(), '09:30:00', '10:00:00', 'AVAILABLE'),
 (1, CURDATE(), '10:00:00', '10:30:00', 'AVAILABLE'),
 (2, CURDATE(), '11:00:00', '11:30:00', 'AVAILABLE'),
 (2, CURDATE(), '11:30:00', '12:00:00', 'AVAILABLE'),
 (3, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '10:00:00', '10:30:00', 'AVAILABLE'),
 (4, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '14:00:00', '14:30:00', 'AVAILABLE');

-- Book two appointments through SQL (the UI/API does the same and marks the slot BOOKED)
INSERT INTO appointment (appointment_number, patient_id, doctor_id, slot_id, appointment_date, reason_for_visit, status, created_at) VALUES
 (CONCAT('APT-', DATE_FORMAT(CURDATE(), '%Y%m%d'), '-0001'), 1, 1, 1, CURDATE(), 'Fever and cold', 'SCHEDULED', NOW()),
 (CONCAT('APT-', DATE_FORMAT(CURDATE(), '%Y%m%d'), '-0002'), 2, 2, 4, CURDATE(), 'Routine cardiac check-up', 'SCHEDULED', NOW());
UPDATE availability_slot SET slot_status = 'BOOKED' WHERE slot_id IN (1, 4);
