from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import os
from datetime import datetime, date
import numpy as np
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Security configurations
app.config['DEBUG'] = False
app.config['TESTING'] = False
app.config['ENV'] = os.environ.get('FLASK_ENV', 'production')

# Database configuration with environment variables
DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'port': int(os.environ.get('DB_PORT', 3306)),
    'database': os.environ.get('DB_NAME', 'monas_health_demo'),
    'user': os.environ.get('DB_USER', 'monas_health_user'),
    'password': os.environ.get('DB_PASSWORD', 'MonasHealth_User_2024!')
}

# Risk assessment thresholds and constants
HIGH_CLAIM_COUNT_THRESHOLD = 10
HIGH_CLAIM_COUNT_RISK_SCORE = 30
HIGH_AVERAGE_AMOUNT_THRESHOLD = 500
HIGH_AVERAGE_AMOUNT_RISK_SCORE = 25
HIGH_TOTAL_SPENT_THRESHOLD = 5000
HIGH_TOTAL_SPENT_RISK_SCORE = 20
HIGH_COST_CLAIM_BASE = 5
HIGH_COST_AMOUNT_THRESHOLD = 300
DEFAULT_AGE_FACTOR = 35  # Should be replaced with actual user age calculation

def get_db_connection():
    """Create database connection"""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'ml-predictions',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/predictions/risk-assessment', methods=['POST'])
