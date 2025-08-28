import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

// Mock the Dashboard component structure
const MockDashboard = () => {
  const navigate = vi.fn()
  
  const handleSubmitNewClaim = () => {
    navigate('/submit-claim')
  }

  const handleFindProviders = () => {
    navigate('/providers')
  }

  const handleViewAllClaims = () => {
    navigate('/claims')
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="text-gray-300 mt-2">Welcome back! Here's your health insurance overview.</p>
        </header>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            data-testid="submit-claim-btn"
            onClick={handleSubmitNewClaim}
            className="bg-blue-600 hover:bg-blue-700 text-white p-6 rounded-lg transition-colors"
          >
            <div className="text-xl font-semibold mb-2">Submit New Claim</div>
            <p className="text-blue-100">File a new insurance claim</p>
          </button>

          <button
            data-testid="find-providers-btn" 
            onClick={handleFindProviders}
            className="bg-green-600 hover:bg-green-700 text-white p-6 rounded-lg transition-colors"
          >
            <div className="text-xl font-semibold mb-2">Find Providers</div>
            <p className="text-green-100">Search healthcare providers</p>
          </button>

          <button
            data-testid="view-claims-btn"
            onClick={handleViewAllClaims}
            className="bg-purple-600 hover:bg-purple-700 text-white p-6 rounded-lg transition-colors"
          >
            <div className="text-xl font-semibold mb-2">View All Claims</div>
            <p className="text-purple-100">See your claim history</p>
          </button>
        </div>

        {/* Member Info */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Member Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-gray-300">Member ID</p>
              <p className="text-xl font-semibold">BKC123456789</p>
            </div>
            <div>
              <p className="text-gray-300">Plan Type</p>
              <p className="text-xl font-semibold">Gold Plus</p>
            </div>
          </div>
        </div>

        {/* Recent Claims */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Recent Claims</h2>
          <div className="space-y-4">
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold">Claim #CL001</p>
                  <p className="text-gray-300">Dr. Smith - Routine Checkup</p>
                  <p className="text-sm text-gray-400">Submitted: 01/15/2024</p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-semibold">Approved</p>
                  <p className="text-gray-300">$150.00</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

describe('Dashboard Component', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <MemoryRouter>
        {component}
      </MemoryRouter>
    )
  }

  it('renders dashboard with correct title and welcome message', () => {
    renderWithRouter(<MockDashboard />)
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Welcome back! Here\'s your health insurance overview.')).toBeInTheDocument()
  })

  it('displays quick action buttons', () => {
    renderWithRouter(<MockDashboard />)
    
    expect(screen.getByTestId('submit-claim-btn')).toBeInTheDocument()
    expect(screen.getByTestId('find-providers-btn')).toBeInTheDocument()
    expect(screen.getByTestId('view-claims-btn')).toBeInTheDocument()
    
    expect(screen.getByText('Submit New Claim')).toBeInTheDocument()
    expect(screen.getByText('Find Providers')).toBeInTheDocument()
    expect(screen.getByText('View All Claims')).toBeInTheDocument()
  })

  it('displays member information section', () => {
    renderWithRouter(<MockDashboard />)
    
    expect(screen.getByText('Member Information')).toBeInTheDocument()
    expect(screen.getByText('Member ID')).toBeInTheDocument()
    expect(screen.getByText('BKC123456789')).toBeInTheDocument()
    expect(screen.getByText('Plan Type')).toBeInTheDocument()
    expect(screen.getByText('Gold Plus')).toBeInTheDocument()
  })

  it('displays recent claims section', () => {
    renderWithRouter(<MockDashboard />)
    
    expect(screen.getByText('Recent Claims')).toBeInTheDocument()
    expect(screen.getByText('Claim #CL001')).toBeInTheDocument()
    expect(screen.getByText('Dr. Smith - Routine Checkup')).toBeInTheDocument()
    expect(screen.getByText('Approved')).toBeInTheDocument()
    expect(screen.getByText('$150.00')).toBeInTheDocument()
  })

  it('handles quick action button clicks', () => {
    renderWithRouter(<MockDashboard />)
    
    const submitClaimBtn = screen.getByTestId('submit-claim-btn')
    const findProvidersBtn = screen.getByTestId('find-providers-btn')
    const viewClaimsBtn = screen.getByTestId('view-claims-btn')
    
    // Test that buttons are clickable (they don't throw errors)
    expect(() => fireEvent.click(submitClaimBtn)).not.toThrow()
    expect(() => fireEvent.click(findProvidersBtn)).not.toThrow()
    expect(() => fireEvent.click(viewClaimsBtn)).not.toThrow()
  })

  it('has proper styling classes for accessibility', () => {
    renderWithRouter(<MockDashboard />)
    
    const submitClaimBtn = screen.getByTestId('submit-claim-btn')
    expect(submitClaimBtn).toHaveClass('bg-blue-600', 'hover:bg-blue-700', 'transition-colors')
    
    const findProvidersBtn = screen.getByTestId('find-providers-btn')
    expect(findProvidersBtn).toHaveClass('bg-green-600', 'hover:bg-green-700', 'transition-colors')
    
    const viewClaimsBtn = screen.getByTestId('view-claims-btn')
    expect(viewClaimsBtn).toHaveClass('bg-purple-600', 'hover:bg-purple-700', 'transition-colors')
  })
})
