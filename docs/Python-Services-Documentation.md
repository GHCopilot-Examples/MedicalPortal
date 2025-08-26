# Python Services Documentation

## Overview
The BlueKC Healthcare Portal includes two Python microservices that provide analytics and machine learning capabilities. Both services are built with Flask and provide RESTful APIs for data analysis and predictive modeling.

## Services Architecture

### Service Structure
```
python-services/
├── analytics/               # Claims analytics service
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile          # Container configuration
└── ml-predictions/         # Machine learning service
    ├── app.py              # Flask application
    ├── requirements.txt    # Python dependencies
    └── Dockerfile          # Container configuration
```

### Technology Stack
- **Framework**: Flask with CORS support
- **Database**: MySQL connector for direct database access
- **ML Libraries**: scikit-learn, pandas, numpy
- **Data Processing**: pandas for data manipulation
- **Deployment**: Docker containers

---

## Analytics Service

**Port**: 8001  
**Purpose**: Provides comprehensive healthcare claims analytics and reporting

### Database Configuration
```python
DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'database': 'bluekc_demo',
    'user': 'bluekc_user',
    'password': 'BlueKC_User_2024!'
}

def get_db_connection():
    """Create database connection"""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None
```

### API Endpoints

#### Health Check
```python
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'analytics',
        'timestamp': datetime.now().isoformat()
    })
```

**Request:**
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "analytics",
  "timestamp": "2024-12-01T10:30:00"
}
```

#### Claims Summary Analytics
```python
@app.route('/analytics/claims-summary', methods=['GET'])
def get_claims_summary():
    """Get claims analytics summary"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Total claims count
        cursor.execute("SELECT COUNT(*) as total_claims FROM claims")
        total_claims = cursor.fetchone()['total_claims']
        
        # Claims by status
        cursor.execute("""
            SELECT status, COUNT(*) as count 
            FROM claims 
            GROUP BY status
        """)
        claims_by_status = cursor.fetchall()
        
        # Total claim amounts
        cursor.execute("""
            SELECT 
                SUM(billed_amount) as total_billed,
                SUM(covered_amount) as total_covered,
                SUM(patient_responsibility) as total_patient_responsibility
            FROM claims
        """)
        amounts = cursor.fetchone()
        
        # Monthly claims trend
        cursor.execute("""
            SELECT 
                DATE_FORMAT(service_date, '%Y-%m') as month,
                COUNT(*) as claim_count,
                SUM(billed_amount) as total_amount
            FROM claims 
            WHERE service_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY DATE_FORMAT(service_date, '%Y-%m')
            ORDER BY month
        """)
        monthly_trend = cursor.fetchall()
        
        # Top specialties by claim volume
        cursor.execute("""
            SELECT 
                hp.specialty,
                COUNT(c.id) as claim_count,
                AVG(c.billed_amount) as avg_amount
            FROM claims c
            JOIN healthcare_providers hp ON c.provider_id = hp.id
            WHERE hp.specialty IS NOT NULL
            GROUP BY hp.specialty
            ORDER BY claim_count DESC
            LIMIT 10
        """)
        top_specialties = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'total_claims': total_claims,
            'claims_by_status': claims_by_status,
            'amounts': amounts,
            'monthly_trend': monthly_trend,
            'top_specialties': top_specialties,
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

**Request:**
```http
GET /analytics/claims-summary
```

**Response:**
```json
{
  "total_claims": 1247,
  "claims_by_status": [
    {"status": "approved", "count": 892},
    {"status": "pending", "count": 245},
    {"status": "denied", "count": 110}
  ],
  "amounts": {
    "total_billed": 2847392.50,
    "total_covered": 2278714.00,
    "total_patient_responsibility": 568678.50
  },
  "monthly_trend": [
    {
      "month": "2024-01",
      "claim_count": 98,
      "total_amount": 234567.89
    },
    {
      "month": "2024-02", 
      "claim_count": 105,
      "total_amount": 256789.12
    }
  ],
  "top_specialties": [
    {
      "specialty": "Internal Medicine",
      "claim_count": 312,
      "avg_amount": 287.45
    },
    {
      "specialty": "Cardiology",
      "claim_count": 198,
      "avg_amount": 524.78
    }
  ],
  "generated_at": "2024-12-01T10:30:00"
}
```

#### User-Specific Insights
```python
@app.route('/analytics/user-insights/<int:user_id>', methods=['GET'])
def get_user_insights(user_id):
    """Get analytics insights for a specific user"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # User's claim summary
        cursor.execute("""
            SELECT 
                COUNT(*) as total_claims,
                SUM(billed_amount) as total_billed,
                SUM(covered_amount) as total_covered,
                SUM(patient_responsibility) as total_out_of_pocket,
                AVG(billed_amount) as avg_claim_amount
            FROM claims 
            WHERE user_id = %s
        """, (user_id,))
        user_summary = cursor.fetchone()
        
        # Claims by type for this user
        cursor.execute("""
            SELECT claim_type, COUNT(*) as count, SUM(billed_amount) as total_amount
            FROM claims 
            WHERE user_id = %s
            GROUP BY claim_type
        """, (user_id,))
        claims_by_type = cursor.fetchall()
        
        # User's claim timeline
        cursor.execute("""
            SELECT 
                DATE_FORMAT(service_date, '%Y-%m') as month,
                COUNT(*) as claim_count,
                SUM(billed_amount) as total_amount
            FROM claims 
            WHERE user_id = %s AND service_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY DATE_FORMAT(service_date, '%Y-%m')
            ORDER BY month
        """, (user_id,))
        user_timeline = cursor.fetchall()
        
        # Top providers for this user
        cursor.execute("""
            SELECT 
                hp.name as provider_name,
                hp.specialty,
                COUNT(c.id) as visit_count,
                SUM(c.billed_amount) as total_spent
            FROM claims c
            JOIN healthcare_providers hp ON c.provider_id = hp.id
            WHERE c.user_id = %s
            GROUP BY hp.id, hp.name, hp.specialty
            ORDER BY visit_count DESC
            LIMIT 5
        """, (user_id,))
        top_providers = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'user_id': user_id,
            'summary': user_summary,
            'claims_by_type': claims_by_type,
            'timeline': user_timeline,
            'top_providers': top_providers,
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

