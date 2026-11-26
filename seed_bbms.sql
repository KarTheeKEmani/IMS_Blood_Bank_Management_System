-- Clean existing data
TRUNCATE TABLE public.allocations CASCADE;
TRUNCATE TABLE public.donor_contact_requests CASCADE;
TRUNCATE TABLE public.blood_request_items CASCADE;
TRUNCATE TABLE public.blood_requests CASCADE;
TRUNCATE TABLE public.blood_units CASCADE;
TRUNCATE TABLE public.donations CASCADE;
TRUNCATE TABLE public.donor_screenings CASCADE;
TRUNCATE TABLE public.donors CASCADE;
TRUNCATE TABLE public.hospitals CASCADE;
TRUNCATE TABLE public.users CASCADE;
TRUNCATE TABLE public.blood_groups CASCADE;
TRUNCATE TABLE public.audit_logs CASCADE;

-- 1. Blood Groups
INSERT INTO public.blood_groups (blood_group_id, group_name) OVERRIDING SYSTEM VALUE VALUES
(1, 'A+'),
(2, 'A-'),
(3, 'B+'),
(4, 'B-'),
(5, 'AB+'),
(6, 'AB-'),
(7, 'O+'),
(8, 'O-');

-- 2. Users
INSERT INTO public.users (user_id, name, email, password_hash, role, phone) OVERRIDING SYSTEM VALUE VALUES
(1, 'System Administrator', 'admin@vitalflow.med', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'ADMIN', '+16175550100'),
(2, 'Dr. Sarah Chen', 'supervisor@vitalflow.med', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'ADMIN', '+16175550101'),
(3, 'Clara Oswald', 'clara.oswald@cambridge.edu', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'DONOR', '+16175550142'),
(4, 'James H. Wilson', 'jwilson@med.harvard.edu', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'DONOR', '+16175550189'),
(5, 'Mei-Ling Zhou', 'mlzhou@mit.edu', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'DONOR', '+16175550274'),
(6, 'Alexander Wright', 'awright@biogen.com', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'DONOR', '+16175550391'),
(7, 'Fatima Al-Mansoor', 'f.almansoor@broadinstitute.org', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'DONOR', '+16175550453'),
(8, 'David K. O’Connor', 'doconnor@partners.org', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'DONOR', '+16175550520'),
(9, 'Elena Rostova', 'triage@massgeneral.org', '$2a$10$wK10RzRk7XzLg8t9Ue2eKuq6O1eJ9M3V3Q.B7oH/uYjO9I.2VvH/W', 'HOSPITAL', '+16175550999');

-- 3. Hospitals
INSERT INTO public.hospitals (hospital_id, name, contact_person, phone, email, address, latitude, longitude) OVERRIDING SYSTEM VALUE VALUES
(1, 'Massachusetts General Hospital', 'Dr. Katherine Bell', '+16177262000', 'bloodbank@mgh.harvard.edu', '55 Fruit St, Boston, MA 02114', 42.3631, -71.0686),
(2, 'Boston Children’s Hospital', 'Dr. Arthur Pendelton', '+16173556000', 'transfusion@childrens.harvard.edu', '300 Longwood Ave, Boston, MA 02115', 42.3378, -71.1062),
(3, 'Brigham and Women’s Hospital', 'Dr. Tariq Nasser', '+16177325500', 'bloodops@bwh.harvard.edu', '75 Francis St, Boston, MA 02115', 42.3355, -71.1070),
(4, 'Beth Israel Deaconess Medical Center', 'Dr. Rachel Stern', '+16176677000', 'trauma@bidmc.harvard.edu', '330 Brookline Ave, Boston, MA 02215', 42.3396, -71.1069),
(5, 'Tufts Medical Center', 'Dr. Christopher Lee', '+16176365000', 'surgeryblood@tuftsmedical.org', '800 Washington St, Boston, MA 02111', 42.3496, -71.0634);

-- 4. Donors
INSERT INTO public.donors (donor_id, user_id, blood_group_id, date_of_birth, address, last_donation_date, eligibility_status) OVERRIDING SYSTEM VALUE VALUES
(1, 3, 8, '1995-04-12', 'Cambridge, MA', '2026-09-28', 'ELIGIBLE'),
(2, 4, 7, '1988-11-23', 'Boston, MA', '2026-09-15', 'ELIGIBLE'),
(3, 5, 1, '1992-07-08', 'Somerville, MA', '2026-10-02', 'ELIGIBLE'),
(4, 6, 2, '1990-01-19', 'Boston, MA', '2026-10-04', 'ELIGIBLE'),
(5, 7, 4, '1994-06-30', 'Brookline, MA', '2026-09-22', 'ELIGIBLE'),
(6, 8, 5, '1985-03-14', 'Newton, MA', '2026-10-01', 'ELIGIBLE');

