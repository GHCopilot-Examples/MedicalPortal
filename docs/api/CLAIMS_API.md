# Claims API

The Claims API manages insurance claims including submission, retrieval, and tracking of claim status.

## Base Path

```
/api/claims
```

## Endpoints

### GET /api/claims

Retrieve all claims for the authenticated user.

#### Authentication Required
Yes - JWT Bearer token

#### Query Parameters
None

#### Example Request

```bash
curl -X GET http://localhost:5000/api/claims \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Success Response (200 OK)

```json
[
  {
    "id": 1,
    "claimNumber": "CLM-20241028-1234",
    "serviceDate": "2024-10-15T00:00:00Z",
    "claimType": "Medical",
    "providerName": "Dr. Sarah Johnson",
    "billedAmount": 250.00,
    "coveredAmount": 200.00,
    "patientResponsibility": 50.00,
    "status": "Paid",
    "statusReason": "Claim processed successfully",
    "processedDate": "2024-10-20T10:30:00Z"
  }
]
```

#### Error Responses

**401 Unauthorized** - Missing or invalid token
```json
{
  "message": "Unauthorized"
}
```

---

### GET /api/claims/demo

Retrieve all claims (demo endpoint, no authentication required).

#### Authentication Required
No

#### Example Request

```bash
curl -X GET http://localhost:5000/api/claims/demo
```

#### Success Response (200 OK)

Returns an array of all claims in the system (same format as GET /api/claims).

---

### GET /api/claims/{id}

Retrieve detailed information about a specific claim.

#### Authentication Required
Yes - JWT Bearer token (user must own the claim)

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| id | integer | Claim ID |

#### Example Request

```bash
curl -X GET http://localhost:5000/api/claims/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Success Response (200 OK)

```json
{
  "id": 1,
  "claimNumber": "CLM-20241028-1234",
  "serviceDate": "2024-10-15T00:00:00Z",
  "submittedDate": "2024-10-16T09:00:00Z",
  "claimType": "Medical",
  "diagnosisCode": "J06.9",
  "procedureCode": "99213",
  "billedAmount": 250.00,
  "coveredAmount": 200.00,
  "patientResponsibility": 50.00,
  "status": "Paid",
  "statusReason": "Claim processed successfully",
  "processedDate": "2024-10-20T10:30:00Z",
  "provider": {
    "id": 1,
    "name": "Dr. Sarah Johnson",
    "specialty": "Family Medicine",
    "practiceName": "Seattle Family Health"
  }
}
```

#### Error Responses

**404 Not Found** - Claim doesn't exist
```json
{
  "message": "Claim not found"
}
```

**403 Forbidden** - User doesn't own the claim
```json
{
  "message": "Forbidden"
}
```

---

### GET /api/claims/recent

Retrieve recent claims for the authenticated user.

#### Authentication Required
Yes - JWT Bearer token

#### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| count | integer | No | 5 | Number of recent claims to retrieve |

#### Example Request