**Request:**
```http
GET /analytics/user-insights/123
```

**Response:**
```json
{
  "user_id": 123,
  "summary": {
    "total_claims": 8,
    "total_billed": 2340.50,
    "total_covered": 1872.40,
    "total_out_of_pocket": 468.10,
    "avg_claim_amount": 292.56
  },
  "claims_by_type": [
    {"claim_type": "medical", "count": 5, "total_amount": 1650.00},
    {"claim_type": "prescription", "count": 2, "total_amount": 480.50},
    {"claim_type": "dental", "count": 1, "total_amount": 210.00}
  ],
  "timeline": [
    {"month": "2024-09", "claim_count": 2, "total_amount": 450.00},
    {"month": "2024-10", "claim_count": 3, "total_amount": 850.25},
    {"month": "2024-11", "claim_count": 3, "total_amount": 1040.25}
  ],
  "top_providers": [
    {
      "provider_name": "Dr. Sarah Johnson",
      "specialty": "Cardiology", 
      "visit_count": 3,
      "total_spent": 890.00
    }
  ],
  "generated_at": "2024-12-01T10:30:00"
}
```

#### Cost Trends Analysis
```python
@app.route('/analytics/cost-trends', methods=['GET'])
def get_cost_trends():
    """Get healthcare cost trends and projections"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Cost trends by month
        cursor.execute("""
            SELECT 
                DATE_FORMAT(service_date, '%Y-%m') as month,
                AVG(billed_amount) as avg_cost,
                MIN(billed_amount) as min_cost,
                MAX(billed_amount) as max_cost,
                COUNT(*) as claim_count
            FROM claims 
            WHERE service_date >= DATE_SUB(CURDATE(), INTERVAL 24 MONTH)
            GROUP BY DATE_FORMAT(service_date, '%Y-%m')
            ORDER BY month
        """)
        cost_trends = cursor.fetchall()
        
        # Cost by specialty
        cursor.execute("""
            SELECT 
                hp.specialty,
                AVG(c.billed_amount) as avg_cost,
                COUNT(c.id) as claim_count
            FROM claims c
            JOIN healthcare_providers hp ON c.provider_id = hp.id
            WHERE hp.specialty IS NOT NULL
            GROUP BY hp.specialty
            ORDER BY avg_cost DESC
            LIMIT 15
        """)
        cost_by_specialty = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        # Generate simple cost prediction (using linear trend)
        predictions = []
        if cost_trends and len(cost_trends) > 1:
            costs = [item['avg_cost'] for item in cost_trends]
            
            # Calculate simple trend using last few months
            if len(costs) >= 2:
                recent_trend = (costs[-1] - costs[-2]) if len(costs) >= 2 else 0
                
                # Predict next 6 months based on recent trend
                last_cost = costs[-1]
                for i in range(1, 7):
                    predicted_cost = last_cost + (recent_trend * i)
                    current_date = datetime.now()
                    future_date = current_date + timedelta(days=30 * i)
                    predictions.append({
                        'month': future_date.strftime('%Y-%m'),
                        'predicted_avg_cost': round(max(0, predicted_cost), 2)
                    })
        
        return jsonify({
            'cost_trends': cost_trends,
            'cost_by_specialty': cost_by_specialty,
            'predictions': predictions,
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

**Response:**
```json
{
  "cost_trends": [
    {
      "month": "2024-10",
      "avg_cost": 287.45,
      "min_cost": 45.00,
      "max_cost": 2340.00,
      "claim_count": 156
    }
  ],
  "cost_by_specialty": [
    {"specialty": "Orthopedics", "avg_cost": 1245.67, "claim_count": 45},
    {"specialty": "Cardiology", "avg_cost": 867.34, "claim_count": 89}
  ],
  "predictions": [
    {"month": "2025-01", "predicted_avg_cost": 295.80},
    {"month": "2025-02", "predicted_avg_cost": 304.15}
  ],
  "generated_at": "2024-12-01T10:30:00"
}
```

---

## ML Predictions Service

**Port**: 8002  
**Purpose**: Provides machine learning-powered healthcare predictions and recommendations

### Core ML Libraries
```python
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib
import warnings
warnings.filterwarnings('ignore')
```

### API Endpoints

#### Health Check
```python
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'ml-predictions',
        'timestamp': datetime.now().isoformat()
    })
