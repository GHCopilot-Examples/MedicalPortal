from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import os
from datetime import datetime, timedelta
import numpy as np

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
        'service': 'analytics',
        'timestamp': datetime.now().isoformat()
    })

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
            # Simple calculation without pandas
            costs = [item['avg_cost'] for item in cost_trends]
            
            # Calculate simple trend using last few months
            if len(costs) >= 2:
                recent_trend = (costs[-1] - costs[-2]) if len(costs) >= 2 else 0
                
                # Predict next 6 months based on recent trend
                last_cost = costs[-1]
                for i in range(1, 7):
                    predicted_cost = last_cost + (recent_trend * i)
                    # Simple month calculation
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

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
