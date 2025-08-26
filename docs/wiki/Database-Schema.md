# Database Schema Documentation

The Blue KC Healthcare Portal uses a comprehensive MySQL 8.0 database designed specifically for healthcare insurance management. This document details the complete database structure with relationships and business logic.

## Database Overview

**Database Name**: `bluekc_demo`  
**Engine**: MySQL 8.0  
**Charset**: utf8mb4 (full Unicode support)  

**Reference Files:**
- Schema Definition: [`/database/init-scripts/01-schema.sql`](../../database/init-scripts/01-schema.sql)
- Seed Data: [`/database/init-scripts/02-seed-data.sql`](../../database/init-scripts/02-seed-data.sql)

---

## Core Tables

### users
**Purpose**: User authentication and profile management

```sql
CREATE TABLE users (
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
```

**Key Features:**
- **Unique Email**: Primary identifier for authentication
- **Member ID**: Insurance member identifier (auto-generated)
- **Role-Based Access**: Member, Provider, Admin roles
- **Audit Trail**: Created/updated timestamps

**Indexes:**
- Primary Key: `id`
- Unique: `email`, `member_id`
- Index: `role` (for role-based queries)

---

### insurance_plans
**Purpose**: Available insurance plan configurations

```sql
CREATE TABLE insurance_plans (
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
```

**Network Types:**
- **HMO**: Health Maintenance Organization
- **PPO**: Preferred Provider Organization  
- **EPO**: Exclusive Provider Organization
- **POS**: Point of Service

---

### healthcare_providers
**Purpose**: Network healthcare providers and their information

```sql
CREATE TABLE healthcare_providers (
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
    accepting_new_patients BOOLEAN DEFAULT true,
    rating DECIMAL(2,1) DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Key Features:**
- **NPI**: National Provider Identifier (unique)
- **Network Status**: In-network vs out-of-network
- **Patient Acceptance**: Whether accepting new patients
- **Rating System**: 0.0-5.0 rating scale

---

### member_enrollments
**Purpose**: Links users to their insurance plans

```sql
CREATE TABLE member_enrollments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    plan_id INT NOT NULL,
    enrollment_date DATE NOT NULL,
    effective_date DATE NOT NULL,
    termination_date DATE NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    group_number VARCHAR(50),
    subscriber_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES insurance_plans(id)
);
```

**Business Logic:**
- Members can have multiple enrollments (historical)
- Active enrollment determined by current date between effective and termination dates
- Subscriber ID may differ from member ID for dependents

---

## Claims Management

### claims
**Purpose**: Insurance claim submissions and processing

```sql
CREATE TABLE claims (
    id INT PRIMARY KEY AUTO_INCREMENT,
    claim_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    provider_id INT NOT NULL,
    service_date DATE NOT NULL,
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    claim_amount DECIMAL(10,2) NOT NULL,
    approved_amount DECIMAL(10,2),
    copay_amount DECIMAL(10,2) DEFAULT 0.00,
    deductible_amount DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('submitted', 'pending', 'under_review', 'approved', 'denied', 'paid') DEFAULT 'submitted',
    status_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    service_description TEXT,
    diagnosis_codes JSON,
    procedure_codes JSON,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id)
);
```

**Claim Status Workflow:**
1. **Submitted**: Initial claim submission
2. **Pending**: Awaiting initial review
3. **Under Review**: Detailed claim review in progress  
4. **Approved**: Claim approved for payment
5. **Denied**: Claim rejected
6. **Paid**: Payment processed

**JSON Fields:**
- **diagnosis_codes**: ICD-10 diagnosis codes array
- **procedure_codes**: CPT procedure codes array

---

## Appointment System

### appointments
**Purpose**: Healthcare appointment scheduling and management

```sql
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    provider_id INT NOT NULL,
    appointment_date DATETIME NOT NULL,
    duration_minutes INT DEFAULT 30,
    appointment_type VARCHAR(100),
    reason TEXT,
    status ENUM('scheduled', 'confirmed', 'cancelled', 'completed', 'no_show') DEFAULT 'scheduled',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id)
);
```

**Appointment Status:**
- **Scheduled**: Initial booking
- **Confirmed**: Appointment confirmed by provider
- **Cancelled**: Appointment cancelled
- **Completed**: Appointment finished
- **No Show**: Patient didn't appear

---

## Prescription Management

### prescriptions
**Purpose**: Prescription medication tracking

```sql
CREATE TABLE prescriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    provider_id INT NOT NULL,
    medication_name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    quantity INT,
    refills_remaining INT DEFAULT 0,
    prescribed_date DATE NOT NULL,
    expiration_date DATE,
    instructions TEXT,
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id)
);
```

---

## Relationships and Constraints

### Entity Relationship Diagram

```
users (1) ←→ (M) member_enrollments (M) ←→ (1) insurance_plans
  ↓
  │ (1 to Many)
  ↓
