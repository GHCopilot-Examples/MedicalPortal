import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// Mock React Router BEFORE importing Dashboard
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock the API modules BEFORE importing Dashboard
vi.mock('../../frontend/src/services/api', () => ({
  claimsAPI: {
    getClaims: vi.fn(),
    getRecentClaims: vi.fn(),
  },
  providersAPI: {
    getProviders: vi.fn(),
  },
}))

// NOW import the components and modules
import { MemoryRouter } from 'react-router-dom'
import Dashboard from '../../frontend/src/pages/Dashboard'
import * as apiModule from '../../frontend/src/services/api'

// Get references to mocked API functions
const mockClaimsAPI = vi.mocked(apiModule.claimsAPI)
const mockProvidersAPI = vi.mocked(apiModule.providersAPI)

const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>)
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => JSON.stringify({
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          memberId: 'BKC123456789'
        })),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
      },
      writable: true,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders dashboard with user information', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Welcome back, John!')).toBeInTheDocument()
    expect(screen.getByText('Member ID: BKC123456789')).toBeInTheDocument()
  })

  it('displays recent claims when available', async () => {
    // Arrange
    const mockClaims = [
      {
        id: 1,
        claimNumber: 'CLM-2024-001',
        serviceDate: '2024-01-15',
        billedAmount: 150.00,
        status: 'Approved',
        description: 'Annual Physical',
        provider: { name: 'Blue Cross Medical' }
      },
      {
        id: 2,
        claimNumber: 'CLM-2024-002',
        serviceDate: '2024-01-10',
        billedAmount: 75.50,
        status: 'Pending',
        description: 'Prescription Refill',
        provider: { name: 'KC Pharmacy' }
      }
    ]

    mockClaimsAPI.getClaims.mockResolvedValue(mockClaims)
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      expect(screen.getByText('Recent Claims')).toBeInTheDocument()
      expect(screen.getByText('CLM-2024-001')).toBeInTheDocument()
      expect(screen.getByText('Annual Physical')).toBeInTheDocument()
      expect(screen.getByText('$150.00')).toBeInTheDocument()
      expect(screen.getByText('Approved')).toBeInTheDocument()
    })
  })

  it('displays providers when available', async () => {
    // Arrange
    const mockProviders = [
      {
        id: 1,
        name: 'Blue Cross Medical Center',
        specialty: 'Family Medicine',
        address: '123 Healthcare Blvd',
        phoneNumber: '(816) 555-0100',
        networkTier: 'Tier 1'
      },
      {
        id: 2,
        name: 'KC Heart Specialists',
        specialty: 'Cardiology',
        address: '456 Cardiology Way',
        phoneNumber: '(816) 555-0200',
        networkTier: 'Tier 2'
      }
    ]

    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue(mockProviders)

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      expect(screen.getByText('Your Providers')).toBeInTheDocument()
      expect(screen.getByText('Blue Cross Medical Center')).toBeInTheDocument()
      expect(screen.getByText('Family Medicine')).toBeInTheDocument()
      expect(screen.getByText('KC Heart Specialists')).toBeInTheDocument()
      expect(screen.getByText('Cardiology')).toBeInTheDocument()
    })
  })

  it('handles Submit New Claim quick action', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    renderWithRouter(<Dashboard />)

    // Act
    const submitButton = await screen.findByText('Submit New Claim')
    fireEvent.click(submitButton)

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/claims/new')
  })

  it('handles View All Claims quick action', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    renderWithRouter(<Dashboard />)

    // Act
    const viewAllButton = await screen.findByText('View All Claims')
    fireEvent.click(viewAllButton)

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/claims')
  })

  it('handles Find Provider quick action', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    renderWithRouter(<Dashboard />)

    // Act
    const findProviderButton = await screen.findByText('Find Provider')
    fireEvent.click(findProviderButton)

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/providers')
  })

  it('handles View Profile quick action', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    renderWithRouter(<Dashboard />)

    // Act
    const profileButton = await screen.findByText('View Profile')
    fireEvent.click(profileButton)

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/profile')
  })

  it('displays loading state initially', () => {
    // Arrange
    mockClaimsAPI.getClaims.mockImplementation(() => new Promise(() => {})) // Never resolves
    mockProvidersAPI.getProviders.mockImplementation(() => new Promise(() => {})) // Never resolves

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('handles API error gracefully', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockRejectedValue(new Error('API Error'))
    mockProvidersAPI.getProviders.mockRejectedValue(new Error('API Error'))

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Error loading dashboard data:', expect.any(Error))
    })

    consoleSpy.mockRestore()
  })

  it('displays no claims message when user has no claims', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      expect(screen.getByText('No recent claims found.')).toBeInTheDocument()
    })
  })

  it('displays no providers message when user has no providers', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      expect(screen.getByText('No providers found.')).toBeInTheDocument()
    })
  })

  it('displays claim status with correct styling', async () => {
    // Arrange
    const mockClaims = [
      {
        id: 1,
        claimNumber: 'CLM-2024-001',
        serviceDate: '2024-01-15',
        billedAmount: 150.00,
        status: 'Approved',
        description: 'Annual Physical',
        provider: { name: 'Blue Cross Medical' }
      },
      {
        id: 2,
        claimNumber: 'CLM-2024-002',
        serviceDate: '2024-01-10',
        billedAmount: 75.50,
        status: 'Pending',
        description: 'Prescription Refill',
        provider: { name: 'KC Pharmacy' }
      },
      {
        id: 3,
        claimNumber: 'CLM-2024-003',
        serviceDate: '2024-01-05',
        billedAmount: 200.00,
        status: 'Rejected',
        description: 'Specialist Consultation',
        provider: { name: 'Specialist Clinic' }
      }
    ]

    mockClaimsAPI.getClaims.mockResolvedValue(mockClaims)
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      const approvedStatus = screen.getByText('Approved')
      const pendingStatus = screen.getByText('Pending')
      const rejectedStatus = screen.getByText('Rejected')

      expect(approvedStatus).toHaveClass('bg-green-100', 'text-green-800')
      expect(pendingStatus).toHaveClass('bg-yellow-100', 'text-yellow-800')
      expect(rejectedStatus).toHaveClass('bg-red-100', 'text-red-800')
    })
  })

  it('formats claim amounts correctly', async () => {
    // Arrange
    const mockClaims = [
      {
        id: 1,
        claimNumber: 'CLM-2024-001',
        serviceDate: '2024-01-15',
        billedAmount: 1234.56,
        status: 'Approved',
        description: 'Expensive Treatment',
        provider: { name: 'Blue Cross Medical' }
      }
    ]

    mockClaimsAPI.getClaims.mockResolvedValue(mockClaims)
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      expect(screen.getByText('$1,234.56')).toBeInTheDocument()
    })
  })

  it('formats service dates correctly', async () => {
    // Arrange
    const mockClaims = [
      {
        id: 1,
        claimNumber: 'CLM-2024-001',
        serviceDate: '2024-01-15T10:30:00Z',
        billedAmount: 150.00,
        status: 'Approved',
        description: 'Annual Physical',
        provider: { name: 'Blue Cross Medical' }
      }
    ]

    mockClaimsAPI.getClaims.mockResolvedValue(mockClaims)
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    await waitFor(() => {
      expect(screen.getByText(/Jan 15, 2024/)).toBeInTheDocument()
    })
  })

  it('displays quick actions section', async () => {
    // Arrange
    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    expect(screen.getByText('Quick Actions')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit New Claim' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View All Claims' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Find Provider' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View Profile' })).toBeInTheDocument()
  })

  it('shows correct member information from localStorage', async () => {
    // Arrange
    window.localStorage.getItem = vi.fn(() => JSON.stringify({
      id: 2,
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      memberId: 'BKC987654321'
    }))

    mockClaimsAPI.getClaims.mockResolvedValue([])
    mockProvidersAPI.getProviders.mockResolvedValue([])

    // Act
    renderWithRouter(<Dashboard />)

    // Assert
    expect(screen.getByText('Welcome back, Jane!')).toBeInTheDocument()
    expect(screen.getByText('Member ID: BKC987654321')).toBeInTheDocument()
  })
})
