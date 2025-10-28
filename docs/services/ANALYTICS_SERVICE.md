# Analytics Service

The Analytics Service is a Python microservice that provides healthcare analytics, insights, and trends based on claims and provider data.

## Base URL

```
http://localhost:8001
```

Production: Configure based on your deployment

## Technology Stack

- **Framework**: Flask
- **Database**: MySQL (via mysql-connector-python)
- **Data Processing**: NumPy
- **CORS**: Enabled for all origins

## Endpoints

### GET /health

Health check endpoint to verify the service is running.

#### Authentication Required
No

#### Example Request

```bash
curl -X GET http://localhost:8001/health
```

#### Success Response (200 OK)

```json
{
  "status": "healthy",
  "service": "analytics",
  "timestamp": "2024-10-28T14:30:00.123456"
}
```

---

### GET /analytics/claims-summary

Get comprehensive claims analytics summary.

#### Authentication Required
No (consider adding authentication in production)

#### Example Request

```bash
curl -X GET http://localhost:8001/analytics/claims-summary
```

#### Success Response (200 OK)

```json
{
  "total_claims": 150,
  "claims_by_status": [
    {
      "status": "paid",
      "count": 100
    },
    {
      "status": "pending",
      "count": 30
    },
    {
      "status": "denied",
      "count": 20
    }
  ],
  "amounts": {
    "total_billed": 125000.00,
    "total_covered": 100000.00,
    "total_patient_responsibility": 25000.00
  },
  "monthly_trend": [
    {
      "month": "2024-01",
      "claim_count": 12,
      "total_amount": 9500.00
    },
    {
      "month": "2024-02",
      "claim_count": 15,
      "total_amount": 11200.00
    }
  ],
  "top_specialties": [
    {
      "specialty": "Family Medicine",
      "claim_count": 45,
      "avg_amount": 250.00
    },
    {
      "specialty": "Cardiology",
      "claim_count": 30,
      "avg_amount": 500.00
    }
  ],
  "generated_at": "2024-10-28T14:30:00.123456"
}
```

---

### GET /analytics/user-insights/{user_id}

Get personalized analytics insights for a specific user.

#### Authentication Required
No (consider adding authentication in production)

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| user_id | integer | User ID |

#### Example Request

```bash
curl -X GET http://localhost:8001/analytics/user-insights/1
```

#### Success Response (200 OK)

```json
{
  "user_id": 1,
  "summary": {
    "total_claims": 12,
    "total_billed": 3500.00,
    "total_covered": 2800.00,
    "total_out_of_pocket": 700.00,
    "avg_claim_amount": 291.67
  },
  "claims_by_type": [
    {
      "claim_type": "medical",
      "count": 8,
      "total_amount": 2400.00
    },
    {
      "claim_type": "dental",
      "count": 3,
      "total_amount": 900.00
    },
    {
      "claim_type": "vision",
      "count": 1,
      "total_amount": 200.00
    }
  ],
  "timeline": [
    {
      "month": "2024-01",
      "claim_count": 2,
      "total_amount": 500.00
    },
    {
      "month": "2024-02",
      "claim_count": 3,
      "total_amount": 750.00
    }
  ],
  "top_providers": [
    {
      "provider_name": "Dr. Sarah Johnson",
      "specialty": "Family Medicine",
      "visit_count": 5,
      "total_spent": 1250.00
    },
    {
      "provider_name": "Dr. Michael Chen",
      "specialty": "Dentistry",
      "visit_count": 3,
      "total_spent": 900.00
    }
  ],
  "generated_at": "2024-10-28T14:30:00.123456"
}
```

---

### GET /analytics/cost-trends

Get healthcare cost trends and future projections.

#### Authentication Required
No (consider adding authentication in production)

#### Example Request

```bash
curl -X GET http://localhost:8001/analytics/cost-trends
```

#### Success Response (200 OK)