def risk_assessment():
    """Assess health risk based on claim history"""
    try:
        data = request.get_json()
        
        if not data or 'user_id' not in data:
            return jsonify({'error': 'user_id is required'}), 400
        
        user_id = data['user_id']
        
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Get user's claim history
        cursor.execute("""
            SELECT 
                COUNT(*) as total_claims,
                SUM(billed_amount) as total_spent,
                AVG(billed_amount) as avg_claim_amount,
                MAX(service_date) as last_claim_date
            FROM claims 
            WHERE user_id = %s
        """, (user_id,))
        
        claim_stats = cursor.fetchone()
        
        cursor.close()
        connection.close()
        
        # Simple risk assessment algorithm
        risk_score = 0
        risk_factors = []
        
        if claim_stats['total_claims'] and claim_stats['total_claims'] > 10:
            risk_score += 30
            risk_factors.append('High claim frequency')
        
        if claim_stats['avg_claim_amount'] and claim_stats['avg_claim_amount'] > 500:
            risk_score += 25
            risk_factors.append('High average claim amount')
        
        if claim_stats['total_spent'] and claim_stats['total_spent'] > 5000:
            risk_score += 20
            risk_factors.append('High total healthcare spending')
        
        # Determine risk level
        if risk_score >= 50:
            risk_level = 'High'
        elif risk_score >= 30:
            risk_level = 'Medium'
        else:
            risk_level = 'Low'
        
        return jsonify({
            'user_id': user_id,
            'risk_score': risk_score,
            'risk_level': risk_level,
            'risk_factors': risk_factors,
            'claim_stats': {
                'total_claims': claim_stats['total_claims'] if claim_stats['total_claims'] else 0,
                'total_spent': float(claim_stats['total_spent']) if claim_stats['total_spent'] else 0.0,
                'avg_claim_amount': float(claim_stats['avg_claim_amount']) if claim_stats['avg_claim_amount'] else 0.0
            },
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/ml/risk-assessment/<int:user_id>', methods=['GET'])
def get_risk_assessment(user_id):
    """Get risk assessment for a user (GET endpoint for frontend)"""
    try:
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Get user's claim history
        cursor.execute("""
            SELECT 
                COUNT(*) as total_claims,
                SUM(billed_amount) as total_spent,
                AVG(billed_amount) as avg_claim_amount,
                MAX(service_date) as last_claim_date
            FROM claims 
            WHERE user_id = %s
        """, (user_id,))
        
        claim_stats = cursor.fetchone()
        
        # Get user's date of birth for age calculation
        cursor.execute("""
            SELECT date_of_birth 
            FROM users 
            WHERE id = %s
        """, (user_id,))
        
        user_info = cursor.fetchone()
        
        cursor.close()
        connection.close()
        
        # Calculate age from date of birth
        age_factor = DEFAULT_AGE_FACTOR  # Default fallback
        if user_info and user_info['date_of_birth']:
            birth_date = user_info['date_of_birth']
            if isinstance(birth_date, str):
                # Parse string date if needed
                birth_date = datetime.strptime(birth_date, '%Y-%m-%d').date()
            today = date.today()
            age_factor = today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))
        
        # Simple risk assessment algorithm
        risk_score = 0
        recommendations = []
        
        total_claims = claim_stats['total_claims'] if claim_stats['total_claims'] else 0
        avg_amount = float(claim_stats['avg_claim_amount']) if claim_stats['avg_claim_amount'] else 0.0
        total_spent = float(claim_stats['total_spent']) if claim_stats['total_spent'] else 0.0
        
        if total_claims > HIGH_CLAIM_COUNT_THRESHOLD:
            risk_score += HIGH_CLAIM_COUNT_RISK_SCORE
            recommendations.append('Consider preventive care consultation due to high claim frequency')
        
        if avg_amount > HIGH_AVERAGE_AMOUNT_THRESHOLD:
            risk_score += HIGH_AVERAGE_AMOUNT_RISK_SCORE
            recommendations.append('Monitor for cost-effective treatment alternatives')
        
        if total_spent > HIGH_TOTAL_SPENT_THRESHOLD:
            risk_score += HIGH_TOTAL_SPENT_RISK_SCORE
            recommendations.append('Review healthcare spending patterns with care coordinator')
        
        # Determine risk level and confidence
        if risk_score >= 50:
            risk_level = 'High'
            confidence = 85.5
        elif risk_score >= 30:
            risk_level = 'Medium'
            confidence = 78.2
        else:
            risk_level = 'Low'
            confidence = 92.1
            recommendations.append('Continue current preventive care routine')
        
        # Convert risk_score to 0-1 scale for frontend
        normalized_risk_score = min(risk_score / 100.0, 1.0)
        
        # Calculate risk factors for frontend display
        high_cost_claims = max(0, total_claims - HIGH_COST_CLAIM_BASE) if avg_amount > HIGH_COST_AMOUNT_THRESHOLD else 0
        
        return jsonify({
            'user_id': user_id,
            'risk_score': normalized_risk_score,
            'risk_level': risk_level,
            'confidence': confidence,
            'recommendations': recommendations,
            'risk_factors': {
                'total_claims': total_claims,
                'high_cost_claims': high_cost_claims,
                'recent_activity': 'moderate' if total_claims > 0 else 'low',
                'age_factor': age_factor,  # Calculated from user's date of birth
                'specialty_risk': 'general' if avg_amount < HIGH_AVERAGE_AMOUNT_THRESHOLD else 'specialized'
            },
            'claim_stats': {
                'total_claims': total_claims,
                'total_spent': total_spent,
                'avg_claim_amount': avg_amount
            },
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        print(f"Error in risk assessment: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/predictions/cost-forecast', methods=['POST'])
def cost_forecast():
    """Forecast future healthcare costs"""
    try:
        data = request.get_json()
        
        if not data or 'user_id' not in data:
            return jsonify({'error': 'user_id is required'}), 400
        
        user_id = data['user_id']
        months_ahead = data.get('months', 6)  # Default to 6 months
        
        connection = get_db_connection()
        if not connection:
            return jsonify({'error': 'Database connection failed'}), 500
        
        cursor = connection.cursor(dictionary=True)
        
        # Get user's historical spending
        cursor.execute("""
            SELECT 
                DATE_FORMAT(service_date, '%%Y-%%m') as month,
                SUM(billed_amount) as monthly_cost
            FROM claims 
            WHERE user_id = %s 
                AND service_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY DATE_FORMAT(service_date, '%%Y-%%m')
            ORDER BY month
        """, (user_id,))
        
        historical_costs = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        # Simple linear prediction
        forecasts = []
        
        if historical_costs and len(historical_costs) > 0:
            # Calculate average monthly cost
            costs = [float(item['monthly_cost']) for item in historical_costs]
            avg_cost = np.mean(costs)
            
            # Simple trend calculation
            if len(costs) >= 2:
                trend = (costs[-1] - costs[0]) / len(costs)
            else:
                trend = 0
            
            # Generate forecasts
            for i in range(1, months_ahead + 1):
                predicted_cost = avg_cost + (trend * i)
                forecasts.append({
                    'month_ahead': i,
                    'predicted_cost': max(0, round(predicted_cost, 2))
                })
        else:
            # No historical data, use a baseline
            for i in range(1, months_ahead + 1):
                forecasts.append({
                    'month_ahead': i,
                    'predicted_cost': 0.0
                })
        
        return jsonify({
            'user_id': user_id,
            'forecasts': forecasts,
            'historical_months': len(historical_costs),
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8002, debug=False)
