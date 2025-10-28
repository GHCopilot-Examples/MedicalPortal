# ML Predictions Service

The ML Predictions Service is a Python microservice that provides machine learning-based predictions for healthcare costs and risk assessments.

## Base URL

```
http://localhost:8002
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
curl -X GET http://localhost:8002/health
```

#### Success Response (200 OK)

```json
{
  "status": "healthy",
  "service": "ml-predictions",
  "timestamp": "2024-10-28T14:30:00.123456"
}
```

---

### POST /predictions/risk-assessment

Assess health risk based on a user's claim history.

#### Authentication Required
No (consider adding authentication in production)

#### Request Body

```json
{
  "user_id": 1
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| user_id | integer | Yes | ID of the user to assess |

#### Example Request

```bash
curl -X POST http://localhost:8002/predictions/risk-assessment \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1}'
```

#### Success Response (200 OK)

```json
{
  "user_id": 1,
  "risk_score": 55,
  "risk_level": "High",
  "risk_factors": [
    "High claim frequency",
    "High average claim amount",
    "High total healthcare spending"
  ],
  "claim_stats": {
    "total_claims": 15,
    "total_spent": 6500.00,
    "avg_claim_amount": 433.33
  },
  "generated_at": "2024-10-28T14:30:00.123456"
}
```

#### Error Responses

**400 Bad Request** - Missing user_id
```json
{
  "error": "user_id is required"
}
```

**500 Internal Server Error** - Database connection failed
```json
{
  "error": "Database connection failed"
}
```

---

### POST /predictions/cost-forecast

Forecast future healthcare costs for a user based on historical data.

#### Authentication Required
No (consider adding authentication in production)

#### Request Body

```json
{
  "user_id": 1,
  "months": 6
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| user_id | integer | Yes | - | ID of the user |
| months | integer | No | 6 | Number of months to forecast |

#### Example Request

```bash
curl -X POST http://localhost:8002/predictions/cost-forecast \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "months": 6}'
```

#### Success Response (200 OK)

```json
{
  "user_id": 1,
  "forecasts": [
    {
      "month_ahead": 1,
      "predicted_cost": 285.50
    },
    {
      "month_ahead": 2,
      "predicted_cost": 295.75
    },
    {
      "month_ahead": 3,
      "predicted_cost": 306.00
    },
    {
      "month_ahead": 4,
      "predicted_cost": 316.25
    },
    {
      "month_ahead": 5,
      "predicted_cost": 326.50
    },
    {
      "month_ahead": 6,
      "predicted_cost": 336.75
    }
  ],
  "historical_months": 12,
  "generated_at": "2024-10-28T14:30:00.123456"
}
```

If no historical data is available:

```json
{
  "user_id": 1,
  "forecasts": [
    {
      "month_ahead": 1,
      "predicted_cost": 0.0
    }
  ],
  "historical_months": 0,
  "generated_at": "2024-10-28T14:30:00.123456"
}
```

#### Error Responses

**400 Bad Request** - Missing user_id
```json
{
  "error": "user_id is required"
}
```

**500 Internal Server Error** - General error
```json
{
  "error": "Error message description"
}
```

---

## Data Models

### RiskAssessmentRequest

```typescript
interface RiskAssessmentRequest {
  user_id: number;
}
```

### RiskAssessmentResponse

```typescript
interface RiskAssessmentResponse {
  user_id: number;
  risk_score: number;           // 0-100
  risk_level: string;            // "Low" | "Medium" | "High"
  risk_factors: string[];
  claim_stats: {
    total_claims: number;
    total_spent: number;
    avg_claim_amount: number;
  };
  generated_at: string;          // ISO 8601 timestamp
}
```

### CostForecastRequest

```typescript
interface CostForecastRequest {
  user_id: number;
  months?: number;               // Default: 6
}
```

### CostForecastResponse

```typescript
interface CostForecastResponse {
  user_id: number;
  forecasts: Array<{
    month_ahead: number;
    predicted_cost: number;
  }>;
  historical_months: number;
  generated_at: string;
}
```

## Prediction Algorithms

### Risk Assessment Algorithm

The risk assessment uses a simple scoring system based on claim history:

1. **High Claim Frequency** (+30 points)
   - Triggered when total claims > 10

2. **High Average Claim Amount** (+25 points)
   - Triggered when average claim > $500

3. **High Total Healthcare Spending** (+20 points)
   - Triggered when total spending > $5,000

**Risk Levels**:
- **Low**: Risk score < 30
- **Medium**: Risk score >= 30 and < 50
- **High**: Risk score >= 50

### Cost Forecasting Algorithm

The cost forecast uses a simple linear trend prediction:

1. Calculate average monthly cost from historical data (last 12 months)
2. Calculate trend (difference between last month and first month / number of months)
3. Project future costs by applying the trend to each forecast month
4. Ensure predictions are non-negative

**Formula**:
```
predicted_cost = avg_cost + (trend × months_ahead)
```

**Note**: This is a simplified algorithm. Production systems should use more sophisticated models like:
- ARIMA (AutoRegressive Integrated Moving Average)
- Prophet (Facebook's forecasting library)
- Random Forest Regression
- LSTM Neural Networks

## Example Usage

### JavaScript/TypeScript

```typescript
// Risk assessment
async function getRiskAssessment(userId: number) {
  const response = await fetch(
    'http://localhost:8002/predictions/risk-assessment',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: userId }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Risk assessment failed');
  }

  return response.json();
}

// Cost forecast
async function getCostForecast(userId: number, months: number = 6) {
  const response = await fetch(
    'http://localhost:8002/predictions/cost-forecast',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: userId, months }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Cost forecast failed');
  }

  return response.json();
}
```

### React Component Example

```typescript
import { useState, useEffect } from 'react';

function RiskAssessmentCard({ userId }: { userId: number }) {
  const [assessment, setAssessment] = useState<RiskAssessmentResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssessment();
  }, [userId]);

  const loadAssessment = async () => {
    try {
      setLoading(true);
      const data = await getRiskAssessment(userId);
      setAssessment(data);
    } catch (error) {
      console.error('Failed to load risk assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading risk assessment...</div>;
  if (!assessment) return <div>No assessment available</div>;

  // Determine color based on risk level
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'green';
      case 'Medium': return 'orange';
      case 'High': return 'red';
      default: return 'gray';
    }
  };

  return (
    <div className="risk-assessment-card">
      <h3>Health Risk Assessment</h3>
      
      <div 
        className="risk-indicator"
        style={{ backgroundColor: getRiskColor(assessment.risk_level) }}
      >
        <p className="risk-level">{assessment.risk_level} Risk</p>
        <p className="risk-score">Score: {assessment.risk_score}/100</p>
      </div>

      {assessment.risk_factors.length > 0 && (
        <div className="risk-factors">
          <h4>Risk Factors:</h4>
          <ul>
            {assessment.risk_factors.map((factor, index) => (
              <li key={index}>{factor}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="claim-stats">
        <h4>Claim Statistics:</h4>
        <p>Total Claims: {assessment.claim_stats.total_claims}</p>
        <p>Total Spent: ${assessment.claim_stats.total_spent.toFixed(2)}</p>
        <p>Average Amount: ${assessment.claim_stats.avg_claim_amount.toFixed(2)}</p>
      </div>
    </div>
  );
}

function CostForecastChart({ userId }: { userId: number }) {
  const [forecast, setForecast] = useState<CostForecastResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadForecast();
  }, [userId]);

  const loadForecast = async () => {
    try {
      setLoading(true);
      const data = await getCostForecast(userId, 6);
      setForecast(data);
    } catch (error) {
      console.error('Failed to load cost forecast:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading forecast...</div>;
  if (!forecast) return <div>No forecast available</div>;

  return (
    <div className="cost-forecast">
      <h3>6-Month Cost Forecast</h3>
      
      {forecast.historical_months > 0 ? (
        <div className="forecast-data">
          <p>Based on {forecast.historical_months} months of historical data</p>
          
          <div className="forecast-chart">
            {forecast.forecasts.map((month, index) => (
              <div key={index} className="forecast-bar">
                <div className="bar-value">
                  ${month.predicted_cost.toFixed(2)}
                </div>
                <div className="bar-label">
                  Month {month.month_ahead}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p>Insufficient historical data for prediction</p>
      )}
    </div>
  );
}
```

## Testing

```bash
# Health check
curl -X GET http://localhost:8002/health

# Risk assessment
curl -X POST http://localhost:8002/predictions/risk-assessment \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1}'

# Cost forecast (default 6 months)
curl -X POST http://localhost:8002/predictions/cost-forecast \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1}'

# Cost forecast (custom months)
curl -X POST http://localhost:8002/predictions/cost-forecast \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "months": 12}'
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

## Model Improvements

The current implementation uses simple algorithms. For production systems, consider:

### Risk Assessment Improvements
- Incorporate age, gender, and medical history
- Use logistic regression or classification models
- Include chronic condition indicators
- Factor in medication usage
- Consider family history
- Use actuarial tables

### Cost Forecasting Improvements
- Use ARIMA or Prophet for time series forecasting
- Implement ensemble methods
- Account for seasonality
- Include inflation adjustments
- Factor in plan changes
- Consider demographic trends

### Machine Learning Models
Consider implementing these advanced models:

1. **Gradient Boosting (XGBoost, LightGBM)**
   - For risk prediction
   - For cost estimation

2. **Random Forest**
   - For classification (risk levels)
   - For regression (cost prediction)

3. **Neural Networks**
   - LSTM for time series prediction
   - Deep learning for complex patterns

4. **Survival Analysis**
   - For predicting time to next claim
   - For estimating lifetime costs

## Performance Considerations

- ML predictions can be computationally intensive
- Consider caching predictions for a time period
- Use async processing for heavy computations
- Implement model versioning
- Monitor model performance and accuracy
- Retrain models periodically with new data

## Security Considerations

**Current Status**: No authentication required

**Production Recommendations**:
- Add JWT authentication
- Implement rate limiting
- Add API key authentication
- Validate and sanitize all inputs
- Use environment variables for credentials
- Implement HTTPS/TLS
- Add input validation for user_id
- Prevent unauthorized access to user data

## Future Enhancements

- Add more sophisticated ML models
- Implement model training pipelines
- Add feature importance analysis
- Implement A/B testing for models
- Add explainable AI (SHAP values)
- Add confidence intervals for predictions
- Implement online learning
- Add anomaly detection
- Add personalized recommendations
- Add preventive care suggestions
- Implement model monitoring and drift detection

## Related Documentation

- [Analytics Service](./ANALYTICS_SERVICE.md)
- [Claims API](../api/CLAIMS_API.md)
- [System Architecture](../architecture/SYSTEM_ARCHITECTURE.md)