```json
{
  "cost_trends": [
    {
      "month": "2024-01",
      "avg_cost": 275.50,
      "min_cost": 50.00,
      "max_cost": 1500.00,
      "claim_count": 45
    },
    {
      "month": "2024-02",
      "avg_cost": 285.00,
      "min_cost": 45.00,
      "max_cost": 1650.00,
      "claim_count": 52
    }
  ],
  "cost_by_specialty": [
    {
      "specialty": "Cardiology",
      "avg_cost": 650.00,
      "claim_count": 25
    },
    {
      "specialty": "Orthopedics",
      "avg_cost": 550.00,
      "claim_count": 18
    },
    {
      "specialty": "Family Medicine",
      "avg_cost": 200.00,
      "claim_count": 80
    }
  ],
  "predictions": [
    {
      "month": "2024-11",
      "predicted_avg_cost": 290.25
    },
    {
      "month": "2024-12",
      "predicted_avg_cost": 295.50
    }
  ],
  "generated_at": "2024-10-28T14:30:00.123456"
}
```

---

### GET /analytics/provider-performance

Get provider performance metrics and statistics.

#### Authentication Required
No (consider adding authentication in production)

#### Example Request

```bash
curl -X GET http://localhost:8001/analytics/provider-performance
```

#### Success Response (200 OK)

```json
{
  "providers": [
    {
      "provider_id": 1,
      "provider_name": "Dr. Sarah Johnson",
      "specialty": "Family Medicine",
      "rating": 4.8,
      "total_claims": 95,
      "total_patients": 45,
      "avg_claim_amount": 250.00,
      "paid_claims": 90,
      "denied_claims": 5,
      "approval_rate": 94.74
    },
    {
      "provider_id": 2,
      "provider_name": "Dr. Michael Chen",
      "specialty": "Cardiology",
      "rating": 4.9,
      "total_claims": 65,
      "total_patients": 35,
      "avg_claim_amount": 650.00,
      "paid_claims": 63,
      "denied_claims": 2,
      "approval_rate": 96.92
    }
  ],
  "top_performers": [
    {
      "provider_id": 2,
      "provider_name": "Dr. Michael Chen",
      "specialty": "Cardiology",
      "rating": 4.9,
      "total_claims": 65,
      "total_patients": 35,
      "avg_claim_amount": 650.00,
      "paid_claims": 63,
      "denied_claims": 2,
      "approval_rate": 96.92
    }
  ],
  "specialty_breakdown": [
    {
      "specialty": "Family Medicine",
      "total_claims": 180,
      "avg_amount": 245.50
    },
    {
      "specialty": "Cardiology",
      "total_claims": 95,
      "avg_amount": 625.00
    }
  ],
  "generated_at": "2024-10-28T14:30:00.123456"
}
```

---

## Error Responses

All endpoints return similar error responses:

**500 Internal Server Error** - Database connection failed
```json
{
  "error": "Database connection failed"
}
```

**500 Internal Server Error** - General error
```json
{
  "error": "Error message description"
}
```

**400 Bad Request** - Invalid parameters (when applicable)
```json
{
  "error": "user_id is required"
}
```

## Data Models

### ClaimsSummary

```typescript
interface ClaimsSummary {
  total_claims: number;
  claims_by_status: Array<{
    status: string;
    count: number;
  }>;
  amounts: {
    total_billed: number;
    total_covered: number;
    total_patient_responsibility: number;
  };
  monthly_trend: Array<{
    month: string;       // Format: "YYYY-MM"
    claim_count: number;
    total_amount: number;
  }>;
  top_specialties: Array<{
    specialty: string;
    claim_count: number;
    avg_amount: number;
  }>;
  generated_at: string;  // ISO 8601 timestamp
}
```

### UserInsights

```typescript
interface UserInsights {
  user_id: number;
  summary: {
    total_claims: number;
    total_billed: number;
    total_covered: number;
    total_out_of_pocket: number;
    avg_claim_amount: number;
  };
  claims_by_type: Array<{
    claim_type: string;
    count: number;
    total_amount: number;
  }>;
  timeline: Array<{
    month: string;
    claim_count: number;
    total_amount: number;
  }>;
  top_providers: Array<{
    provider_name: string;
    specialty: string;
    visit_count: number;
    total_spent: number;
  }>;
  generated_at: string;
}
```

