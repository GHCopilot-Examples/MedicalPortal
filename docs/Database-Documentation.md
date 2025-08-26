# Database Documentation

## Overview
The BlueKC Healthcare Portal uses MySQL 8.0 as its primary database, providing robust data storage for healthcare insurance management. The database is designed with healthcare industry standards and includes comprehensive relationships between users, providers, claims, and appointments.

## Database Architecture

### Connection Configuration
```yaml
Database: bluekc_demo
Host: localhost
Port: 3306
User: bluekc_user
Password: BlueKC_User_2024!
```

### Schema Structure
```
bluekc_demo/
├── users                    # Member and admin accounts
├── insurance_plans          # Available insurance plans
├── healthcare_providers     # Provider directory
├── member_enrollments      # User-plan relationships
├── claims                  # Insurance claims
├── prescriptions           # Medication records
└── appointments            # Appointment scheduling
```

---

## Table Schemas

### Users Table
**Purpose**: Stores member accounts, providers, and administrators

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

**Key Features**:
- **Primary Key**: Auto-incrementing ID
- **Unique Constraints**: Email and Member ID
- **Role-based Access**: Member, Provider, Admin roles
- **Security**: BCrypt password hashing
- **Audit Trail**: Created/updated timestamps

**Indexes**:
```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_member_id ON users(member_id);
```

**Sample Data**:
```sql
INSERT INTO users VALUES
(1, 'john.doe@email.com', '$2a$11$K7zerhNfsUWjcch5OLacNurMF2vh6xH1ApRrQyIWDbUQAnTKYcpbW', 
 'John', 'Doe', 'BKC001234567', '(816) 555-1234', '1985-05-15', 
 '123 Main St, Kansas City, MO 64111', 'member', true, NOW(), NOW());
```

---

### Insurance Plans Table
**Purpose**: Defines available healthcare insurance plans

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

**Plan Types**:
- **HMO**: Health Maintenance Organization
- **PPO**: Preferred Provider Organization  
- **EPO**: Exclusive Provider Organization
- **POS**: Point of Service

**Sample Plans**:
```sql
INSERT INTO insurance_plans VALUES
(1, 'BlueKC Essential', 'BKC-ESS-2024', 
 'Basic coverage with essential healthcare benefits', 
 299.99, 2500.00, 7500.00, 'HMO', true, NOW()),
(2, 'BlueKC Preferred', 'BKC-PREF-2024',
 'Comprehensive coverage with preferred provider network',
 449.99, 1500.00, 6000.00, 'PPO', true, NOW()),
(3, 'BlueKC Premium', 'BKC-PREM-2024',
 'Premium coverage with expanded benefits and low deductible',
 699.99, 500.00, 3000.00, 'PPO', true, NOW());
```

---

### Healthcare Providers Table
**Purpose**: Directory of healthcare professionals and facilities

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
    accepting_patients BOOLEAN DEFAULT true,
    rating DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Key Features**:
- **NPI**: National Provider Identifier (unique)
- **Specialty**: Medical specialty/area of practice
- **Network Status**: In-network vs out-of-network
- **Patient Acceptance**: Currently accepting new patients
- **Rating**: Provider quality rating (0.00-5.00)

**Indexes**:
```sql
CREATE INDEX idx_providers_specialty ON healthcare_providers(specialty);
CREATE INDEX idx_providers_city ON healthcare_providers(city);
```

**Sample Providers**:
```sql
INSERT INTO healthcare_providers VALUES
(1, '1234567890', 'Dr. Sarah Johnson', 'Family Medicine', 'Johnson Family Practice',
 '123 Healthcare Blvd', 'Kansas City', 'MO', '64111', '(816) 555-0101', 
 'sjohnson@healthcare.com', 'in-network', true, 4.8, NOW(), NOW()),
(2, '1234567891', 'Dr. Michael Chen', 'Cardiology', 'Heart Center of KC',
 '456 Cardiac Way', 'Kansas City', 'MO', '64112', '(816) 555-0102',
 'mchen@heartcenter.com', 'in-network', true, 4.9, NOW(), NOW());
```

---

### Claims Table
**Purpose**: Insurance claims processing and tracking

```sql
CREATE TABLE claims (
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
```

**Claim Types**:
- **Medical**: General healthcare services
- **Prescription**: Medication claims
- **Dental**: Dental care services
- **Vision**: Eye care services

**Claim Statuses**:
- **Pending**: Submitted, awaiting processing
- **Processing**: Under review
- **Approved**: Claim approved for payment
- **Denied**: Claim rejected
- **Paid**: Payment processed

