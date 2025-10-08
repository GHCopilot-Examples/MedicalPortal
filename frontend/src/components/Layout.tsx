import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Home, 
  FileText, 
  Users, 
  User, 
  LogOut, 
  Menu,
  X,
  Shield,
  Calendar,
  BarChart3
} from 'lucide-react'

interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  memberId?: string
  role: string
}

interface LayoutProps {
  user: User
  onLogout: () => void
  children: React.ReactNode
}

export default function Layout({ user, onLogout, children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  // Check if user is a provider
  const isProvider = user.role.toLowerCase() === 'provider' || user.role.toLowerCase() === 'healthcare provider'

  const navigation = [
    { 
      name: 'Dashboard', 
      href: '/dashboard', 
      icon: Home
    },
    { 
      name: 'Claims', 
      href: '/claims', 
      icon: FileText
    },
    { 
      name: 'Appointments', 
      href: '/appointments', 
      icon: Calendar
    },
    { 
      name: 'Providers', 
      href: '/providers', 
      icon: Users
    },
    // Analytics tab only for providers
    ...(isProvider ? [{ 
      name: 'Analytics', 
      href: '/analytics', 
      icon: BarChart3
    }] : []),
  ]

  const isActive = (href: string) => location.pathname === href

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Mobile sidebar overlay */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div 
          className="fixed inset-0 bg-gray-900/75" 
          onClick={() => setSidebarOpen(false)} 
        />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col">
          <div className="flex flex-col flex-grow bg-gray-800 border-r border-gray-700">
            {/* Mobile Header */}
            <div className="flex items-center justify-between h-16 px-3 bg-gray-800 border-b border-gray-700">
              <div className="flex items-center min-w-0 flex-1">
                <Shield className="h-7 w-7 text-blue-400 flex-shrink-0" />
                <div className="ml-2 min-w-0">
                  <div className="text-sm font-bold text-white truncate">Mona's Health Company</div>
                  <div className="text-xs text-gray-400 truncate">Comprehensive Healthcare</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-gray-700 transition-colors duration-200 flex-shrink-0"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={
                      active 
                        ? 'nav-link-active'
                        : 'nav-link'
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className="h-5 w-5 mr-3" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col z-30">
        <div className="flex flex-col flex-grow bg-gray-800 border-r border-gray-700">
          {/* Desktop Header */}
          <div className="flex items-center h-16 px-4 bg-gray-800 border-b border-gray-700">
            <Shield className="h-7 w-7 text-blue-400 flex-shrink-0" />
            <div className="ml-2 min-w-0 flex-1">
              <div className="text-sm font-bold text-white truncate">Mona's Health Company</div>
              <div className="text-xs text-gray-400 truncate">Comprehensive Healthcare</div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={
                    active 
                      ? 'nav-link-active'
                      : 'nav-link'
                  }
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          {/* User Profile Section */}
          <div className="p-4 bg-gray-800 border-t border-gray-700">
            <div className="flex items-center p-3 bg-gray-700 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-xs text-gray-400 truncate">{user.email}</div>
                {user.memberId && (
                  <div className="text-xs text-blue-300 bg-blue-900/30 px-2 py-0.5 rounded mt-1 inline-block">
                    ID: {user.memberId}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top navigation */}
        <div className="sticky top-0 z-20 bg-gray-800 border-b border-gray-700">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 lg:hidden transition-colors duration-200"
                aria-label="Open sidebar"
              >
                <Menu className="h-6 w-6" />
              </button>
              
              <div className="hidden sm:flex items-center space-x-3 ml-4">
                <div className="text-sm font-medium text-white">
                  Welcome back, {user.firstName}!
                </div>
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              </div>
            </div>
            
            <div className="flex items-center">
              <button
                onClick={onLogout}
                className="btn-primary bg-red-600 hover:bg-red-700"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