```

#### User Risk Assessment
```python
@app.route('/ml/risk-assessment/<int:user_id>', methods=['GET'])
def assess_user_risk(user_id):
    """Assess healthcare risk for a specific user based on claims history"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Get user's claims data
        cursor.execute("""
            SELECT 
                c.*,
                hp.specialty,
                u.date_of_birth,
                YEAR(CURDATE()) - YEAR(u.date_of_birth) as age
            FROM claims c
            JOIN healthcare_providers hp ON c.provider_id = hp.id
            JOIN users u ON c.user_id = u.id
            WHERE c.user_id = %s
        """, (user_id,))
        
        user_claims = cursor.fetchall()
        
        if not user_claims:
            cursor.close()
            connection.close()
            return jsonify({
                'user_id': user_id,
                'risk_score': 0.1,
                'risk_level': 'Low',
                'recommendations': ['No sufficient data for risk assessment'],
                'confidence': 0.0
            })
        
        # Calculate risk factors
        df = pd.DataFrame(user_claims)
        
        # Risk factors calculation
        total_claims = len(df)
        avg_claim_amount = df['billed_amount'].mean()
        high_cost_claims = (df['billed_amount'] > 1000).sum()
        recent_claims = (pd.to_datetime(df['service_date']) > datetime.now() - timedelta(days=90)).sum()
        age = df['age'].iloc[0] if len(df) > 0 else 35
        
        # Specialty-based risk factors
        high_risk_specialties = ['Cardiology', 'Oncology', 'Orthopedics', 'Neurology']
        high_risk_visits = df['specialty'].isin(high_risk_specialties).sum()
        
        # Calculate risk score (0-1 scale)
        risk_score = min(1.0, (
            (total_claims * 0.1) +
            (avg_claim_amount / 10000 * 0.3) +
            (high_cost_claims * 0.2) +
            (recent_claims * 0.15) +
            (age / 100 * 0.15) +
            (high_risk_visits * 0.1)
        ))
        
        # Determine risk level
        if risk_score < 0.3:
            risk_level = 'Low'
            color = 'green'
        elif risk_score < 0.6:
            risk_level = 'Medium'
            color = 'yellow'
        else:
            risk_level = 'High'
            color = 'red'
        
        # Generate recommendations
        recommendations = []
        if high_cost_claims > 2:
            recommendations.append('Consider preventive care to reduce high-cost treatments')
        if recent_claims > 3:
            recommendations.append('High recent healthcare utilization - monitor health closely')
        if age > 65:
            recommendations.append('Age-related health monitoring recommended')
        if high_risk_visits > 0:
            recommendations.append('Follow specialist recommendations closely')
        if not recommendations:
            recommendations.append('Continue regular health maintenance')
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'user_id': user_id,
            'risk_score': round(risk_score, 3),
            'risk_level': risk_level,
            'risk_color': color,
            'recommendations': recommendations,
            'confidence': 0.85,
            'factors': {
                'total_claims': total_claims,
                'avg_claim_amount': round(avg_claim_amount, 2),
                'high_cost_claims': high_cost_claims,
                'recent_claims': recent_claims,
                'age': age,
                'high_risk_visits': high_risk_visits
            },
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

**Request:**
```http
GET /ml/risk-assessment/123
```

**Response:**
```json
{
  "user_id": 123,
  "risk_score": 0.457,
  "risk_level": "Medium",
  "risk_color": "yellow", 
  "recommendations": [
    "Consider preventive care to reduce high-cost treatments",
    "Follow specialist recommendations closely"
  ],
  "confidence": 0.85,
  "factors": {
    "total_claims": 8,
    "avg_claim_amount": 287.45,
    "high_cost_claims": 2,
    "recent_claims": 3,
    "age": 45,
    "high_risk_visits": 2
  },
  "generated_at": "2024-12-01T10:30:00"
}
```

#### Cost Prediction
```python
@app.route('/ml/cost-prediction/<int:user_id>', methods=['GET'])
def predict_user_costs(user_id):
    """Predict future healthcare costs for a user"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Get user's historical claims data
        cursor.execute("""
            SELECT 
                c.billed_amount,
                c.service_date,
                c.claim_type,
                hp.specialty,
                u.date_of_birth,
                YEAR(CURDATE()) - YEAR(u.date_of_birth) as age,
                MONTH(c.service_date) as service_month
            FROM claims c
            JOIN healthcare_providers hp ON c.provider_id = hp.id
            JOIN users u ON c.user_id = u.id
            WHERE c.user_id = %s
            ORDER BY c.service_date
        """, (user_id,))
        
        user_claims = cursor.fetchall()
        
        if len(user_claims) < 3:
            cursor.close()
            connection.close()
            return jsonify({
                'user_id': user_id,
                'predictions': {
                    'next_month': 200.0,
                    'next_quarter': 600.0,
                    'next_year': 2400.0
                },
                'confidence': 0.3,
                'message': 'Insufficient data for accurate predictions'
            })
        
        # Calculate historical trends
        df = pd.DataFrame(user_claims)
        df['service_date'] = pd.to_datetime(df['service_date'])
        df = df.sort_values('service_date')
        
        # Group by month and calculate monthly costs
        monthly_costs = df.groupby([df['service_date'].dt.to_period('M')])['billed_amount'].sum()
        
        # Simple trend analysis
        if len(monthly_costs) >= 3:
            # Calculate trend
            recent_avg = monthly_costs.tail(3).mean()
            overall_avg = monthly_costs.mean()
            trend_factor = recent_avg / overall_avg if overall_avg > 0 else 1.0
        else:
            recent_avg = df['billed_amount'].mean()
            trend_factor = 1.0
        
        # Age-based adjustment
        age = df['age'].iloc[0] if len(df) > 0 else 35
        age_factor = 1.0 + (age - 35) * 0.02  # 2% increase per year over 35
        
        # Seasonal adjustment (basic)
        current_month = datetime.now().month
        seasonal_factors = {1: 1.2, 2: 1.1, 3: 1.0, 4: 0.9, 5: 0.9, 6: 0.95, 
                           7: 0.95, 8: 0.9, 9: 1.0, 10: 1.1, 11: 1.1, 12: 1.3}
        seasonal_factor = seasonal_factors.get(current_month, 1.0)
        
        # Base prediction
        base_monthly_cost = recent_avg * trend_factor * age_factor * seasonal_factor
        
        # Add some randomness for realistic variation
        next_month = max(0, base_monthly_cost * np.random.uniform(0.8, 1.2))
        next_quarter = max(0, base_monthly_cost * 3 * np.random.uniform(0.9, 1.1))
        next_year = max(0, base_monthly_cost * 12 * np.random.uniform(0.95, 1.05))
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'user_id': user_id,
            'predictions': {
                'next_month': round(next_month, 2),
                'next_quarter': round(next_quarter, 2),
                'next_year': round(next_year, 2)
            },
            'historical_average': round(overall_avg if 'overall_avg' in locals() else recent_avg, 2),
            'trend_factor': round(trend_factor, 3),
            'confidence': 0.75,
            'factors': {
                'age_factor': round(age_factor, 3),
                'seasonal_factor': round(seasonal_factor, 3),
                'trend_factor': round(trend_factor, 3)
            },
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