**Indexes**:
```sql
CREATE INDEX idx_claims_user_id ON claims(user_id);
CREATE INDEX idx_claims_status ON claims(status);
CREATE INDEX idx_claims_service_date ON claims(service_date);
```

**Sample Claims**:
```sql
INSERT INTO claims VALUES
(1, 'CLM-2024-001001', 1, 1, 2, '2024-03-15', NOW(), 'medical', 
 'Z00.00', '99213', 150.00, 120.00, 30.00, 'approved', 
 'Routine office visit approved', NOW(), NOW(), NOW()),
(2, 'CLM-2024-001002', 1, 2, 2, '2024-03-20', NOW(), 'medical',
 'I10', '93000', 300.00, 240.00, 60.00, 'approved',
 'EKG procedure approved', NOW(), NOW(), NOW());
```

---

### Member Enrollments Table
**Purpose**: Links users to their insurance plans

```sql
CREATE TABLE member_enrollments (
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
```

**Enrollment Statuses**:
- **Active**: Currently enrolled
- **Terminated**: Enrollment ended
- **Pending**: Enrollment in process

---

### Prescriptions Table
**Purpose**: Medication records and prescription tracking

```sql
CREATE TABLE prescriptions (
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
```

**Sample Prescriptions**:
```sql
INSERT INTO prescriptions VALUES
(1, 1, 1, 'Lisinopril', '10mg', 30, 5, '2024-03-15', '2024-03-15', 
 'CVS Pharmacy', 25.99, 10.00, 'active', NOW()),
(2, 1, 2, 'Metformin', '500mg', 60, 3, '2024-03-20', NULL,
 'Walgreens', 15.50, 5.00, 'active', NOW());
```

---

### Appointments Table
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
    status ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'no-show') DEFAULT 'scheduled',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id) ON DELETE CASCADE
);
```

**Appointment Statuses**:
- **Scheduled**: Appointment booked
- **Confirmed**: Provider confirmed
- **Completed**: Appointment finished
- **Cancelled**: Appointment cancelled
- **No-Show**: Patient didn't attend

**Indexes**:
```sql
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_user_id ON appointments(user_id);
```

**Sample Appointments**:
```sql
INSERT INTO appointments VALUES
(1, 1, 1, '2024-04-15 09:00:00', 30, 'Annual Physical', 
 'Routine annual checkup', 'scheduled', NULL, NOW(), NOW()),
(2, 1, 2, '2024-04-20 14:30:00', 45, 'Follow-up',
 'Cardiology follow-up visit', 'scheduled', NULL, NOW(), NOW());
```

---

## Entity Relationships

### Relationship Diagram
```
users (1) -----> (∞) claims
users (1) -----> (∞) member_enrollments
users (1) -----> (∞) prescriptions  
users (1) -----> (∞) appointments

insurance_plans (1) -----> (∞) member_enrollments
insurance_plans (1) -----> (∞) claims

healthcare_providers (1) -----> (∞) claims
healthcare_providers (1) -----> (∞) prescriptions
healthcare_providers (1) -----> (∞) appointments
```

### Foreign Key Relationships

#### Claims Relationships
```sql
-- User relationship (required)
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE

-- Provider relationship (optional)
FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id) ON DELETE SET NULL

-- Plan relationship (optional)  
FOREIGN KEY (plan_id) REFERENCES insurance_plans(id) ON DELETE SET NULL
```

#### Member Enrollments Relationships
```sql
-- User relationship (required)
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE

-- Plan relationship (required)
FOREIGN KEY (plan_id) REFERENCES insurance_plans(id) ON DELETE CASCADE
```

#### Appointments Relationships
```sql
-- User relationship (required)
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE

-- Provider relationship (required)
FOREIGN KEY (provider_id) REFERENCES healthcare_providers(id) ON DELETE CASCADE
```

---

## Database Queries and Operations

### Common Query Patterns

#### Get User Claims with Provider Information
```sql
SELECT 
    c.claim_number,
    c.service_date,
    c.billed_amount,
    c.status,
    hp.name as provider_name,
    hp.specialty
FROM claims c
LEFT JOIN healthcare_providers hp ON c.provider_id = hp.id
WHERE c.user_id = ? 
ORDER BY c.service_date DESC;
```

#### Get User's Active Prescriptions
```sql
SELECT 
    p.medication_name,
    p.dosage,
    p.refills_remaining,
    p.pharmacy_name,
    hp.name as prescriber_name
