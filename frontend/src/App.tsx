import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './pages/Login.tsx'
import Dashboard from './pages/Dashboard.tsx'
import Claims from './pages/Claims.tsx'
import Providers from './pages/Providers.tsx'
import Layout from './components/Layout.tsx'

interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  memberId?: string
  role: string
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing token on app load
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData))
      } catch (error) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
    setIsLoading(false)
  }, [])

  const login = (token: string, userData: User) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const handleLogin = async (email: string, password: string) => {
    // For demo purposes, simulate a successful login
    // In a real app, this would call an API with email and password
    console.log('Demo login for:', email, 'with password length:', password.length) // Mock validation
    const mockUser: User = {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: email,
      memberId: 'BKC-2024-001',
      role: 'Member'
    }
    login('demo-token', mockUser)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-bluekc-600"></div>
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {!user ? (
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <Layout user={user} onLogout={logout}>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/claims" element={<Claims />} />
              <Route path="/providers" element={<Providers />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Layout>
        )}
      </div>
    </Router>
  )
}

export default App