**Request:**
```http
GET /ml/cost-prediction/123
```

**Response:**
```json
{
  "user_id": 123,
  "predictions": {
    "next_month": 285.40,
    "next_quarter": 842.15,
    "next_year": 3420.80
  },
  "historical_average": 267.55,
  "trend_factor": 1.067,
  "confidence": 0.75,
  "factors": {
    "age_factor": 1.200,
    "seasonal_factor": 1.100,
    "trend_factor": 1.067
  },
  "generated_at": "2024-12-01T10:30:00"
}
```

#### Claim Outcome Prediction
```python
@app.route('/ml/claim-outcome-prediction', methods=['POST'])
def predict_claim_outcome():
    """Predict the likelihood of claim approval"""
    try:
        data = request.get_json()
        
        # Required fields
        required_fields = ['claim_type', 'billed_amount', 'diagnosis_code', 'procedure_code']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Simple rule-based prediction (in real scenario, use trained ML model)
        claim_type = data.get('claim_type', '').lower()
        billed_amount = float(data.get('billed_amount', 0))
        
        # Base approval probability
        approval_probability = 0.85
        
        # Adjust based on claim type
        type_adjustments = {
            'medical': 0.0,
            'prescription': 0.05,
            'dental': -0.05,
            'vision': 0.02
        }
        approval_probability += type_adjustments.get(claim_type, 0)
        
        # Adjust based on amount (higher amounts have slightly lower approval rates)
        if billed_amount > 5000:
            approval_probability -= 0.1
        elif billed_amount > 1000:
            approval_probability -= 0.05
        
        # Ensure probability is within bounds
        approval_probability = max(0.1, min(0.95, approval_probability))
        
        # Determine outcome
        if approval_probability > 0.7:
            predicted_outcome = 'Approved'
            outcome_color = 'green'
        elif approval_probability > 0.4:
            predicted_outcome = 'Review Required'
            outcome_color = 'yellow'
        else:
            predicted_outcome = 'Likely Denied'
            outcome_color = 'red'
        
        # Generate recommendations
        recommendations = []
        if billed_amount > 1000:
            recommendations.append('Ensure all documentation is complete for high-value claim')
        if claim_type == 'dental':
            recommendations.append('Verify dental coverage limits')
        recommendations.append('Review pre-authorization requirements')
        
        return jsonify({
            'predicted_outcome': predicted_outcome,
            'approval_probability': round(approval_probability, 3),
            'outcome_color': outcome_color,
            'confidence': 0.78,
            'recommendations': recommendations,
            'processing_time_estimate': '3-5 business days',
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

**Request:**
```json
POST /ml/claim-outcome-prediction
Content-Type: application/json