claims (M) ←→ (1) healthcare_providers
  ↑
  │ (shared provider)
  ↓
appointments (M) ←→ (1) healthcare_providers
  ↑
  │ (shared provider)  
  ↓
prescriptions (M) ←→ (1) healthcare_providers
```

### Foreign Key Constraints

**Cascading Deletes:**
- User deletion cascades to: member_enrollments, claims, appointments, prescriptions
- Provider deletion: Restricted (must reassign or cancel dependent records)
- Plan deletion: Restricted (must migrate enrollments)

**Referential Integrity:**
- All provider references validated
- User references validated
- Plan references validated

---

## Indexing Strategy

### Performance Indexes

**User-related queries:**
```sql
-- User lookup by email (authentication)
CREATE INDEX idx_users_email ON users(email);

-- Member ID lookup (insurance verification)
CREATE INDEX idx_users_member_id ON users(member_id);

-- Role-based queries
CREATE INDEX idx_users_role ON users(role);
```

**Claims queries:**
```sql
-- User's claims lookup
CREATE INDEX idx_claims_user_id ON claims(user_id);

-- Claims by status
CREATE INDEX idx_claims_status ON claims(status);

-- Claims by service date
CREATE INDEX idx_claims_service_date ON claims(service_date);

-- Claims by provider
CREATE INDEX idx_claims_provider_id ON claims(provider_id);
```

**Provider queries:**
```sql
-- Provider specialty lookup
CREATE INDEX idx_providers_specialty ON healthcare_providers(specialty);

-- Provider location queries
CREATE INDEX idx_providers_location ON healthcare_providers(city, state, zip_code);

-- Network status filtering
CREATE INDEX idx_providers_network ON healthcare_providers(network_status);

-- New patient availability
CREATE INDEX idx_providers_accepting ON healthcare_providers(accepting_new_patients);
```

**Appointment queries:**
```sql
-- User's appointments
CREATE INDEX idx_appointments_user_id ON appointments(user_id);

-- Provider's appointments
CREATE INDEX idx_appointments_provider_id ON appointments(provider_id);

-- Appointment date queries
CREATE INDEX idx_appointments_date ON appointments(appointment_date);

-- Status-based queries
CREATE INDEX idx_appointments_status ON appointments(status);
```

---

## Data Integrity Rules

### Business Rules Enforced

**User Management:**
- Email must be unique and valid format
- Member ID auto-generated with format: MBR + 6-digit number
- Phone numbers validated for US format
- Dates validated (birth date must be in past)

**Claims Processing:**
- Service date cannot be future date
- Claim amounts must be positive
- Approved amount cannot exceed claim amount
- Status transitions follow defined workflow

**Appointment Scheduling:**
- Appointment date must be future date
- Duration must be positive integer
- Cannot double-book same provider at same time

**Provider Network:**
- NPI must be valid 10-digit format
- In-network providers have negotiated rates
- Rating must be between 0.0 and 5.0

---

## Sample Queries

### Common Healthcare Queries

**Active member enrollment:**
```sql
SELECT u.*, p.plan_name, me.effective_date
FROM users u
JOIN member_enrollments me ON u.id = me.user_id
JOIN insurance_plans p ON me.plan_id = p.id
WHERE me.status = 'active'
  AND CURDATE() BETWEEN me.effective_date AND IFNULL(me.termination_date, CURDATE());
```

**Member's recent claims:**
```sql
SELECT c.*, hp.name as provider_name, hp.specialty
FROM claims c
JOIN healthcare_providers hp ON c.provider_id = hp.id
WHERE c.user_id = ? 
ORDER BY c.service_date DESC
LIMIT 10;
```

**Available providers by specialty:**
```sql
SELECT * FROM healthcare_providers 
WHERE specialty = ? 
  AND network_status = 'in-network'
  AND accepting_new_patients = true
ORDER BY rating DESC;
```

**Upcoming appointments:**
```sql
SELECT a.*, hp.name as provider_name, hp.phone
FROM appointments a
JOIN healthcare_providers hp ON a.provider_id = hp.id
WHERE a.user_id = ?
  AND a.appointment_date > NOW()
  AND a.status IN ('scheduled', 'confirmed')
ORDER BY a.appointment_date;
```

---

*See also: [API Endpoints](API-Endpoints.md), [Business Logic](Business-Logic.md)*