## Example Usage

### JavaScript/TypeScript

```typescript
// Get claims summary
async function getClaimsSummary() {
  const response = await fetch('http://localhost:8001/analytics/claims-summary');
  
  if (!response.ok) {
    throw new Error('Failed to fetch claims summary');
  }
  
  return response.json();
}

// Get user insights
async function getUserInsights(userId: number) {
  const response = await fetch(
    `http://localhost:8001/analytics/user-insights/${userId}`
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch user insights');
  }
  
  return response.json();
}

// Get cost trends
async function getCostTrends() {
  const response = await fetch('http://localhost:8001/analytics/cost-trends');
  
  if (!response.ok) {
    throw new Error('Failed to fetch cost trends');
  }
  
  return response.json();
}

// Get provider performance
async function getProviderPerformance() {
  const response = await fetch(
    'http://localhost:8001/analytics/provider-performance'
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch provider performance');
  }
  
  return response.json();
}
```

### React Component Example

```typescript
import { useState, useEffect } from 'react';

function AnalyticsDashboard({ userId }: { userId: number }) {
  const [insights, setInsights] = useState<UserInsights | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, [userId]);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const data = await getUserInsights(userId);
      setInsights(data);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading insights...</div>;
  if (!insights) return <div>No insights available</div>;

  return (
    <div className="analytics-dashboard">
      <h2>Your Healthcare Insights</h2>
      
      <div className="summary-cards">
        <div className="card">
          <h3>Total Claims</h3>
          <p>{insights.summary.total_claims}</p>
        </div>
        <div className="card">
          <h3>Total Billed</h3>
          <p>${insights.summary.total_billed.toFixed(2)}</p>
        </div>
        <div className="card">
          <h3>Out of Pocket</h3>
          <p>${insights.summary.total_out_of_pocket.toFixed(2)}</p>
        </div>
      </div>

      <div className="timeline">
        <h3>Spending Timeline</h3>
        {/* Render chart or graph here */}
      </div>

      <div className="top-providers">
        <h3>Your Top Providers</h3>
        {insights.top_providers.map((provider, index) => (
          <div key={index}>
            <p>{provider.provider_name} - {provider.specialty}</p>
            <p>Visits: {provider.visit_count}</p>
            <p>Total: ${provider.total_spent.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Testing

```bash
# Health check
curl -X GET http://localhost:8001/health

# Get claims summary
curl -X GET http://localhost:8001/analytics/claims-summary

# Get user insights
curl -X GET http://localhost:8001/analytics/user-insights/1

# Get cost trends
curl -X GET http://localhost:8001/analytics/cost-trends

# Get provider performance
curl -X GET http://localhost:8001/analytics/provider-performance
```

## Database Connection

The service connects to MySQL using these configuration parameters:

```python
DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'database': 'monas_health_demo',
    'user': 'monas_health_user',
    'password': 'MonasHealth_User_2024!'
}
```

**Note**: In production, these should be environment variables.

## Performance Considerations

- Analytics queries can be expensive on large datasets
- Consider implementing caching for frequently accessed data
- Use database indexes on commonly queried fields
- Consider pre-computing analytics on a schedule
- Implement pagination for large result sets

## Security Considerations

**Current Status**: No authentication required

**Production Recommendations**:
- Add JWT authentication
- Implement rate limiting
- Add API key authentication for service-to-service calls
- Validate and sanitize all inputs
- Use environment variables for database credentials
- Implement HTTPS/TLS

## Future Enhancements

- Add date range filtering for all endpoints
- Implement caching layer (Redis)
- Add real-time analytics using websockets
- Add export functionality (CSV, PDF)
- Add customizable dashboards
- Add anomaly detection
- Add comparative analytics (user vs. average)
- Add predictive analytics

## Related Documentation

- [ML Predictions Service](./ML_PREDICTIONS_SERVICE.md)
- [Claims API](../api/CLAIMS_API.md)
- [System Architecture](../architecture/SYSTEM_ARCHITECTURE.md)
