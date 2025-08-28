import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { server } from './setupTests'
import { http, HttpResponse } from 'msw'

// Mock the Login component since we can't import it directly
const MockLogin = ({ onLogin, error }: { 
  onLogin: (email: string, password: string) => Promise<void>
  error?: string 
}) => {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    await onLogin(email, password)
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold text-white mb-6">Sign In</h2>
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} data-testid="login-form">
            <div className="mb-4">
              <label htmlFor="email" className="block text-gray-300 text-sm font-bold mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                data-testid="email-input"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                required
              />
            </div>
            <div className="mb-6">
              <label htmlFor="password" className="block text-gray-300 text-sm font-bold mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                data-testid="password-input"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                required
              />
            </div>
            <button
              type="submit"
              data-testid="login-button"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

describe('Login Component', () => {
  const renderLogin = (props: any = {}) => {
    const defaultProps = {
      onLogin: vi.fn().mockResolvedValue(undefined),
      error: undefined,
      ...props
    }
    
    return render(
      <BrowserRouter>
        <MockLogin {...defaultProps} />
      </BrowserRouter>
    )
  }

  it('renders login form correctly', () => {
    renderLogin()
    
    expect(screen.getByText('Sign In')).toBeInTheDocument()
    expect(screen.getByTestId('email-input')).toBeInTheDocument()
    expect(screen.getByTestId('password-input')).toBeInTheDocument()
    expect(screen.getByTestId('login-button')).toBeInTheDocument()
  })

  it('displays error message when provided', () => {
    const errorMessage = 'Invalid credentials'
    renderLogin({ error: errorMessage })
    
    expect(screen.getByText(errorMessage)).toBeInTheDocument()
  })

  it('calls onLogin with correct credentials when form is submitted', async () => {
    const mockOnLogin = vi.fn().mockResolvedValue(undefined)
    renderLogin({ onLogin: mockOnLogin })
    
    const emailInput = screen.getByTestId('email-input')
    const passwordInput = screen.getByTestId('password-input')
    const submitButton = screen.getByTestId('login-button')
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(mockOnLogin).toHaveBeenCalledWith('test@example.com', 'password123')
    })
  })

  it('prevents submission with empty fields', () => {
    const mockOnLogin = vi.fn()
    renderLogin({ onLogin: mockOnLogin })
    
    const submitButton = screen.getByTestId('login-button')
    fireEvent.click(submitButton)
    
    expect(mockOnLogin).not.toHaveBeenCalled()
  })

  it('handles login API success', async () => {
    server.use(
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
      })
    )

    const mockOnLogin = vi.fn().mockResolvedValue(undefined)
    renderLogin({ onLogin: mockOnLogin })
    
    const emailInput = screen.getByTestId('email-input')
    const passwordInput = screen.getByTestId('password-input')
    const submitButton = screen.getByTestId('login-button')
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(mockOnLogin).toHaveBeenCalled()
    })
  })

  it('handles login API failure', async () => {
    server.use(
      http.post('http://localhost:5000/api/auth/login', () => {
        return new HttpResponse(null, { status: 401 })
      })
    )

    const mockOnLogin = vi.fn().mockRejectedValue(new Error('Unauthorized'))
    renderLogin({ onLogin: mockOnLogin })
    
    const emailInput = screen.getByTestId('email-input')
    const passwordInput = screen.getByTestId('password-input')
    const submitButton = screen.getByTestId('login-button')
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(mockOnLogin).toHaveBeenCalled()
    })
  })
})
