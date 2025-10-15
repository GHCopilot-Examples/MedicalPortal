import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './pages/Login.tsx'
import Dashboard from './pages/Dashboard.tsx'
import Claims from './pages/Claims.tsx'
import Providers from './pages/Providers.tsx'
import Appointments from './pages/Appointments.tsx'
import Analytics from './pages/Analytics.tsx'
import Layout from './components/Layout.tsx'
import PageTransition from './components/PageTransition.tsx'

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
  const [loginError, setLoginError] = useState<string | null>(null)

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
    setLoginError(null)
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Login failed')
      }

      const data = await response.json()
      const mockUser: User = {
        id: data.user?.id || 1,
        firstName: data.user?.firstName || 'John',
        lastName: data.user?.lastName || 'Doe',
        email: data.user?.email || email,
        memberId: data.user?.memberId || 'BKC-2024-001',
        role: data.user?.role || 'Member'
      }
      login(data.token, mockUser)
    } catch (error) {
      console.error('Login error:', error)
      setLoginError(error instanceof Error ? error.message : 'Login failed')
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-900">
        {!user ? (
          <Routes>
            <Route path="/login" element={
              <PageTransition>
                <Login onLogin={handleLogin} error={loginError || undefined} />
              </PageTransition>
            } />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <Layout user={user} onLogout={logout}>
            <Routes>
              <Route path="/dashboard" element={
                <PageTransition>
                  <Dashboard />
                </PageTransition>
              } />
              <Route path="/claims" element={
                <PageTransition>
                  <Claims />
                </PageTransition>
              } />
              <Route path="/providers" element={
                <PageTransition>
                  <Providers />
                </PageTransition>
              } />
              <Route path="/appointments" element={
                <PageTransition>
                  <Appointments />
                </PageTransition>
              } />
              <Route path="/analytics" element={
                <PageTransition>
                  <Analytics user={user} />
                </PageTransition>
              } />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Layout>
        )}
      </div>
    </Router>
  )
}

export default App
