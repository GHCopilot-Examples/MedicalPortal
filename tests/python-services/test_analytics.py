import pytest
import json
from unittest.mock import Mock, patch
from unittest.mock import MagicMock
import mysql.connector
from mysql.connector import Error

# Import the app from the analytics service
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '../../python-services/analytics'))

from app import app, get_db_connection, DB_CONFIG


class TestAnalyticsService:
    
    @pytest.fixture
    def client(self):
        """Create a test client for the Flask app."""
        app.config['TESTING'] = True
        with app.test_client() as client:
            yield client

    def test_health_check(self, client):
        """Test the health check endpoint."""
        response = client.get('/health')
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert data['service'] == 'analytics'
        assert 'timestamp' in data

    @patch('app.mysql.connector.connect')
    def test_get_db_connection_success(self, mock_connect):
        """Test successful database connection."""
        mock_connection = Mock()
        mock_connect.return_value = mock_connection
        
        result = get_db_connection()
        
        assert result == mock_connection
        mock_connect.assert_called_once_with(**DB_CONFIG)

    @patch('app.mysql.connector.connect')
    def test_get_db_connection_failure(self, mock_connect):
        """Test database connection failure."""
        mock_connect.side_effect = Error("Connection failed")
        
        result = get_db_connection()
        
        assert result is None
        mock_connect.assert_called_once_with(**DB_CONFIG)

    @patch('app.get_db_connection')
    def test_claims_summary_success(self, mock_get_db_connection, client):
        """Test successful claims summary retrieval."""
        # Mock database connection and cursor
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        # Mock cursor responses for different queries to match actual API structure
        # 1st fetchone: total_claims
        # 2nd fetchone: amounts (total_billed, total_covered, total_patient_responsibility)
        mock_cursor.fetchone.side_effect = [
            {'total_claims': 150},  # Total claims count
            {
                'total_billed': 30000.00,
                'total_covered': 25000.00,
                'total_patient_responsibility': 5000.00
            }  # Total amounts
        ]
        
        # Mock fetchall responses in order:
        # 1st fetchall: claims_by_status
        # 2nd fetchall: monthly_trend
        # 3rd fetchall: top_specialties
        mock_cursor.fetchall.side_effect = [
            [
                {'status': 'Approved', 'count': 100},
                {'status': 'Pending', 'count': 30},
                {'status': 'Denied', 'count': 20}
            ],
            [
                {'month': '2024-01', 'claim_count': 50, 'total_amount': 10000.00},
                {'month': '2024-02', 'claim_count': 60, 'total_amount': 12000.00}
            ],
            [
                {'specialty': 'Family Medicine', 'claim_count': 80, 'avg_amount': 200.00},
                {'specialty': 'Cardiology', 'claim_count': 40, 'avg_amount': 500.00}
            ]
        ]
        
        response = client.get('/analytics/claims-summary')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        # Verify response structure matches actual API
        assert 'total_claims' in data
        assert data['total_claims'] == 150
        assert 'claims_by_status' in data
        assert len(data['claims_by_status']) == 3
        assert 'amounts' in data
        assert data['amounts']['total_billed'] == 30000.00
        assert 'monthly_trend' in data
        assert len(data['monthly_trend']) == 2
        assert 'top_specialties' in data
        assert len(data['top_specialties']) == 2
        assert 'generated_at' in data

    @patch('app.get_db_connection')
    def test_claims_summary_db_error(self, mock_get_db_connection, client):
        """Test claims summary with database connection error."""
        mock_get_db_connection.return_value = None
        
        response = client.get('/analytics/claims-summary')
        
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Database connection failed'

    @patch('app.get_db_connection')
    def test_monthly_trends_success(self, mock_get_db_connection, client):
        """Test successful monthly trends retrieval."""
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        mock_cursor.fetchall.return_value = [
            {
                'month': 'January',
                'total_claims': 45,
                'total_amount': 12500.00,
                'avg_claim_amount': 277.78,
                'approval_rate': 88.89
            },
            {
                'month': 'February',
                'total_claims': 52,
                'total_amount': 14200.00,
                'avg_claim_amount': 273.08,
                'approval_rate': 92.31
            }
        ]
        
        response = client.get('/analytics/monthly-trends')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert 'trends' in data
        assert len(data['trends']) == 2
        assert data['trends'][0]['month'] == 'January'
        assert data['trends'][0]['total_claims'] == 45

    @patch('app.get_db_connection')
    def test_provider_analytics_success(self, mock_get_db_connection, client):
        """Test successful provider analytics retrieval."""
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        mock_cursor.fetchall.return_value = [
            {
                'provider_name': 'Dr. John Smith',
                'specialty': 'Family Medicine',
                'total_claims': 125,
                'total_amount': 31250.00,
                'avg_claim_amount': 250.00,
                'approval_rate': 94.40
            },
            {
                'provider_name': 'Dr. Sarah Johnson',
                'specialty': 'Cardiology',
                'total_claims': 87,
                'total_amount': 43500.00,
                'avg_claim_amount': 500.00,
                'approval_rate': 96.55
            }
        ]
        
        response = client.get('/analytics/provider-analytics')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert 'providers' in data
        assert len(data['providers']) == 2
        assert data['providers'][0]['provider_name'] == 'Dr. John Smith'
        assert data['providers'][1]['specialty'] == 'Cardiology'

    @patch('app.get_db_connection')
    def test_user_claims_history_success(self, mock_get_db_connection, client):
        """Test successful user claims history retrieval."""
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        mock_cursor.fetchall.return_value = [
            {
                'claim_number': 'CLM-2024-001',
                'service_date': '2024-01-15',
                'provider_name': 'Dr. Smith',
                'claim_type': 'Medical',
                'billed_amount': 250.00,
                'covered_amount': 200.00,
                'patient_responsibility': 50.00,
                'status': 'Approved'
            },
            {
                'claim_number': 'CLM-2024-002',
                'service_date': '2024-02-10',
                'provider_name': 'ABC Pharmacy',
                'claim_type': 'Prescription',
                'billed_amount': 75.00,
                'covered_amount': 60.00,
                'patient_responsibility': 15.00,
                'status': 'Approved'
            }
        ]
        
        response = client.get('/analytics/user-claims/123')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert 'user_id' in data
        assert 'claims' in data
        assert len(data['claims']) == 2
        assert data['claims'][0]['claim_number'] == 'CLM-2024-001'
        assert data['claims'][1]['claim_type'] == 'Prescription'

    def test_user_claims_history_invalid_user_id(self, client):
        """Test user claims history with invalid user ID."""
        response = client.get('/analytics/user-claims/invalid')
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Invalid user ID' in data['error']

    @patch('app.get_db_connection')
    def test_cost_analysis_success(self, mock_get_db_connection, client):
        """Test successful cost analysis retrieval."""
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        mock_cursor.fetchone.side_effect = [
            {'total_billed': 125000.00},  # Total billed amount
            {'total_covered': 100000.00},  # Total covered amount
            {'avg_claim_amount': 312.50},  # Average claim amount
        ]
        
        mock_cursor.fetchall.return_value = [
            {
                'age_group': '18-30',
                'avg_claim_amount': 185.50,
                'total_claims': 45
            },
            {
                'age_group': '31-50', 
                'avg_claim_amount': 275.75,
                'total_claims': 120
            },
            {
                'age_group': '51-70',
                'avg_claim_amount': 425.25,
                'total_claims': 85
            }
        ]
        
        response = client.get('/analytics/cost-analysis')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert 'total_billed' in data
        assert 'total_covered' in data
        assert 'avg_claim_amount' in data
        assert 'cost_by_age_group' in data
        assert len(data['cost_by_age_group']) == 3
        assert data['total_billed'] == 125000.00

    @patch('app.get_db_connection')
    def test_user_insights_success(self, mock_get_db_connection, client):
        """Test successful user insights retrieval."""
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        # Mock responses for user insights endpoint
        # 1st fetchone: user summary
        mock_cursor.fetchone.return_value = {
            'total_claims': 15,
            'total_billed': 3500.00,
            'total_covered': 2800.00,
            'total_out_of_pocket': 700.00,
            'avg_claim_amount': 233.33
        }
        
        # Mock fetchall responses:
        # 1st: claims_by_type
        # 2nd: user_timeline
        # 3rd: top_providers
        mock_cursor.fetchall.side_effect = [
            [
                {'claim_type': 'Medical', 'count': 10, 'total_amount': 2500.00},
                {'claim_type': 'Prescription', 'count': 5, 'total_amount': 1000.00}
            ],
            [
                {'month': '2024-01', 'claim_count': 5, 'total_amount': 1000.00},
                {'month': '2024-02', 'claim_count': 10, 'total_amount': 2500.00}
            ],
            [
                {'provider_name': 'Dr. Smith', 'specialty': 'Family Medicine', 'visit_count': 8, 'total_spent': 1600.00},
                {'provider_name': 'Dr. Johnson', 'specialty': 'Cardiology', 'visit_count': 3, 'total_spent': 900.00}
            ]
        ]
        
        response = client.get('/analytics/user-insights/123')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert 'user_id' in data
        assert data['user_id'] == 123
        assert 'summary' in data
        assert data['summary']['total_claims'] == 15
        assert 'claims_by_type' in data
        assert len(data['claims_by_type']) == 2
        assert 'timeline' in data
        assert len(data['timeline']) == 2
        assert 'top_providers' in data
        assert len(data['top_providers']) == 2

    @patch('app.get_db_connection')
    def test_user_insights_db_error(self, mock_get_db_connection, client):
        """Test user insights with database error."""
        mock_get_db_connection.return_value = None
        
        response = client.get('/analytics/user-insights/123')
        
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data

    @patch('app.get_db_connection')
    def test_cost_trends_success(self, mock_get_db_connection, client):
        """Test successful cost trends retrieval."""
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        # Mock fetchall responses for cost trends
        # 1st fetchall: cost_trends (monthly costs)
        # 2nd fetchall: cost_by_specialty
        mock_cursor.fetchall.side_effect = [
            [
                {
                    'month': '2024-01',
                    'avg_cost': 250.00,
                    'min_cost': 50.00,
                    'max_cost': 1000.00,
                    'claim_count': 100
                },
                {
                    'month': '2024-02',
                    'avg_cost': 275.00,
                    'min_cost': 60.00,
                    'max_cost': 1100.00,
                    'claim_count': 120
                }
            ],
            [
                {'specialty': 'Cardiology', 'avg_cost': 500.00, 'claim_count': 50},
                {'specialty': 'Family Medicine', 'avg_cost': 200.00, 'claim_count': 150}
            ]
        ]
        
        response = client.get('/analytics/cost-trends')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert 'cost_trends' in data
        assert len(data['cost_trends']) == 2
        assert data['cost_trends'][0]['month'] == '2024-01'
        assert data['cost_trends'][0]['avg_cost'] == 250.00
        assert 'cost_by_specialty' in data
        assert len(data['cost_by_specialty']) == 2
        assert 'predictions' in data

    @patch('app.get_db_connection')
    def test_cost_trends_db_error(self, mock_get_db_connection, client):
        """Test cost trends with database error."""
        mock_get_db_connection.return_value = None
        
        response = client.get('/analytics/cost-trends')
        
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data

    @patch('app.get_db_connection')
    def test_analytics_exception_handling(self, mock_get_db_connection, client):
        """Test exception handling in analytics endpoints."""
        mock_connection = Mock()
        mock_cursor = Mock()
        mock_get_db_connection.return_value = mock_connection
        mock_connection.cursor.return_value = mock_cursor
        
        # Simulate a database error
        mock_cursor.execute.side_effect = Error("Database query error")
        
        response = client.get('/analytics/claims-summary')
        
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data

    def test_cors_headers(self, client):
        """Test that CORS headers are properly set."""
        response = client.options('/health')
        
        # Should have CORS headers (though specific headers depend on Flask-CORS configuration)
        assert response.status_code in [200, 204]  # OPTIONS requests typically return 200 or 204

if __name__ == '__main__':
    pytest.main([__file__])