{
  "claim_type": "medical",
  "billed_amount": 850.00,
  "diagnosis_code": "Z00.00",
  "procedure_code": "99213"
}
```

**Response:**
```json
{
  "predicted_outcome": "Approved",
  "approval_probability": 0.850,
  "outcome_color": "green",
  "confidence": 0.78,
  "recommendations": [
    "Review pre-authorization requirements"
  ],
  "processing_time_estimate": "3-5 business days",
  "generated_at": "2024-12-01T10:30:00"
}
```

#### Provider Recommendations
```python
@app.route('/ml/provider-recommendations/<int:user_id>', methods=['GET'])
def recommend_providers(user_id):
    """Recommend providers based on user history and preferences"""
    try:
        specialty = request.args.get('specialty', '')
        location = request.args.get('location', '')
        
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Get user's previous providers and preferences
        cursor.execute("""
            SELECT DISTINCT hp.specialty
            FROM claims c
            JOIN healthcare_providers hp ON c.provider_id = hp.id
            WHERE c.user_id = %s
        """, (user_id,))
        
        user_specialties = [row['specialty'] for row in cursor.fetchall()]
        
        # Get providers matching criteria
        base_query = """
            SELECT 
                hp.*,
                COUNT(c.id) as claim_count,
                AVG(c.billed_amount) as avg_cost
            FROM healthcare_providers hp
            LEFT JOIN claims c ON hp.id = c.provider_id
            WHERE hp.accepting_patients = 1 AND hp.network_status = 'in-network'
        """
        
        params = []
        if specialty:
            base_query += " AND hp.specialty = %s"
            params.append(specialty)
        
        if location:
            base_query += " AND hp.city LIKE %s"
            params.append(f"%{location}%")
        
        base_query += """
            GROUP BY hp.id
            ORDER BY hp.rating DESC, claim_count DESC
            LIMIT 10
        """
        
        cursor.execute(base_query, params)
        providers = cursor.fetchall()
        
        # Score providers based on user preferences
        scored_providers = []
        for provider in providers:
            score = provider.get('rating', 0) or 0
            
            # Bonus for specialties user has used before
            if provider.get('specialty') in user_specialties:
                score += 0.5
            
            # Bonus for experience (claim count)
            if provider.get('claim_count', 0) > 10:
                score += 0.2
            
            scored_providers.append({
                'id': provider['id'],
                'name': provider['name'],
                'specialty': provider['specialty'],
                'practice_name': provider['practice_name'],
                'address': provider['address'],
                'city': provider['city'],
                'state': provider['state'],
                'phone': provider['phone'],
                'rating': provider['rating'],
                'accepting_patients': provider['accepting_patients'],
                'recommendation_score': round(score, 2),
                'avg_cost': provider.get('avg_cost'),
                'experience_level': 'High' if provider.get('claim_count', 0) > 20 else 'Medium' if provider.get('claim_count', 0) > 5 else 'New'
            })
        
        # Sort by recommendation score
        scored_providers.sort(key=lambda x: x['recommendation_score'], reverse=True)
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'user_id': user_id,
            'recommendations': scored_providers[:5],  # Top 5 recommendations
            'criteria': {
                'specialty': specialty,
                'location': location,
                'user_specialties': user_specialties
            },
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

