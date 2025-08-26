from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib
import os
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

# Database configuration using environment variables
DB_CONFIG = {
    'host': os.environ.get('DATABASE_HOST', 'localhost'),
    'port': int(os.environ.get('DATABASE_PORT', 3306)),
    'database': os.environ.get('DATABASE_NAME', 'bluekc_demo'),
    'user': os.environ.get('DATABASE_USER', 'bluekc_user'),
    'password': os.environ.get('DATABASE_PASSWORD')
}

def get_db_connection():
    """Create database connection"""
    try:
        # Validate that required environment variables are set
        if not DB_CONFIG['password']:
            raise ValueError("DATABASE_PASSWORD environment variable is required")
        
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None
    except ValueError as e:
        print(f"Configuration error: {e}")
        return None

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'ml-predictions',
        'timestamp': datetime.now().isoformat()
    })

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

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
