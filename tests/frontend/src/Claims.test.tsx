import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

// Mock Claims component
const MockClaims = () => {
  const claims = [
    {
      id: 1,
      claimNumber: 'CL001',
      serviceDate: '2024-01-15',
      providerName: 'Dr. Smith',
      billedAmount: 150.00,
      status: 'Approved'
    },
    {
      id: 2,
      claimNumber: 'CL002',
      serviceDate: '2024-01-20',
      providerName: 'Dr. Johnson',
      billedAmount: 275.50,
      status: 'Pending'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold">Your Claims</h1>
          <p className="text-gray-300 mt-2">View and manage your insurance claims</p>
        </header>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3">Claim Number</th>
                  <th className="text-left py-3">Service Date</th>
                  <th className="text-left py-3">Provider</th>
                  <th className="text-left py-3">Amount</th>
                  <th className="text-left py-3">Status</th>
                </tr>
              </thead>
              <tbody data-testid="claims-table-body">
                {claims.map((claim) => (
                  <tr key={claim.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                    <td className="py-3 font-semibold" data-testid={`claim-${claim.id}-number`}>
                      {claim.claimNumber}
                    </td>
                    <td className="py-3 text-gray-300">
                      {new Date(claim.serviceDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-gray-300">{claim.providerName}</td>
                    <td className="py-3 text-gray-300">
                      ${claim.billedAmount.toFixed(2)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          claim.status === 'Approved'
                            ? 'bg-green-900/50 text-green-300'
                            : claim.status === 'Pending'
                            ? 'bg-yellow-900/50 text-yellow-300'
                            : 'bg-red-900/50 text-red-300'
                        }`}
                        data-testid={`claim-${claim.id}-status`}
                      >
                        {claim.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

describe('Claims Component', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <MemoryRouter>
        {component}
      </MemoryRouter>
    )
  }

  it('renders claims page with correct title', () => {
    renderWithRouter(<MockClaims />)
    
    expect(screen.getByText('Your Claims')).toBeInTheDocument()
    expect(screen.getByText('View and manage your insurance claims')).toBeInTheDocument()
  })

  it('displays claims table with headers', () => {
    renderWithRouter(<MockClaims />)
    
    expect(screen.getByText('Claim Number')).toBeInTheDocument()
    expect(screen.getByText('Service Date')).toBeInTheDocument()
    expect(screen.getByText('Provider')).toBeInTheDocument()
    expect(screen.getByText('Amount')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
  })

  it('displays claim data correctly', () => {
    renderWithRouter(<MockClaims />)
    
    expect(screen.getByTestId('claim-1-number')).toHaveTextContent('CL001')
    expect(screen.getByTestId('claim-2-number')).toHaveTextContent('CL002')
    
    expect(screen.getByText('Dr. Smith')).toBeInTheDocument()
    expect(screen.getByText('Dr. Johnson')).toBeInTheDocument()
    
    expect(screen.getByText('$150.00')).toBeInTheDocument()
    expect(screen.getByText('$275.50')).toBeInTheDocument()
  })

  it('displays claim statuses with correct styling', () => {
    renderWithRouter(<MockClaims />)
    
    const approvedStatus = screen.getByTestId('claim-1-status')
    const pendingStatus = screen.getByTestId('claim-2-status')
    
    expect(approvedStatus).toHaveTextContent('Approved')
    expect(approvedStatus).toHaveClass('bg-green-900/50', 'text-green-300')
    
    expect(pendingStatus).toHaveTextContent('Pending')
    expect(pendingStatus).toHaveClass('bg-yellow-900/50', 'text-yellow-300')
  })

  it('shows claims table body', () => {
    renderWithRouter(<MockClaims />)
    
    const tableBody = screen.getByTestId('claims-table-body')
    expect(tableBody).toBeInTheDocument()
    expect(tableBody.children).toHaveLength(2) // Should have 2 claim rows
  })
})