-- 5. Donor Screenings
INSERT INTO public.donor_screenings (screening_id, donor_id, hemoglobin_level, blood_pressure, eligibility_status, remarks) OVERRIDING SYSTEM VALUE VALUES
(1, 1, 14.2, '120/80', 'ELIGIBLE', 'Screening cleared. Excellent health.'),
(2, 2, 15.6, '118/78', 'ELIGIBLE', 'Cleared for whole blood donation.'),
(3, 3, 13.8, '122/82', 'ELIGIBLE', 'Cleared for red cells collection.'),
(4, 4, 14.9, '116/76', 'ELIGIBLE', 'Cleared for platelets collection.'),
(5, 5, 14.1, '124/80', 'ELIGIBLE', 'Cleared for whole blood collection.'),
(6, 6, 16.0, '120/78', 'ELIGIBLE', 'Cleared for whole blood collection.');

-- 6. Donations
INSERT INTO public.donations (donation_id, donor_id, screening_id, quantity_ml, status) OVERRIDING SYSTEM VALUE VALUES
(1, 1, 1, 450, 'APPROVED'),
(2, 2, 2, 450, 'APPROVED'),
(3, 3, 3, 450, 'APPROVED'),
(4, 4, 4, 450, 'APPROVED'),
(5, 5, 5, 450, 'APPROVED'),
(6, 6, 6, 450, 'APPROVED');

-- 7. Blood Units (Valid unexpired dates)
INSERT INTO public.blood_units (unit_id, donation_id, blood_group_id, component, collection_date, expiry_date, status, storage_location) OVERRIDING SYSTEM VALUE VALUES
(1, 1, 8, 'RED_CELLS', '2026-10-01', '2026-12-15', 'AVAILABLE', 'Vault Alpha • Shelf 1A'),
(2, 1, 8, 'RED_CELLS', '2026-10-05', '2026-12-20', 'AVAILABLE', 'Vault Alpha • Shelf 1B'),
(3, 1, 8, 'PLATELETS', '2026-11-15', '2026-12-10', 'AVAILABLE', 'Agitator Unit 01 • Bay 3'),
(4, 2, 7, 'PLASMA', '2026-09-15', '2027-09-15', 'AVAILABLE', 'Deep Freeze -30C • Rack 2'),
(5, 2, 7, 'RED_CELLS', '2026-10-10', '2026-12-25', 'AVAILABLE', 'Vault Alpha • Shelf 2B'),
(6, 3, 1, 'RED_CELLS', '2026-10-12', '2026-12-28', 'AVAILABLE', 'Vault Alpha • Shelf 3A'),
(7, 4, 2, 'PLATELETS', '2026-11-18', '2026-12-08', 'AVAILABLE', 'Agitator Unit 01 • Bay 1'),
(8, 5, 3, 'PLASMA', '2026-09-18', '2027-09-18', 'AVAILABLE', 'Deep Freeze -30C • Rack 1'),
(9, 5, 4, 'RED_CELLS', '2026-10-08', '2026-12-22', 'AVAILABLE', 'Vault Alpha • Shelf 2A'),
(10, 6, 5, 'RED_CELLS', '2026-10-14', '2026-12-30', 'AVAILABLE', 'Vault Alpha • Shelf 4B'),
(11, 6, 6, 'PLASMA', '2026-09-25', '2027-09-25', 'AVAILABLE', 'Deep Freeze -30C • Rack 4'),
(12, 1, 8, 'RED_CELLS', '2026-11-01', '2026-12-18', 'AVAILABLE', 'Vault Alpha • Shelf 1A');

-- 8. Blood Requests
INSERT INTO public.blood_requests (request_id, hospital_id, priority, availability_status, request_status, remarks) OVERRIDING SYSTEM VALUE VALUES
(1, 1, 'EMERGENCY', 'AVAILABLE', 'PENDING', 'Trauma ICU Bay 4 - Immediate requirement for major trauma patient'),
(2, 2, 'URGENT', 'AVAILABLE', 'PENDING', 'Pediatric Oncology - Scheduled transfusion'),
(3, 3, 'URGENT', 'AVAILABLE', 'PENDING', 'Cardiothoracic Surgery - OR Suite 7'),
(4, 4, 'EMERGENCY', 'AVAILABLE', 'PENDING', 'Emergency Department - Multiple trauma resuscitation'),
(5, 5, 'NORMAL', 'AVAILABLE', 'PENDING', 'Scheduled Orthopedic Surgery Depot');

-- 9. Blood Request Items
INSERT INTO public.blood_request_items (request_item_id, request_id, blood_group_id, component, quantity_required) OVERRIDING SYSTEM VALUE VALUES
(1, 1, 8, 'RED_CELLS', 2),
(2, 2, 2, 'PLATELETS', 1),
(3, 3, 7, 'PLASMA', 2),
(4, 4, 3, 'PLASMA', 1),
(5, 5, 1, 'RED_CELLS', 1);

-- 10. Audit Logs
INSERT INTO public.audit_logs (audit_id, user_id, action, entity_type, entity_id, details) OVERRIDING SYSTEM VALUE VALUES
(1, 1, 'DATABASE_INITIALIZATION', 'SYSTEM', 1, 'Initial clinical blood bank dataset successfully loaded into PostgreSQL.'),
(2, 2, 'BLOOD_REQUEST_INGESTED', 'BLOOD_REQUEST', 1, 'Emergency blood request logged from Massachusetts General Hospital.');
