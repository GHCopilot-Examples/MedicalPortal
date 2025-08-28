-- Mona's Health Company Demo Portal Database Schema
-- Initialize the database with healthcare-specific tables

USE monas_health_demo;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    member_id VARCHAR(20) UNIQUE,
    phone VARCHAR(20),
    date_of_birth DATE,
    address TEXT,
    role ENUM('member', 'provider', 'admin') DEFAULT 'member',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insurance Plans table
CREATE TABLE IF NOT EXISTS insurance_plans (
    id INT PRIMARY KEY AUTO_INCREMENT,
    plan_name VARCHAR(255) NOT NULL,
    plan_code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    monthly_premium DECIMAL(10,2),
    deductible DECIMAL(10,2),
    out_of_pocket_max DECIMAL(10,2),
    network_type ENUM('HMO', 'PPO', 'EPO', 'POS') DEFAULT 'PPO',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Healthcare Providers table
CREATE TABLE IF NOT EXISTS healthcare_providers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    npi VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    specialty VARCHAR(100),
    practice_name VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(10),
    phone VARCHAR(20),
    email VARCHAR(255),
    network_status ENUM('in-network', 'out-of-network') DEFAULT 'in-network',
    accepting_patients BOOLEAN DEFAULT true,
    rating DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Claims table
CREATE TABLE IF NOT EXISTS claims (
    id INT PRIMARY KEY AUTO_INCREMENT,
    claim_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    provider_id INT,
    plan_id INT,
    service_date DATE NOT NULL,
    submitted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    claim_type ENUM('medical', 'prescription', 'dental', 'vision') DEFAULT 'medical',
    diagnosis_code VARCHAR(20),
    procedure_code VARCHAR(20),
    billed_amount DECIMAL(10,2) NOT NULL,
    covered_amount DECIMAL(10,2),
    patient_responsibility DECIMAL(10,2),
    status ENUM('pending', 'approved', 'denied', 'processing', 'paid') DEFAULT 'pending',
    status_reason TEXT,
    processed_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id) ON DELETE SET NULL,
    FOREIGN KEY (plan_id) REFERENCES insurance_plans(id) ON DELETE SET NULL
);

-- Member Enrollments table
CREATE TABLE IF NOT EXISTS member_enrollments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    plan_id INT NOT NULL,
    enrollment_date DATE NOT NULL,
    effective_date DATE NOT NULL,
    termination_date DATE NULL,
    status ENUM('active', 'terminated', 'pending') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES insurance_plans(id) ON DELETE CASCADE
);

-- Prescriptions table
CREATE TABLE IF NOT EXISTS prescriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    provider_id INT,
    medication_name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    quantity INT,
    refills_remaining INT DEFAULT 0,
    prescribed_date DATE NOT NULL,
    filled_date DATE NULL,
    pharmacy_name VARCHAR(255),
    cost DECIMAL(8,2),
    copay DECIMAL(8,2),
    status ENUM('active', 'expired', 'discontinued') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id) ON DELETE SET NULL
);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    provider_id INT NOT NULL,
    appointment_date DATETIME NOT NULL,
    duration_minutes INT DEFAULT 30,
    appointment_type VARCHAR(100),
    reason TEXT,
    status ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'no-show') DEFAULT 'scheduled',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_member_id ON users(member_id);
CREATE INDEX idx_claims_user_id ON claims(user_id);
CREATE INDEX idx_claims_status ON claims(status);
CREATE INDEX idx_claims_service_date ON claims(service_date);
CREATE INDEX idx_providers_specialty ON healthcare_providers(specialty);
CREATE INDEX idx_providers_city ON healthcare_providers(city);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_user_id ON appointments(user_id);