FROM prescriptions p
LEFT JOIN healthcare_providers hp ON p.provider_id = hp.id
WHERE p.user_id = ? AND p.status = 'active'
ORDER BY p.prescribed_date DESC;
```

#### Get Upcoming Appointments
```sql
SELECT 
    a.appointment_date,
    a.appointment_type,
    a.reason,
    hp.name as provider_name,
    hp.specialty,
    hp.practice_name
FROM appointments a
JOIN healthcare_providers hp ON a.provider_id = hp.id
WHERE a.user_id = ? 
  AND a.appointment_date >= NOW()
  AND a.status IN ('scheduled', 'confirmed')
ORDER BY a.appointment_date ASC;
```

#### Provider Search Query
```sql
SELECT 
    hp.*,
    COUNT(c.id) as claim_count,
    AVG(c.billed_amount) as avg_cost
FROM healthcare_providers hp
LEFT JOIN claims c ON hp.id = c.provider_id
WHERE hp.accepting_patients = true 
  AND hp.network_status = 'in-network'
  AND (hp.specialty = ? OR ? IS NULL)
  AND (hp.city LIKE ? OR ? IS NULL)
GROUP BY hp.id
ORDER BY hp.rating DESC, claim_count DESC;
```

#### Claims Analytics Queries
```sql
-- Monthly claims summary
SELECT 
    DATE_FORMAT(service_date, '%Y-%m') as month,
    COUNT(*) as claim_count,
    SUM(billed_amount) as total_amount,
    AVG(billed_amount) as avg_amount
FROM claims 
WHERE service_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
GROUP BY DATE_FORMAT(service_date, '%Y-%m')
ORDER BY month;

-- Claims by status
SELECT 
    status,
    COUNT(*) as count,
    SUM(billed_amount) as total_amount
FROM claims 
GROUP BY status;

-- Top specialties by claim volume
SELECT 
    hp.specialty,
    COUNT(c.id) as claim_count,
    AVG(c.billed_amount) as avg_amount
FROM claims c
JOIN healthcare_providers hp ON c.provider_id = hp.id
WHERE hp.specialty IS NOT NULL
GROUP BY hp.specialty
ORDER BY claim_count DESC
LIMIT 10;
```

---

## Data Types and Constraints

### Decimal Precision
```sql
-- Currency fields use DECIMAL(10,2) for accuracy
monthly_premium DECIMAL(10,2)    -- Up to $99,999,999.99
billed_amount DECIMAL(10,2)      -- Up to $99,999,999.99
covered_amount DECIMAL(10,2)     -- Up to $99,999,999.99

-- Smaller currency fields use DECIMAL(8,2)
cost DECIMAL(8,2)                -- Up to $999,999.99
copay DECIMAL(8,2)               -- Up to $999,999.99

-- Provider ratings use DECIMAL(3,2)
rating DECIMAL(3,2)              -- 0.00 to 5.00
```

### ENUM Constraints
```sql
-- User roles
role ENUM('member', 'provider', 'admin')

-- Plan types
network_type ENUM('HMO', 'PPO', 'EPO', 'POS')

-- Claim types and statuses
claim_type ENUM('medical', 'prescription', 'dental', 'vision')
status ENUM('pending', 'approved', 'denied', 'processing', 'paid')

-- Appointment statuses
status ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'no-show')
```

### String Length Limits
```sql
email VARCHAR(255)              -- Standard email length
member_id VARCHAR(20)           -- Member ID format: BKC001234567
claim_number VARCHAR(50)        -- Claim format: CLM-2024-001001
npi VARCHAR(20)                 -- National Provider Identifier
phone VARCHAR(20)               -- Phone number with formatting
zip_code VARCHAR(10)            -- ZIP+4 format support
```

---

## Database Security

### Access Control
```sql
-- Application database user with limited permissions
CREATE USER 'bluekc_user'@'localhost' IDENTIFIED BY 'BlueKC_User_2024!';

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON bluekc_demo.* TO 'bluekc_user'@'localhost';

