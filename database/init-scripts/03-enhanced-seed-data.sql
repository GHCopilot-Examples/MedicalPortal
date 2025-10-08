-- Enhanced Seed Data for Analytics and ML Predictions
-- Run this after the initial seed data to add more comprehensive demo data

USE monas_health_demo;

-- Add more users (Members and Providers)
INSERT INTO users (email, password_hash, first_name, last_name, member_id, phone, date_of_birth, address, role) VALUES
('alice.brown@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'Alice', 'Brown', 'MHC001234570', '(555) 847-2345', '1982-03-20', '111 Maple St, Springfield, IL 62701', 'member'),
('bob.wilson@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'Bob', 'Wilson', 'MHC001234571', '(555) 847-3456', '1975-11-08', '222 Cedar Ave, Springfield, IL 62702', 'member'),
('carol.davis@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'Carol', 'Davis', 'MHC001234572', '(217) 555-4567', '1988-07-14', '333 Elm Blvd, Champaign, IL 61820', 'member'),
('david.miller@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'David', 'Miller', 'MHC001234573', '(309) 555-5678', '1992-09-25', '444 Birch Rd, Peoria, IL 61601', 'member'),
('emma.garcia@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'Emma', 'Garcia', 'MHC001234574', '(815) 555-6789', '1980-02-18', '555 Spruce Ln, Rockford, IL 61101', 'member'),
('frank.taylor@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'Frank', 'Taylor', 'MHC001234575', '(630) 555-7890', '1986-06-30', '666 Willow Way, Aurora, IL 60502', 'member'),
('grace.white@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'Grace', 'White', 'MHC001234576', '(630) 555-8901', '1995-12-12', '777 Ash Dr, Naperville, IL 60540', 'member'),
-- Add provider user
('dr.sarah.johnson@healthcare.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 'Sarah', 'Johnson', 'PRV001', '(555) 847-0101', '1975-08-15', '123 Healthcare Blvd, Springfield, IL 62701', 'provider');

-- Add more healthcare providers
INSERT INTO healthcare_providers (npi, name, specialty, practice_name, address, city, state, zip_code, phone, email, rating) VALUES
('1234567898', 'Dr. Jennifer Lee', 'Oncology', 'Cancer Care Center', '369 Hope Street', 'Springfield', 'IL', '62703', '(555) 847-0109', 'jlee@cancercare.com', 4.9),
('1234567899', 'Dr. Christopher Brown', 'Neurology', 'Brain & Spine Institute', '741 Neuro Ave', 'Champaign', 'IL', '61821', '(217) 555-0110', 'cbrown@neuro.com', 4.7),
('1234567900', 'Dr. Patricia Moore', 'Endocrinology', 'Diabetes Care Center', '852 Hormone Way', 'Peoria', 'IL', '61602', '(309) 555-0111', 'pmoore@diabetes.com', 4.6),
('1234567901', 'Dr. Thomas Clark', 'Urology', 'Urology Associates', '963 Kidney Lane', 'Rockford', 'IL', '61102', '(815) 555-0112', 'tclark@urology.com', 4.5),
('1234567902', 'Dr. Maria Gonzalez', 'Rheumatology', 'Joint Health Center', '159 Arthritis Ave', 'Aurora', 'IL', '60503', '(630) 555-0113', 'mgonzalez@joints.com', 4.8);

-- Add more member enrollments
INSERT INTO member_enrollments (user_id, plan_id, enrollment_date, effective_date, status) VALUES
(5, 1, '2024-01-05', '2024-02-01', 'active'),
(6, 2, '2024-01-10', '2024-02-01', 'active'),
(7, 3, '2024-01-20', '2024-02-01', 'active'),
(8, 2, '2024-02-01', '2024-03-01', 'active'),
(9, 1, '2024-02-15', '2024-03-01', 'active'),
(10, 3, '2024-03-01', '2024-04-01', 'active'),
(11, 2, '2024-03-10', '2024-04-01', 'active');

-- Add comprehensive claims data for analytics (30+ claims across different time periods)
INSERT INTO claims (claim_number, user_id, provider_id, plan_id, service_date, claim_type, diagnosis_code, procedure_code, billed_amount, covered_amount, patient_responsibility, status) VALUES
-- January 2024 claims
('CLM-2024-000101', 1, 1, 2, '2024-01-05', 'medical', 'Z00.00', '99213', 150.00, 120.00, 30.00, 'paid'),
('CLM-2024-000102', 2, 3, 1, '2024-01-08', 'medical', 'J02.9', '99214', 180.00, 144.00, 36.00, 'paid'),
('CLM-2024-000103', 5, 2, 1, '2024-01-12', 'medical', 'I10', '93000', 450.00, 360.00, 90.00, 'paid'),
('CLM-2024-000104', 6, 4, 2, '2024-01-15', 'medical', 'M25.561', '73564', 800.00, 640.00, 160.00, 'paid'),
('CLM-2024-000105', 7, 5, 3, '2024-01-20', 'medical', 'L70.0', '11100', 275.00, 247.50, 27.50, 'paid'),

-- February 2024 claims
('CLM-2024-000201', 1, 2, 2, '2024-02-02', 'medical', 'I10', '99213', 200.00, 160.00, 40.00, 'paid'),
('CLM-2024-000202', 3, 6, 3, '2024-02-05', 'medical', 'K21.9', '43235', 1200.00, 1080.00, 120.00, 'paid'),
('CLM-2024-000203', 8, 1, 2, '2024-02-10', 'medical', 'E11.9', '99214', 185.00, 148.00, 37.00, 'paid'),
('CLM-2024-000204', 9, 7, 1, '2024-02-14', 'medical', 'O09.00', '59400', 2500.00, 2000.00, 500.00, 'paid'),
('CLM-2024-000205', 10, 8, 3, '2024-02-18', 'medical', 'F41.1', '90834', 150.00, 135.00, 15.00, 'paid'),
('CLM-2024-000206', 11, 3, 2, '2024-02-22', 'medical', 'Z00.121', '99392', 220.00, 176.00, 44.00, 'paid'),
('CLM-2024-000207', 5, 9, 1, '2024-02-25', 'medical', 'C50.919', '77065', 350.00, 280.00, 70.00, 'paid'),

-- March 2024 claims
('CLM-2024-000301', 1, 1, 2, '2024-03-01', 'medical', 'M79.3', '99213', 165.00, 132.00, 33.00, 'paid'),
('CLM-2024-000302', 2, 10, 1, '2024-03-05', 'medical', 'G43.909', '70553', 950.00, 760.00, 190.00, 'paid'),
('CLM-2024-000303', 6, 11, 2, '2024-03-08', 'medical', 'E11.9', '99214', 190.00, 152.00, 38.00, 'paid'),
('CLM-2024-000304', 7, 12, 3, '2024-03-12', 'medical', 'N40.0', '52000', 1500.00, 1350.00, 150.00, 'approved'),
('CLM-2024-000305', 1, 13, 2, '2024-03-15', 'medical', 'M06.9', '99215', 225.00, 180.00, 45.00, 'approved'),
('CLM-2024-000306', 3, 1, 3, '2024-03-18', 'medical', 'Z00.00', '99213', 155.00, 139.50, 15.50, 'approved'),
('CLM-2024-000307', 8, 5, 2, '2024-03-20', 'medical', 'L30.9', '11100', 260.00, 208.00, 52.00, 'processing'),
('CLM-2024-000308', 9, 2, 1, '2024-03-22', 'medical', 'I25.10', '93458', 3500.00, 2800.00, 700.00, 'processing'),
('CLM-2024-000309', 10, 6, 3, '2024-03-25', 'medical', 'K80.20', '47562', 2800.00, 2520.00, 280.00, 'processing'),

-- April 2024 claims (recent/pending)
('CLM-2024-000401', 1, 2, 2, '2024-04-01', 'medical', 'I10', '99214', 195.00, 156.00, 39.00, 'pending'),
('CLM-2024-000402', 5, 4, 1, '2024-04-03', 'medical', 'M17.11', '27447', 12000.00, 9600.00, 2400.00, 'pending'),
('CLM-2024-000403', 11, 7, 2, '2024-04-05', 'medical', 'O80', '59400', 2600.00, 2080.00, 520.00, 'pending'),
('CLM-2024-000404', 6, 9, 2, '2024-04-08', 'medical', 'C50.911', '19301', 8500.00, 6800.00, 1700.00, 'pending'),
('CLM-2024-000405', 7, 10, 3, '2024-04-10', 'medical', 'G43.909', '96372', 125.00, 112.50, 12.50, 'pending'),
('CLM-2024-000406', 2, 1, 1, '2024-04-12', 'medical', 'Z00.00', '99213', 160.00, 128.00, 32.00, 'pending'),
('CLM-2024-000407', 3, 5, 3, '2024-04-14', 'medical', 'L70.0', '11101', 285.00, 256.50, 28.50, 'pending'),

-- Some denied claims for realistic analytics
('CLM-2024-000408', 8, 8, 2, '2024-04-15', 'medical', 'F41.1', '90837', 200.00, 0.00, 200.00, 'denied'),
('CLM-2024-000409', 9, 3, 1, '2024-04-16', 'medical', 'Z23', '90680', 85.00, 0.00, 85.00, 'denied'),
('CLM-2024-000410', 10, 12, 3, '2024-04-17', 'medical', 'N40.0', '52001', 1800.00, 0.00, 1800.00, 'denied');

-- Add more prescriptions for analytics
INSERT INTO prescriptions (user_id, provider_id, medication_name, dosage, quantity, refills_remaining, prescribed_date, pharmacy_name, cost, copay, status) VALUES
(5, 2, 'Metoprolol', '50mg', 30, 5, '2024-01-12', 'CVS Pharmacy', 18.99, 5.00, 'active'),
(6, 4, 'Ibuprofen', '600mg', 90, 2, '2024-01-15', 'Walgreens', 12.50, 5.00, 'active'),
(7, 5, 'Tretinoin', '0.025%', 45, 3, '2024-01-20', 'CVS Pharmacy', 45.00, 15.00, 'active'),
(8, 6, 'Omeprazole', '20mg', 30, 5, '2024-02-10', 'Hy-Vee Pharmacy', 20.00, 5.00, 'active'),
(9, 7, 'Prenatal Vitamins', 'Daily', 30, 5, '2024-02-14', 'Walgreens', 25.00, 10.00, 'active'),
(10, 8, 'Sertraline', '50mg', 30, 3, '2024-02-18', 'CVS Pharmacy', 15.00, 5.00, 'active'),
(11, 3, 'Albuterol', '90mcg', 1, 2, '2024-02-22', 'Walgreens', 35.00, 10.00, 'active'),
(1, 2, 'Aspirin', '81mg', 90, 5, '2024-03-01', 'CVS Pharmacy', 8.99, 5.00, 'active'),
(2, 10, 'Sumatriptan', '50mg', 9, 1, '2024-03-05', 'Hy-Vee Pharmacy', 55.00, 20.00, 'active'),
(6, 11, 'Metformin', '500mg', 60, 3, '2024-03-08', 'CVS Pharmacy', 15.50, 5.00, 'active');

-- Add more appointments
INSERT INTO appointments (user_id, provider_id, appointment_date, appointment_type, reason, status) VALUES
(5, 2, '2024-05-01 10:00:00', 'Follow-up', 'Blood pressure check', 'scheduled'),
(6, 4, '2024-05-03 09:30:00', 'Post-Op', 'Knee surgery follow-up', 'scheduled'),
(7, 5, '2024-05-05 14:00:00', 'Follow-up', 'Acne treatment review', 'scheduled'),
(8, 6, '2024-05-08 11:00:00', 'Procedure', 'Endoscopy', 'confirmed'),
(9, 7, '2024-05-10 08:30:00', 'Prenatal', 'Second trimester checkup', 'confirmed'),
(10, 8, '2024-05-12 15:00:00', 'Therapy', 'Cognitive behavioral therapy', 'scheduled'),
(11, 3, '2024-05-15 10:30:00', 'Well Child Visit', '12-month checkup', 'scheduled'),
(1, 1, '2024-04-25 09:00:00', 'Annual Physical', 'Routine physical exam', 'completed'),
(2, 10, '2024-04-22 13:00:00', 'Consultation', 'Migraine evaluation', 'completed'),
(3, 1, '2024-04-20 11:00:00', 'Sick Visit', 'Upper respiratory infection', 'completed');