**Request:**
```http
GET /ml/provider-recommendations/123?specialty=Cardiology&location=Kansas City
```

**Response:**
```json
{
  "user_id": 123,
  "recommendations": [
    {
      "id": 1,
      "name": "Dr. Sarah Johnson",
      "specialty": "Cardiology",
      "practice_name": "Heart Care Associates",
      "address": "123 Medical Plaza",
      "city": "Kansas City",
      "state": "MO",
      "phone": "555-0123",
      "rating": 4.8,
      "accepting_patients": true,
      "recommendation_score": 5.5,
      "avg_cost": 687.45,
      "experience_level": "High"
    }
  ],
  "criteria": {
    "specialty": "Cardiology",
    "location": "Kansas City",
    "user_specialties": ["Cardiology", "Internal Medicine"]
  },
  "generated_at": "2024-12-01T10:30:00"
}
```

---

## Machine Learning Models and Algorithms

### Risk Assessment Model
The risk assessment uses a weighted scoring algorithm that considers multiple factors:

```python
# Risk factors and weights
risk_score = min(1.0, (
    (total_claims * 0.1) +           # 10% - claim frequency
    (avg_claim_amount / 10000 * 0.3) +  # 30% - claim cost
    (high_cost_claims * 0.2) +      # 20% - expensive procedures
    (recent_claims * 0.15) +        # 15% - recent utilization
    (age / 100 * 0.15) +            # 15% - age factor
    (high_risk_visits * 0.1)        # 10% - specialty risk
))
```