-- Revoke dangerous permissions
REVOKE CREATE, DROP, ALTER ON bluekc_demo.* FROM 'bluekc_user'@'localhost';
```

### Password Security
- **BCrypt Hashing**: All passwords stored with BCrypt
- **Salt Rounds**: 11 rounds for security vs performance balance
- **No Plain Text**: Passwords never stored in plain text

### Data Protection
- **HIPAA Compliance**: Personal health information protection
- **Audit Trails**: Created/updated timestamps on all tables
- **Soft Deletes**: Important records marked inactive vs hard deleted
- **Foreign Key Constraints**: Data integrity enforcement

---

## Performance Optimization

### Indexing Strategy
```sql
-- Primary access patterns
CREATE INDEX idx_users_email ON users(email);                    -- Login queries
CREATE INDEX idx_claims_user_id ON claims(user_id);              -- User's claims
CREATE INDEX idx_claims_service_date ON claims(service_date);    -- Date range queries
CREATE INDEX idx_providers_specialty ON healthcare_providers(specialty);  -- Specialty search
CREATE INDEX idx_appointments_date ON appointments(appointment_date);     -- Calendar queries

-- Composite indexes for common queries
CREATE INDEX idx_claims_user_status ON claims(user_id, status);
CREATE INDEX idx_appointments_user_date ON appointments(user_id, appointment_date);
```

### Query Optimization
- **Covering Indexes**: Include frequently accessed columns
- **Query Plan Analysis**: Use EXPLAIN to optimize slow queries
- **Connection Pooling**: Reuse database connections
- **Prepared Statements**: Prevent SQL injection and improve performance

### Database Maintenance
```sql
-- Regular maintenance tasks
ANALYZE TABLE claims;                    -- Update table statistics
OPTIMIZE TABLE claims;                   -- Defragment and optimize
CHECK TABLE claims;                      -- Verify table integrity

-- Archiving old data
CREATE TABLE claims_archive LIKE claims;
INSERT INTO claims_archive SELECT * FROM claims WHERE service_date < '2023-01-01';
DELETE FROM claims WHERE service_date < '2023-01-01';
```

---

## Backup and Recovery

### Backup Strategy
```bash
# Daily full backup
mysqldump --single-transaction --routines --triggers \
  --user=root --password=BlueKC_Root_2024! \
  bluekc_demo > backup_$(date +%Y%m%d).sql

# Incremental backup using binary logs
mysqlbinlog --start-datetime="2024-12-01 00:00:00" \
  --stop-datetime="2024-12-01 23:59:59" \
  mysql-bin.000001 > incremental_$(date +%Y%m%d).sql
```

### Recovery Procedures
```bash
# Full database restore
mysql --user=root --password=BlueKC_Root_2024! \
  bluekc_demo < backup_20241201.sql

# Point-in-time recovery
mysql --user=root --password=BlueKC_Root_2024! \
  bluekc_demo < backup_20241201.sql
mysql --user=root --password=BlueKC_Root_2024! \
  bluekc_demo < incremental_20241201.sql
```

---

## Sample Data and Testing

### Demo Accounts
```sql
-- Test member account
Email: john.doe@email.com
Password: Password123!
Member ID: BKC001234567

-- Test provider account  
Email: jane.smith@email.com
Password: Password123!
Member ID: BKC001234568

-- Admin account
Email: admin@bluekc.com
Password: Password123!
Member ID: BKC000000001
```

### Data Seeding
The database includes comprehensive seed data for development and testing:

- **4 Insurance Plans**: Essential, Preferred, Premium, Family
- **8 Healthcare Providers**: Various specialties and locations
- **4 User Accounts**: Members, provider, and admin
- **5 Sample Claims**: Different types and statuses
- **4 Prescriptions**: Active and expired medications
- **5 Appointments**: Scheduled and completed appointments

### Test Scenarios
```sql
-- Scenario 1: New member enrollment
INSERT INTO users (email, password_hash, first_name, last_name, member_id, role) 
VALUES ('newmember@test.com', '$2a$11$...', 'Test', 'Member', 'BKC999999999', 'member');

INSERT INTO member_enrollments (user_id, plan_id, enrollment_date, effective_date)
VALUES (LAST_INSERT_ID(), 2, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH));

-- Scenario 2: Claim submission and processing
INSERT INTO claims (claim_number, user_id, provider_id, service_date, claim_type, billed_amount)
VALUES ('CLM-TEST-001', 1, 1, CURDATE(), 'medical', 275.50);

-- Process claim
UPDATE claims 
SET status = 'approved', covered_amount = 220.40, patient_responsibility = 55.10,
    processed_date = NOW()
WHERE claim_number = 'CLM-TEST-001';

-- Scenario 3: Appointment booking
INSERT INTO appointments (user_id, provider_id, appointment_date, appointment_type, reason)
VALUES (1, 2, DATE_ADD(NOW(), INTERVAL 7 DAY), 'Consultation', 'Follow-up visit');
```

---

*Database documentation complete. Next sections cover Setup/Deployment and Testing guides.*