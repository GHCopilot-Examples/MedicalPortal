import '@testing-library/jest-dom'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'

// Mock API server
export const server = setupServer(
  // Auth endpoints
  http.post('http://localhost:5000/api/auth/login', () => {
    return HttpResponse.json({
      token: 'mock-jwt-token',
      user: {
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        memberId: 'BKC123456789',
        role: 'Member'
      }
    })
  }),

  // Claims endpoints
  http.get('http://localhost:5000/api/claims', () => {
    return HttpResponse.json([
      {
        id: 1,
        claimNumber: 'CLM-2024-001',
        serviceDate: '2024-01-15',
        providerName: 'Dr. Smith',
        claimType: 'Medical',
        billedAmount: 150.00,
        coveredAmount: 120.00,
        patientResponsibility: 30.00,
        status: 'Approved',
        processedDate: '2024-01-20'
      }
    ])
  }),

  // Providers endpoints
  http.get('http://localhost:5000/api/providers', () => {
    return HttpResponse.json([
      {
        id: 1,
        name: 'Dr. John Smith',
        specialty: 'Family Medicine',
        practiceName: 'Smith Family Practice',
        phone: '555-0123',
        address: '123 Main St',
        isInNetwork: true
      }
    ])
  })
)

// Start server before all tests
beforeAll(() => server.listen())

// Reset handlers after each test
afterEach(() => server.resetHandlers())

// Clean up after all tests
afterAll(() => server.close())