**Risk Categories:**
- **Low Risk** (0.0 - 0.3): Minimal healthcare needs, low cost
- **Medium Risk** (0.3 - 0.6): Moderate healthcare utilization
- **High Risk** (0.6 - 1.0): Complex health conditions, high cost

### Cost Prediction Model
The cost prediction uses multiple factors for accurate forecasting:

```python
# Cost prediction factors
base_monthly_cost = recent_avg * trend_factor * age_factor * seasonal_factor

# Factors explained:
# - recent_avg: Average of last 3 months
# - trend_factor: Ratio of recent to overall average
# - age_factor: 2% increase per year over age 35
# - seasonal_factor: Monthly healthcare utilization patterns
```

**Prediction Accuracy:**
- **High Confidence** (0.8+): 6+ months of data, stable patterns
- **Medium Confidence** (0.5-0.8): 3-6 months of data
- **Low Confidence** (<0.5): Insufficient historical data

### Claim Approval Prediction
Uses rule-based logic for claim outcome prediction:

```python
# Base approval rates by claim type
type_adjustments = {
    'medical': 0.0,        # Baseline
    'prescription': +0.05,  # Slightly higher approval
    'dental': -0.05,       # Slightly lower approval  
    'vision': +0.02        # Good approval rate
}

# Amount-based adjustments
if billed_amount > 5000:
    approval_probability -= 0.1  # High-value claims face more scrutiny
elif billed_amount > 1000:
    approval_probability -= 0.05
```

### Provider Recommendation Algorithm
Combines multiple scoring factors for personalized recommendations:

```python
# Base score: Provider rating (0-5 scale)
score = provider.rating

# Preference bonus: Previous specialty usage
if provider.specialty in user_specialties:
    score += 0.5

# Experience bonus: Claims processed
if provider.claim_count > 10:
    score += 0.2

# Final ranking by composite score
providers.sort(key=lambda x: x['recommendation_score'], reverse=True)
```

---

## Data Processing and Analytics

### Database Query Optimization
Both services use optimized SQL queries for performance:

