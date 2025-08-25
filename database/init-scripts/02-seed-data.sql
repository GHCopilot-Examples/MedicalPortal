-- BlueKC Demo Portal Sample Data
-- Insert demo data for development and testing

USE bluekc_demo;

-- Insert Insurance Plans
INSERT INTO insurance_plans (plan_name, plan_code, description, monthly_premium, deductible, out_of_pocket_max, network_type) VALUES
('BlueKC Essential', 'BKC-ESS-2024', 'Basic coverage with essential healthcare benefits', 299.99, 2500.00, 7500.00, 'HMO'),
('BlueKC Preferred', 'BKC-PREF-2024', 'Comprehensive coverage with preferred provider network', 449.99, 1500.00, 6000.00, 'PPO'),
('BlueKC Premium', 'BKC-PREM-2024', 'Premium coverage with expanded benefits and low deductible', 699.99, 500.00, 3000.00, 'PPO'),
('BlueKC Family', 'BKC-FAM-2024', 'Family plan with pediatric and maternity benefits', 899.99, 1000.00, 4000.00, 'PPO');

-- Insert Sample Healthcare Providers
INSERT INTO healthcare_providers (npi, name, specialty, practice_name, address, city, state, zip_code, phone, email, rating) VALUES
('1234567890', 'Dr. Sarah Johnson', 'Family Medicine', 'Johnson Family Practice', '123 Healthcare Blvd', 'Kansas City', 'MO', '64111', '(816) 555-0101', 'sjohnson@healthcare.com', 4.8),
('1234567891', 'Dr. Michael Chen', 'Cardiology', 'Heart Center of KC', '456 Cardiac Way', 'Kansas City', 'MO', '64112', '(816) 555-0102', 'mchen@heartcenter.com', 4.9),
('1234567892', 'Dr. Emily Rodriguez', 'Pediatrics', 'Children\'s Health Clinic', '789 Kids Street', 'Overland Park', 'KS', '66211', '(913) 555-0103', 'erodriguez@childrens.com', 4.7),
('1234567893', 'Dr. James Wilson', 'Orthopedics', 'Orthopedic Specialists', '321 Bone Ave', 'Kansas City', 'MO', '64113', '(816) 555-0104', 'jwilson@ortho.com', 4.6),
('1234567894', 'Dr. Lisa Anderson', 'Dermatology', 'Skin Care Associates', '654 Derma Drive', 'Leawood', 'KS', '66224', '(913) 555-0105', 'landerson@skincare.com', 4.8),
('1234567895', 'Dr. Robert Kim', 'Internal Medicine', 'Internal Medicine Group', '987 Health Plaza', 'Kansas City', 'MO', '64114', '(816) 555-0106', 'rkim@internal.com', 4.5),
('1234567896', 'Dr. Amanda Thompson', 'OB/GYN', 'Women\'s Health Center', '147 Women Way', 'Overland Park', 'KS', '66212', '(913) 555-0107', 'athompson@womens.com', 4.9),
('1234567897', 'Dr. David Martinez', 'Psychiatry', 'Mental Health Associates', '258 Mind Street', 'Kansas City', 'MO', '64115', '(816) 555-0108', 'dmartinez@mental.com', 4.4);

-- Insert Sample Users
INSERT INTO users (email, password_hash, first_name, last_name, member_id, phone, date_of_birth, address, role) VALUES
('john.doe@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewfaO7v6p/J6.123', 'John', 'Doe', 'BKC001234567', '(816) 555-1234', '1985-05-15', '123 Main St, Kansas City, MO 64111', 'member'),
('jane.smith@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewfaO7v6p/J6.124', 'Jane', 'Smith', 'BKC001234568', '(913) 555-5678', '1990-08-22', '456 Oak Ave, Overland Park, KS 66211', 'member'),
('mike.johnson@email.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewfaO7v6p/J6.125', 'Mike', 'Johnson', 'BKC001234569', '(816) 555-9012', '1978-12-03', '789 Pine Rd, Kansas City, MO 64112', 'member'),
('admin@bluekc.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewfaO7v6p/J6.126', 'Admin', 'User', 'BKC000000001', '(816) 555-0000', '1980-01-01', '100 Admin Blvd, Kansas City, MO 64108', 'admin');

-- Insert Member Enrollments
INSERT INTO member_enrollments (user_id, plan_id, enrollment_date, effective_date, status) VALUES
(1, 2, '2024-01-01', '2024-01-01', 'active'),
(2, 1, '2024-02-01', '2024-02-01', 'active'),
(3, 3, '2024-01-15', '2024-02-01', 'active');

-- Insert Sample Claims
INSERT INTO claims (claim_number, user_id, provider_id, plan_id, service_date, claim_type, diagnosis_code, procedure_code, billed_amount, covered_amount, patient_responsibility, status) VALUES
('CLM-2024-001001', 1, 1, 2, '2024-03-15', 'medical', 'Z00.00', '99213', 150.00, 120.00, 30.00, 'approved'),
('CLM-2024-001002', 1, 2, 2, '2024-03-20', 'medical', 'I10', '93000', 300.00, 240.00, 60.00, 'approved'),
('CLM-2024-001003', 2, 3, 1, '2024-03-10', 'medical', 'Z00.129', '99383', 200.00, 160.00, 40.00, 'paid'),
('CLM-2024-001004', 3, 4, 3, '2024-03-25', 'medical', 'M25.511', '20610', 500.00, 450.00, 50.00, 'processing'),
('CLM-2024-001005', 1, 5, 2, '2024-03-28', 'medical', 'L30.9', '11100', 250.00, 200.00, 50.00, 'pending');

-- Insert Sample Prescriptions
INSERT INTO prescriptions (user_id, provider_id, medication_name, dosage, quantity, refills_remaining, prescribed_date, pharmacy_name, cost, copay, status) VALUES
(1, 1, 'Lisinopril', '10mg', 30, 5, '2024-03-15', 'CVS Pharmacy', 25.99, 10.00, 'active'),
(1, 2, 'Metformin', '500mg', 60, 3, '2024-03-20', 'Walgreens', 15.50, 5.00, 'active'),
(2, 3, 'Amoxicillin', '250mg', 21, 0, '2024-03-10', 'CVS Pharmacy', 12.99, 5.00, 'expired'),
(3, 6, 'Atorvastatin', '20mg', 30, 5, '2024-03-25', 'Hy-Vee Pharmacy', 35.00, 15.00, 'active');

-- Insert Sample Appointments
INSERT INTO appointments (user_id, provider_id, appointment_date, appointment_type, reason, status) VALUES
(1, 1, '2024-04-15 09:00:00', 'Annual Physical', 'Routine annual checkup', 'scheduled'),
(1, 2, '2024-04-20 14:30:00', 'Follow-up', 'Cardiology follow-up visit', 'scheduled'),
(2, 3, '2024-04-10 10:00:00', 'Well Child Visit', 'Routine pediatric checkup', 'completed'),
(3, 4, '2024-04-25 11:15:00', 'Consultation', 'Knee pain evaluation', 'confirmed'),
(1, 5, '2024-04-18 15:45:00', 'Skin Check', 'Annual skin cancer screening', 'scheduled');