```bash
curl -X GET "http://localhost:5000/api/claims/recent?count=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Success Response (200 OK)

Returns an array of recent claims (same format as GET /api/claims), ordered by service date descending.

---

### POST /api/claims

Submit a new insurance claim.

#### Authentication Required
Yes - JWT Bearer token

#### Request Body

```json
{
  "providerId": 1,
  "serviceDate": "2024-10-28T00:00:00Z",
  "claimType": "Medical",
  "diagnosisCode": "J06.9",
  "procedureCode": "99213",
  "billedAmount": 250.00,
  "description": "Annual checkup"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| providerId | integer | No | ID of the healthcare provider (null if not applicable) |
| serviceDate | datetime | Yes | Date when service was provided |
| claimType | string | Yes | Type of claim (Medical, Dental, Vision, Pharmacy) |
| diagnosisCode | string | No | Medical diagnosis code (e.g., ICD-10) |
| procedureCode | string | No | Medical procedure code (e.g., CPT) |
| billedAmount | decimal | Yes | Total amount billed by provider |
| description | string | No | Additional claim description/notes |

#### Example Request

```bash
curl -X POST http://localhost:5000/api/claims \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "providerId": 1,
    "serviceDate": "2024-10-28T00:00:00Z",
    "claimType": "Medical",
    "diagnosisCode": "J06.9",
    "procedureCode": "99213",
    "billedAmount": 250.00,
    "description": "Annual checkup"
  }'
```

#### Success Response (200 OK)

```json
{
  "id": 42,
  "claimNumber": "CLM-20241028-5678",
  "serviceDate": "2024-10-28T00:00:00Z",
  "claimType": "Medical",
  "providerName": "Dr. Sarah Johnson",
  "billedAmount": 250.00,
  "coveredAmount": null,
  "patientResponsibility": null,
  "status": "Pending",
  "statusReason": "Annual checkup",
  "processedDate": null
}
```

#### Error Responses

**400 Bad Request** - Invalid claim data
```json
{
  "message": "Billed amount must be greater than 0"
}
```

**400 Bad Request** - Invalid claim type
```json
{
  "message": "Invalid claim type: InvalidType"
}
```

---

## Data Models

### ClaimDto

```typescript
interface ClaimDto {
  id: number;
  claimNumber: string;
  serviceDate: Date;
  claimType: string;  // "Medical" | "Dental" | "Vision" | "Pharmacy"
  providerName?: string;
  billedAmount: number;
  coveredAmount?: number;
  patientResponsibility?: number;
  status: string;  // "Pending" | "Approved" | "Paid" | "Denied" | "UnderReview"
  statusReason?: string;
  processedDate?: Date;
}
```

### ClaimDetailDto

Extends ClaimDto with additional fields:

```typescript
interface ClaimDetailDto extends ClaimDto {
  submittedDate: Date;
  diagnosisCode?: string;
  procedureCode?: string;
  provider?: ProviderSummaryDto;
}
```

### SubmitClaimRequest

```typescript
interface SubmitClaimRequest {
  providerId?: number;
  serviceDate: Date;
  claimType: string;  // "Medical" | "Dental" | "Vision" | "Pharmacy"
  diagnosisCode?: string;
  procedureCode?: string;
  billedAmount: number;
  description?: string;
}
```

### ProviderSummaryDto

```typescript
interface ProviderSummaryDto {
  id: number;
  name: string;
  specialty?: string;
  practiceName?: string;
}
```

## Claim Types

| Type | Description |
|------|-------------|
| Medical | General medical services, office visits, hospital care |
| Dental | Dental procedures, cleanings, oral surgery |
| Vision | Eye exams, glasses, contact lenses |
| Pharmacy | Prescription medications |

## Claim Status

| Status | Description |
|--------|-------------|
| Pending | Claim has been submitted and is awaiting initial review |
| UnderReview | Claim is being actively reviewed |
| Approved | Claim has been approved for payment |
| Paid | Payment has been processed |
| Denied | Claim has been denied |

## Business Logic

### Claim Number Generation

Claim numbers are automatically generated using the format:
```
CLM-YYYYMMDD-NNNN
```

Example: `CLM-20241028-1234`

Where:
- `CLM` - Claim prefix
- `YYYYMMDD` - Submission date
- `NNNN` - Random 4-digit number

### Claim Processing Workflow

```mermaid
stateDiagram-v2
    [*] --> Pending: Submit Claim
    Pending --> UnderReview: Begin Review
    UnderReview --> Approved: Approve
    UnderReview --> Denied: Deny
    Approved --> Paid: Process Payment
    Denied --> [*]
    Paid --> [*]
```

## Example Usage

### JavaScript/TypeScript

```typescript
// Get all user claims
async function getUserClaims(token: string): Promise<ClaimDto[]> {
  const response = await fetch('http://localhost:5000/api/claims', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch claims');
  }

  return response.json();
}

// Get claim details
async function getClaimDetails(claimId: number, token: string): Promise<ClaimDetailDto> {
  const response = await fetch(`http://localhost:5000/api/claims/${claimId}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Claim not found');
    }
    throw new Error('Failed to fetch claim details');
  }

  return response.json();
}

// Submit a new claim
async function submitClaim(
  claimData: SubmitClaimRequest,
  token: string
): Promise<ClaimDto> {
  const response = await fetch('http://localhost:5000/api/claims', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(claimData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to submit claim');
  }

  return response.json();
}
```

### React Component Example

```typescript
import { useState, useEffect } from 'react';

function ClaimsList() {
  const [claims, setClaims] = useState<ClaimDto[]>([]);
  const [loading, setLoading] = useState(true);
  const token = sessionStorage.getItem('authToken');

  useEffect(() => {
    async function loadClaims() {
      try {
        const data = await getUserClaims(token!);
        setClaims(data);
      } catch (error) {
        console.error('Failed to load claims:', error);
      } finally {
        setLoading(false);
      }
    }

    loadClaims();
  }, [token]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>My Claims</h2>
      {claims.map(claim => (
        <div key={claim.id}>
          <h3>{claim.claimNumber}</h3>
          <p>Status: {claim.status}</p>
          <p>Amount: ${claim.billedAmount.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}
```

## Testing

```bash
# Get all claims (authenticated)
curl -X GET http://localhost:5000/api/claims \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Get specific claim
curl -X GET http://localhost:5000/api/claims/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Submit new claim
curl -X POST http://localhost:5000/api/claims \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "providerId": 1,
    "serviceDate": "2024-10-28T00:00:00Z",
    "claimType": "Medical",
    "billedAmount": 150.00
  }'

# Get recent claims
curl -X GET "http://localhost:5000/api/claims/recent?count=5" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Related Documentation

- [API Overview](./API_OVERVIEW.md)
- [Authentication API](./AUTH_API.md)
- [Providers API](./PROVIDERS_API.md)
- [Analytics Service](../services/ANALYTICS_SERVICE.md)