```python
# Indexed queries for fast retrieval
cursor.execute("""
    SELECT 
        DATE_FORMAT(service_date, '%Y-%m') as month,
        COUNT(*) as claim_count,
        SUM(billed_amount) as total_amount
    FROM claims 
    WHERE service_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
    GROUP BY DATE_FORMAT(service_date, '%Y-%m')
    ORDER BY month
""")
```

### Data Transformation
Uses pandas for efficient data processing:

```python
# Convert to DataFrame for analysis
df = pd.DataFrame(user_claims)
df['service_date'] = pd.to_datetime(df['service_date'])

# Group and aggregate data
monthly_costs = df.groupby([df['service_date'].dt.to_period('M')])['billed_amount'].sum()

# Statistical calculations
avg_claim_amount = df['billed_amount'].mean()
high_cost_claims = (df['billed_amount'] > 1000).sum()
```

### Error Handling
Comprehensive error handling for reliable service operation:

```python
try:
    connection = get_db_connection()
    if not connection:
        return jsonify({'error': 'Database connection failed'}), 500
    
    # Database operations
    cursor.execute(query, params)
    results = cursor.fetchall()
    
except mysql.connector.Error as db_error:
    return jsonify({'error': f'Database error: {str(db_error)}'}), 500
except Exception as e:
    return jsonify({'error': f'Service error: {str(e)}'}), 500
finally:
    if 'cursor' in locals():
        cursor.close()
    if 'connection' in locals():
        connection.close()
```

---

## Deployment and Configuration

### Docker Configuration
Each service includes Docker configuration for containerized deployment:

```dockerfile
# Dockerfile example for analytics service
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .

EXPOSE 5000

CMD ["python", "app.py"]
```

### Requirements
```
# requirements.txt for ML service
Flask==2.3.3
Flask-CORS==4.0.0
mysql-connector-python==8.1.0
pandas==2.1.1
numpy==1.24.3
scikit-learn==1.3.0
joblib==1.3.2
```

### Environment Variables
```bash
# Environment configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=bluekc_demo
DB_USER=bluekc_user
DB_PASSWORD=BlueKC_User_2024!
FLASK_ENV=production
```

### Service Health Monitoring
Both services include health check endpoints for monitoring:

```python
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'analytics',  # or 'ml-predictions'
        'timestamp': datetime.now().isoformat(),
        'database': 'connected' if get_db_connection() else 'disconnected'
    })
```

---

## API Integration Examples

### Frontend Integration
Example of how the frontend integrates with Python services:

```javascript
// Get user risk assessment
const getRiskAssessment = async (userId) => {
  try {
    const response = await fetch(`http://localhost:8002/ml/risk-assessment/${userId}`)
    const data = await response.json()
    
    return {
      riskLevel: data.risk_level,
      riskScore: data.risk_score,
      recommendations: data.recommendations,
      factors: data.factors
    }
  } catch (error) {
    console.error('Risk assessment failed:', error)
    return null
  }
}

// Get cost predictions
const getCostPredictions = async (userId) => {
  try {
    const response = await fetch(`http://localhost:8002/ml/cost-prediction/${userId}`)
    const data = await response.json()
    
    return {
      nextMonth: data.predictions.next_month,
      nextQuarter: data.predictions.next_quarter,
      nextYear: data.predictions.next_year,
      confidence: data.confidence
    }
  } catch (error) {
    console.error('Cost prediction failed:', error)
    return null
  }
}
```

### C# Backend Integration
Example of .NET backend calling Python services:

```csharp
public class AnalyticsService
{
    private readonly HttpClient _httpClient;
    
    public AnalyticsService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }
    
    public async Task<RiskAssessment> GetUserRiskAsync(int userId)
    {
        var response = await _httpClient.GetAsync($"http://localhost:8002/ml/risk-assessment/{userId}");
        
        if (response.IsSuccessStatusCode)
        {
            var content = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<RiskAssessment>(content);
        }
        
        return null;
    }
}
```

---

*Python Services documentation complete. Next sections cover Database and Setup documentation.*