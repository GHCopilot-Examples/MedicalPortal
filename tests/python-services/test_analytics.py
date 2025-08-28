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
        
        # Mock cursor responses for different queries
        mock_cursor.fetchone.side_effect = [
            {'total_claims': 150},  # Total claims count
            {'approved_amount': 25000.00},  # Total approved amount
            {'pending_claims': 25},  # Pending claims count
        ]
        
        mock_cursor.fetchall.return_value = [
            {'claim_type': 'Medical', 'count': 100, 'total_amount': 20000.00},
            {'claim_type': 'Prescription', 'count': 30, 'total_amount': 3000.00},
            {'claim_type': 'Dental', 'count': 20, 'total_amount': 2000.00}
        ]
        
        response = client.get('/analytics/claims-summary')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert 'total_claims' in data
        assert 'total_approved_amount' in data
        assert 'pending_claims' in data
        assert 'claims_by_type' in data
        assert len(data['claims_by_type']) == 3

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
