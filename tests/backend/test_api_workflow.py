import pytest
from httpx import AsyncClient
from backend.MonasHealthCompany.API.Program import app

@pytest.mark.asyncio
async def test_register():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post("/api/auth/register", json={
            "email": "test@example.com",
            "password": "SecurePass123!",
            "full_name": "Test User"
        })
        assert response.status_code == 201
        assert "user_id" in response.json()

@pytest.mark.asyncio
async def test_login():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post("/api/auth/login", json={
            "email": "test@example.com",
            "password": "SecurePass123!"
        })
        assert response.status_code == 200
        assert "access_token" in response.json()

@pytest.mark.asyncio
async def test_patient_workflow():
    async with AsyncClient(app=app, base_url="http://test") as client:
        # Register user
        register_response = await client.post("/api/auth/register", json={
            "email": "doctor@test.com",
            "password": "SecurePass123!",
            "full_name": "Dr. Test"
        })
        assert register_response.status_code == 201
        # Login
        login_response = await client.post("/api/auth/login", json={
            "email": "doctor@test.com",
            "password": "SecurePass123!"
        })
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        # Create patient
        patient_response = await client.post("/api/patients/", headers=headers, json={
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
            "phone": "555-0123"
        })
        assert patient_response.status_code == 201
        patient_id = patient_response.json()["id"]
        # Book appointment
        appointment_response = await client.post("/api/appointments/", headers=headers, json={
            "patient_id": patient_id,
            "date": "2025-11-01",
            "time": "10:00",
            "reason": "Checkup"
        })
        assert appointment_response.status_code == 201
