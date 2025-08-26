# Frontend Documentation

## Overview
The frontend is built with React 18, TypeScript, and Vite, providing a modern, responsive healthcare portal interface. It consists of two main applications: a marketing landing page and the main portal application.

## Components Architecture

### 1. Landing Page Application

**Location**: `landingPage/src/`  
**Port**: 3000  
**Purpose**: Marketing site with login redirection

#### Main Components

##### App Component (`landingPage/src/App.tsx`)
```typescript
function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-900">
        <Header />
        <main>
          <Hero />
          <Services />
          <About />
        </main>
        <Footer />
      </div>
    </Router>
  )
}
```

**Functionality**:
- Sets up routing for the landing page
- Provides dark theme layout structure
- Renders marketing sections in sequence

##### Hero Section (`landingPage/src/sections/Hero.tsx`)
```typescript
export default function Hero() {
  const handleLoginRedirect = () => {
    window.location.href = 'http://localhost:3000/login'
  }

  const handleGetQuoteRedirect = () => {
    window.location.href = 'http://localhost:3000/login'
  }
```

**UI Elements**:
- **Trust Badge**: Displays "Trusted Healthcare Coverage Since 1982"
- **Main Headline**: "From here. For wherever you are."
- **CTA Buttons**: "Find Your Plan" and "Member Login" with hover animations
- **Statistics Cards**: Shows 32 counties, 1M+ members, 40+ years
- **Feature Highlights**: Telehealth, Prescription Coverage, Preventive Care, 24/7 Support

**Key Functions**:
- `handleLoginRedirect()`: Redirects to portal login page
- `handleGetQuoteRedirect()`: Redirects to portal for plan selection

---

### 2. Portal Application

**Location**: `frontend/src/`  
**Port**: 5173  
**Purpose**: Main healthcare management portal

#### Core Components

##### App Component (`frontend/src/App.tsx`)
```typescript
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
```

**State Management**:
- **user**: Currently authenticated user data
- **isLoading**: Authentication loading state
- **loginError**: Login error messages

**Key Functions**:
```typescript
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
```

**Authentication Flow**:
1. Makes POST request to `/api/auth/login`
2. Validates response and extracts user data
3. Stores JWT token and user info in localStorage
4. Updates application state with authenticated user

##### Layout Component (`frontend/src/components/Layout.tsx`)
```typescript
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
```

**UI Elements**:
- **Sidebar Navigation**: Fixed sidebar with navigation links
- **Header Bar**: User greeting, system status, logout button
- **Main Content Area**: Renders child components
- **Mobile Menu**: Responsive hamburger menu for mobile devices

**Navigation Menu Items**:
```typescript
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home, current: pathname === '/dashboard' },
  { name: 'Claims', href: '/claims', icon: FileText, current: pathname === '/claims' },
  { name: 'Providers', href: '/providers', icon: Users, current: pathname === '/providers' },
  { name: 'Profile', href: '/profile', icon: User, current: pathname === '/profile' },
  { name: 'Appointments', href: '/appointments', icon: Calendar, current: pathname === '/appointments' }
]
```

**Key Functions**:
- **Mobile Menu Toggle**: Controls sidebar visibility on mobile
- **Active Route Highlighting**: Shows current page in navigation
- **User Status Display**: Shows welcome message and online status

---

## Page Components

### 1. Login Page (`frontend/src/pages/Login.tsx`)

#### Interface
```typescript
interface LoginProps {
  onLogin: (email: string, password: string) => Promise<void>
  isLoading?: boolean
  error?: string
}
```

#### UI Elements
- **Email Input Field**: Email validation and state management
- **Password Input Field**: Password with show/hide toggle
- **Login Button**: Submit handler with loading state
- **Demo Accounts Section**: Pre-configured test accounts

#### Code Example - Password Toggle
```typescript
const [showPassword, setShowPassword] = useState(false)

<div className="relative">
  <input
    id="password"
    name="password"
    type={showPassword ? 'text' : 'password'}
    autoComplete="current-password"
    required
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="form-input pr-10"
    placeholder="Enter your password"
    disabled={isLoading}
  />
  <button
    type="button"
    className="absolute inset-y-0 right-0 pr-3 flex items-center"
    onClick={() => setShowPassword(!showPassword)}
    disabled={isLoading}
  >
    {showPassword ? (
      <EyeOff className="h-5 w-5 text-gray-400" />
    ) : (
      <Eye className="h-5 w-5 text-gray-400" />
    )}
  </button>
</div>
```

#### Demo Accounts Display
```typescript
<div className="mt-6 space-y-3">
  <div className="bg-gray-700 rounded-lg p-3">
    <h4 className="text-sm font-medium text-white">Test Member</h4>
    <p className="text-xs text-gray-300 mt-1">
      Email: john.doe@email.com<br />
      Password: Password123!
    </p>
  </div>
  <div className="bg-gray-700 rounded-lg p-3">
    <h4 className="text-sm font-medium text-white">Test Provider</h4>
    <p className="text-xs text-gray-300 mt-1">
      Email: jane.smith@email.com<br />
      Password: Password123!
    </p>
  </div>
</div>
```

**Functions**:
- `handleSubmit()`: Processes login form submission
- Form validation and error handling
- Loading state management

---

### 2. Dashboard Page (`frontend/src/pages/Dashboard.tsx`)

#### Main Features
- **Welcome Header**: Personalized greeting with system status
- **Statistics Cards**: Claims overview, deductible tracking, upcoming visits
- **Recent Activity**: Latest claims and health updates  
- **Quick Actions**: Navigation shortcuts

#### UI Elements

##### Header Section
```typescript
<div className="bg-gray-800 border border-gray-700 rounded-xl p-8 shadow-xl">
  <div className="flex items-center justify-between">
    <div className="flex items-center">
      <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mr-4">
        <Shield className="w-6 h-6 text-white" />
      </div>
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome to Blue KC</h1>
        <p className="text-gray-400 mt-1">Health Insurance Kansas City Portal</p>
      </div>
    </div>
    <div className="flex items-center space-x-4">
      <div className="text-right">
        <p className="text-sm text-gray-400">System Status</p>
        <div className="flex items-center mt-1">
          <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
          <span className="text-sm text-green-400 font-medium">Online</span>
        </div>
      </div>
      <div className="bg-gray-700 rounded-lg p-3">
        <p className="text-xs text-gray-400 mb-1">Member ID</p>
        <p className="text-sm font-mono text-white">BKC-2024-001</p>
        <div className="flex items-center mt-2">
          <Star className="w-3 h-3 text-blue-400 mr-1" />
          <span className="text-xs text-blue-300">Gold Member</span>
        </div>
      </div>
    </div>
  </div>
</div>
```

##### Statistics Cards
```typescript
// Claims Summary Card
<div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
  <div className="flex items-center justify-between mb-4">
    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
      <FileText className="w-5 h-5 text-white" />
    </div>
    <span className="text-xs text-blue-400 bg-blue-900/30 px-2 py-1 rounded">This Year</span>
  </div>
  <div>
    <p className="text-gray-400 text-sm mb-1">Total Claims</p>
    <p className="text-2xl font-bold text-white">12</p>
    <p className="text-xs text-gray-500 mt-2 flex items-center">
      <TrendingUp className="w-3 h-3 mr-1" />
      3 pending review
    </p>
  </div>
</div>

// Deductible Tracking Card  
<div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
  <div className="flex items-center justify-between mb-4">
    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
      <DollarSign className="w-5 h-5 text-white" />
    </div>
    <span className="text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded">Met</span>
  </div>
  <div>
    <p className="text-gray-400 text-sm mb-1">Deductible</p>
    <p className="text-2xl font-bold text-white">$2,850</p>
    <p className="text-xs text-gray-500 mt-2">
      Out of $10,000
    </p>
  </div>
</div>

// Upcoming Visit Card
<div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
  <div className="flex items-center justify-between mb-4">
    <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
      <Calendar className="w-5 h-5 text-white" />
    </div>
    <span className="text-xs text-orange-400 bg-orange-900/30 px-2 py-1 rounded">Next</span>
  </div>
  <div>
    <p className="text-gray-400 text-sm mb-1">Upcoming Visit</p>
    <p className="text-2xl font-bold text-white">Dec 15</p>
    <p className="text-xs text-gray-500 mt-2 flex items-center">
      <Clock className="w-3 h-3 mr-1" />
      Annual checkup
    </p>
  </div>
</div>
```

##### Recent Activity Section
```typescript
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
  <div className="flex items-center justify-between mb-6">
    <h2 className="text-xl font-bold text-white flex items-center">
      <Activity className="w-5 h-5 mr-2" />
      Recent Activity
    </h2>
    <button className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center">
      View All <ChevronRight className="w-4 h-4 ml-1" />
    </button>
  </div>
  
  <div className="space-y-4">
    {/* Lab Work Activity */}
    <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
      <div className="flex items-center">
        <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center mr-3">
          <Clock className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm">Lab Work</p>
          <p className="text-gray-400 text-xs">Quest Diagnostics</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-yellow-400 text-sm font-medium">Pending</p>
        <p className="text-gray-500 text-xs">Nov 30</p>
      </div>
    </div>

    {/* Specialist Visit Activity */}
    <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
      <div className="flex items-center">
        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mr-3">
          <Activity className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-white font-medium text-sm">Specialist Visit</p>
          <p className="text-gray-400 text-xs">Dr. Michael Chen</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-green-400 text-sm font-medium">Completed</p>
        <p className="text-gray-500 text-xs">Nov 28</p>
      </div>
    </div>
  </div>
</div>
```

**Key Functions**:
- Real-time status updates
- Data aggregation for statistics
- Navigation to detailed views

---

### 3. Claims Management Page (`frontend/src/pages/Claims.tsx`)

#### Interface Definitions
```typescript
interface Claim {
  id: number
  claimNumber: string
  serviceDate: string
  claimType: string
  providerName?: string
  billedAmount: number
  coveredAmount?: number
  patientResponsibility?: number
  status: string
  statusReason?: string
  processedDate?: string
}

interface Provider {
  id: number
  name: string
  specialty?: string
}
```

#### Main Features
- **Claims Dashboard**: Overview statistics and summary cards
- **Claims List**: Searchable and filterable claims table
- **Submit New Claim**: Modal form for claim submission
- **Status Tracking**: Visual indicators for claim progress

#### UI Elements

##### Statistics Dashboard
```typescript
// Approved Claims Card
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-green-400">Approved Claims</p>
      <p className="text-2xl font-bold text-white">${approvedAmount.toLocaleString()}</p>
      <p className="text-xs text-gray-400 mt-1">
        <TrendingUp className="w-3 h-3 inline mr-1" />
        Ready for payment
      </p>
    </div>
    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
      <CheckCircle className="w-6 h-6 text-white" />
    </div>
  </div>
</div>

// Pending Claims Card
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-yellow-400">Pending Claims</p>
      <p className="text-2xl font-bold text-white">{pendingClaims}</p>
      <p className="text-xs text-gray-400 mt-1">
        <Clock className="w-3 h-3 inline mr-1" />
        Under review
      </p>
    </div>
    <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-2xl flex items-center justify-center">
      <AlertCircle className="w-6 h-6 text-white" />
    </div>
  </div>
</div>
```

##### Claims List with Search and Filter
```typescript
// Search and Filter Controls
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-6">
  <div className="flex flex-col lg:flex-row gap-4">
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        type="text"
        placeholder="Search claims by number, provider, or type..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="form-input w-full pl-10"
      />
    </div>
    
    <div className="relative">
      <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="form-input pl-10"
      >
        <option value="all">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="denied">Denied</option>
        <option value="processing">Processing</option>
      </select>
    </div>
  </div>
</div>

// Individual Claim Card
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-all duration-300">
  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
    <div className="flex-1 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold text-white mb-2">{claim.claimNumber}</h3>
          <div className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-lg ${getStatusColor(claim.status)}`}>
            {getStatusIcon(claim.status)}
            <span className="ml-1 capitalize">{claim.status}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">${claim.billedAmount.toLocaleString()}</p>
          <p className="text-sm text-gray-400">Billed Amount</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
        <div className="flex items-center">
          <Building className="w-4 h-4 mr-2" />
          {claim.providerName || 'Provider N/A'}
        </div>
        <div className="flex items-center">
          <Calendar className="w-4 h-4 mr-2" />
          {new Date(claim.serviceDate).toLocaleDateString()}
        </div>
        <div className="flex items-center">
          <FileText className="w-4 h-4 mr-2" />
          {claim.claimType}
        </div>
      </div>
      
      {claim.coveredAmount && (
        <div className="pt-3 border-t border-gray-700">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Covered Amount</p>
              <p className="text-green-400 font-medium">${claim.coveredAmount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-400">Your Responsibility</p>
              <p className="text-orange-400 font-medium">${claim.patientResponsibility?.toLocaleString() || '0'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
</div>
```

##### Submit New Claim Modal
```typescript
// Claim Submission Form
{showSubmitModal && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
      <h2 className="text-2xl font-bold text-white mb-6">Submit New Claim</h2>
      
      <form onSubmit={handleSubmitClaim} className="space-y-6">
        {/* Provider Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Healthcare Provider *
          </label>
          <select
            value={claimForm.providerId}
            onChange={(e) => setClaimForm({...claimForm, providerId: e.target.value})}
            className="form-input w-full"
            required
          >
            <option value="">Select a provider</option>
            {providers.map(provider => (
              <option key={provider.id} value={provider.id}>
                {provider.name} - {provider.specialty}
              </option>
            ))}
          </select>
        </div>

        {/* Service Date */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Service Date *
          </label>
          <input
            type="date"
            value={claimForm.serviceDate}
            onChange={(e) => setClaimForm({...claimForm, serviceDate: e.target.value})}
            className="form-input w-full"
            max={new Date().toISOString().split('T')[0]}
            required
          />
        </div>

        {/* Claim Type */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Claim Type *
          </label>
          <select
            value={claimForm.claimType}
            onChange={(e) => setClaimForm({...claimForm, claimType: e.target.value})}
            className="form-input w-full"
            required
          >
            <option value="">Select claim type</option>
            <option value="Medical">Medical</option>
            <option value="Prescription">Prescription</option>
            <option value="Dental">Dental</option>
            <option value="Vision">Vision</option>
          </select>
        </div>

        {/* Billed Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Billed Amount *
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">$</span>
            <input
              type="number"
              value={claimForm.billedAmount}
              onChange={(e) => setClaimForm({...claimForm, billedAmount: e.target.value})}
              className="form-input w-full pl-8"
              min="0"
              step="0.01"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Description
          </label>
          <textarea
            value={claimForm.description}
            onChange={(e) => setClaimForm({...claimForm, description: e.target.value})}
            className="form-input w-full"
            rows={3}
            placeholder="Describe the service or treatment"
          />
        </div>

        {/* Submit Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            type="button"
            onClick={() => setShowSubmitModal(false)}
            className="flex-1 px-4 py-2 text-gray-300 bg-gray-700 border border-gray-600 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 btn-primary"
          >
            {submitting ? 'Submitting...' : 'Submit Claim'}
          </button>
        </div>
      </form>
    </div>
  </div>
)}
```

#### Key Functions

##### Fetch Claims Data
```typescript
const fetchClaims = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch('http://localhost:5000/api/claims', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (response.ok) {
      const data = await response.json()
      setClaims(data)
    }
  } catch (error) {
    console.error('Error fetching claims:', error)
  } finally {
    setLoading(false)
  }
}
```

##### Submit New Claim
```typescript
const handleSubmitClaim = async (e: React.FormEvent) => {
  e.preventDefault()
  setSubmitting(true)
  
  try {
    const token = localStorage.getItem('token')
    const response = await fetch('http://localhost:5000/api/claims', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        providerId: parseInt(claimForm.providerId),
        serviceDate: claimForm.serviceDate,
        claimType: claimForm.claimType,
        billedAmount: parseFloat(claimForm.billedAmount),
        description: claimForm.description
      })
    })

    if (response.ok) {
      setShowSubmitModal(false)
      resetClaimForm()
      fetchClaims()
      alert('Claim submitted successfully!')
    } else {
      const error = await response.json()
      alert(error.message || 'Failed to submit claim')
    }
  } catch (error) {
    console.error('Error submitting claim:', error)
    alert('Failed to submit claim')
  } finally {
    setSubmitting(false)
  }
}
```

##### Status Utilities
```typescript
const getStatusIcon = (status: string) => {
  switch (status) {
    case 'Approved':
      return <CheckCircle className="w-4 h-4 text-green-500" />
    case 'Denied':
      return <XCircle className="w-4 h-4 text-red-500" />
    case 'Processing':
      return <Clock className="w-4 h-4 text-blue-500" />
    default:
      return <AlertCircle className="w-4 h-4 text-yellow-500" />
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Approved':
      return 'bg-green-900/30 text-green-400 border-green-700'
    case 'Denied':
      return 'bg-red-900/30 text-red-400 border-red-700'
    case 'Processing':
      return 'bg-blue-900/30 text-blue-400 border-blue-700'
    default:
      return 'bg-yellow-900/30 text-yellow-400 border-yellow-700'
  }
}
```

---

### 4. Provider Directory Page (`frontend/src/pages/Providers.tsx`)

#### Interface Definitions
```typescript
interface Provider {
  id: number
  name: string
  specialty: string
  address: string
  phone: string
  rating: number
  acceptingNewPatients: boolean
  distance?: number
}
```

#### Main Features
- **Provider Search**: Name, specialty, and location-based search
- **Specialty Filtering**: Filter by medical specialties
- **Provider Cards**: Detailed provider information
- **Appointment Booking**: Direct integration with appointment system

#### UI Elements

##### Hero Section with Statistics
```typescript
<div className="relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 rounded-3xl" />
  <div className="absolute inset-0 bg-grid-pattern opacity-5" />
  <div className="relative p-8 sm:p-12">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center animate-float">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Provider Directory</h1>
            <p className="text-gray-300 mt-2">Find and connect with healthcare professionals</p>
          </div>
        </div>
      </div>
      <button 
        className="btn-primary mt-6 sm:mt-0"
        onClick={() => navigate('/appointments')}
      >
        <Calendar className="w-5 h-5 mr-2" />
        Book Appointment
      </button>
    </div>
  </div>
</div>
```

##### Statistics Cards
```typescript
// Total Providers Card
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-blue-400">Total Providers</p>
      <p className="text-2xl font-bold text-white">{totalProviders}</p>
      <p className="text-xs text-gray-400 mt-1">In your network</p>
    </div>
    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
      <Building className="w-6 h-6 text-white" />
    </div>
  </div>
</div>

// Accepting Patients Card
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-green-400">Accepting Patients</p>
      <p className="text-2xl font-bold text-white">{acceptingPatients}</p>
      <p className="text-xs text-gray-400 mt-1">
        <UserCheck className="w-3 h-3 inline mr-1" />
        Available now
      </p>
    </div>
    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
      <UserCheck className="w-6 h-6 text-white" />
    </div>
  </div>
</div>

// Average Rating Card
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-yellow-400">Average Rating</p>
      <p className="text-2xl font-bold text-white">{averageRating.toFixed(1)}</p>
      <p className="text-xs text-gray-400 mt-1">
        <Star className="w-3 h-3 inline mr-1" />
        Patient satisfaction
      </p>
    </div>
    <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-2xl flex items-center justify-center">
      <Star className="w-6 h-6 text-white" />
    </div>
  </div>
</div>
```

##### Search and Filter Interface
```typescript
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
  <div className="flex flex-col sm:flex-row gap-4">
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        type="text"
        placeholder="Search by name, specialty, or location..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="form-input w-full pl-10 pr-4"
      />
    </div>
    <div className="relative">
      <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      <select
        value={specialtyFilter}
        onChange={(e) => setSpecialtyFilter(e.target.value)}
        className="form-input pl-10 pr-8"
        aria-label="Filter providers by specialty"
        title="Filter providers by specialty"
      >
        <option value="all">All Specialties</option>
        {uniqueSpecialties.map(specialty => (
          <option key={specialty} value={specialty}>{specialty}</option>
        ))}
      </select>
    </div>
  </div>
</div>
```

##### Provider Cards
```typescript
{filteredProviders.map((provider) => (
  <div key={provider.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-all duration-300">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1 space-y-4">
        <div className="flex items-start space-x-4">
          <div className={`w-14 h-14 bg-gradient-to-r ${getSpecialtyGradient(provider.specialty)} rounded-2xl flex items-center justify-center text-white`}>
            {getSpecialtyIcon(provider.specialty)}
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="text-xl font-bold text-white">{provider.name}</h3>
              {provider.acceptingNewPatients && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-900/30 text-green-400 rounded-lg border border-green-700">
                  <Zap className="w-3 h-3 mr-1" />
                  Accepting Patients
                </span>
              )}
            </div>
            
            <div className="space-y-2">
              <div className={`inline-flex items-center px-3 py-1 text-sm font-medium bg-gradient-to-r ${getSpecialtyGradient(provider.specialty)} text-white rounded-lg`}>
                {getSpecialtyIcon(provider.specialty)}
                <span className="ml-2">{provider.specialty}</span>
              </div>
              
              <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {provider.address}
                </div>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 mr-1" />
                  {provider.phone}
                </div>
                {provider.distance && (
                  <div className="flex items-center text-blue-400">
                    <MapPin className="w-4 h-4 mr-1" />
                    {provider.distance} miles away
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 sm:mt-0 sm:ml-6 flex flex-col items-end space-y-3">
        <div className="flex items-center space-x-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-5 h-5 ${
                i < Math.floor(provider.rating)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-600'
              }`}
            />
          ))}
          <span className="text-sm text-gray-400 ml-2">({provider.rating})</span>
        </div>
        
        <button 
          className="btn-primary"
          onClick={() => navigate('/appointments', { state: { selectedProviderId: provider.id } })}
        >
          <Calendar className="w-4 h-4 mr-2" />
          Book Appointment
        </button>
      </div>
    </div>
  </div>
))}
```

#### Key Functions

##### Specialty Icon Mapping
```typescript
const getSpecialtyIcon = (specialty: string) => {
  switch (specialty.toLowerCase()) {
    case 'cardiology':
      return <Heart className="w-5 h-5" />
    case 'neurology':
      return <Brain className="w-5 h-5" />
    case 'ophthalmology':
      return <Eye className="w-5 h-5" />
    case 'internal medicine':
      return <Activity className="w-5 h-5" />
    default:
      return <Stethoscope className="w-5 h-5" />
  }
}

const getSpecialtyGradient = (specialty: string) => {
  switch (specialty.toLowerCase()) {
    case 'cardiology':
      return 'from-red-500 to-pink-600'
    case 'neurology':
      return 'from-purple-500 to-indigo-600'
    case 'ophthalmology':
      return 'from-blue-500 to-cyan-600'
    case 'internal medicine':
      return 'from-green-500 to-emerald-600'
    default:
      return 'from-gray-500 to-slate-600'
  }
}
```

##### Provider Search and Filtering
```typescript
const filteredProviders = providers.filter(provider => {
  const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       provider.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       provider.address.toLowerCase().includes(searchTerm.toLowerCase())
  const matchesSpecialty = specialtyFilter === 'all' || provider.specialty === specialtyFilter
  return matchesSearch && matchesSpecialty
})

const fetchProviders = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/providers', {
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (response.ok) {
      const data = await response.json()
      setProviders(data)
    }
  } catch (error) {
    console.error('Error fetching providers:', error)
  } finally {
    setLoading(false)
  }
}
```

---

### 5. Appointments Page (`frontend/src/pages/Appointments.tsx`)

#### Interface Definitions
```typescript
interface Appointment {
  id: number
  appointmentDate: string
  durationMinutes: number
  appointmentType?: string
  reason?: string
  status: string
  notes?: string
  provider: {
    id: number
    name: string
    specialty?: string
    practiceName?: string
  }
}

interface Provider {
  id: number
  name: string
  specialty?: string
  practiceName?: string
}
```

#### Main Features
- **Appointment Calendar**: View scheduled appointments
- **Book New Appointment**: Modal form with provider and time selection
- **Appointment Management**: Cancel and reschedule appointments
- **Provider Integration**: Links with provider directory

#### UI Elements

##### Header with Booking Button
```typescript
<div className="flex justify-between items-center mb-8">
  <div>
    <h1 className="text-3xl font-bold text-white mb-2">My Appointments</h1>
    <p className="text-gray-400">Manage your healthcare appointments</p>
  </div>
  <button
    onClick={() => setShowBookingModal(true)}
    className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
  >
    <Plus className="h-5 w-5 mr-2" />
    Book Appointment
  </button>
</div>
```

##### Appointment Booking Modal
```typescript
{showBookingModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
      <h2 className="text-xl font-bold text-white mb-4">Book New Appointment</h2>
      <form onSubmit={handleBookAppointment} className="space-y-4">
        {/* Provider Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Provider
          </label>
          <select
            value={appointmentForm.providerId}
            onChange={(e) => setAppointmentForm({...appointmentForm, providerId: e.target.value})}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            title="Select a healthcare provider"
          >
            <option value="">Select a provider</option>
            {providers.map(provider => (
              <option key={provider.id} value={provider.id}>
                {provider.name} - {provider.specialty}
              </option>
            ))}
          </select>
        </div>

        {/* Date Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Date
          </label>
          <input
            type="date"
            value={appointmentForm.appointmentDate}
            onChange={(e) => setAppointmentForm({...appointmentForm, appointmentDate: e.target.value})}
            min={new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            title="Select appointment date"
          />
        </div>

        {/* Time Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Time
          </label>
          <input
            type="time"
            value={appointmentForm.appointmentTime}
            onChange={(e) => setAppointmentForm({...appointmentForm, appointmentTime: e.target.value})}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            title="Select appointment time"
          />
        </div>

        {/* Reason for Visit */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Reason for Visit
          </label>
          <textarea
            value={appointmentForm.reason}
            onChange={(e) => setAppointmentForm({...appointmentForm, reason: e.target.value})}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="Describe your reason for the appointment..."
          />
        </div>

        <div className="flex space-x-3">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
          >
            Book Appointment
          </button>
          <button
            type="button"
            onClick={() => setShowBookingModal(false)}
            className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
)}
```

##### Appointment Cards
```typescript
{appointments.map((appointment) => (
  <div key={appointment.id} className="bg-gray-800 rounded-lg border border-gray-700 p-6">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="flex items-center space-x-4 mb-4">
          <span className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-lg border ${getStatusColor(appointment.status)}`}>
            {getStatusIcon(appointment.status)}
            <span className="ml-1">{appointment.status}</span>
          </span>
        </div>
        
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white">
            {appointment.appointmentType || 'General Appointment'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-400">
            <div className="flex items-center">
              <User className="w-4 h-4 mr-2" />
              <span>
                {appointment.provider.name}
                {appointment.provider.specialty && ` - ${appointment.provider.specialty}`}
              </span>
            </div>
            
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              {new Date(appointment.appointmentDate).toLocaleDateString()}
            </div>
            
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              {new Date(appointment.appointmentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              {' '}({appointment.durationMinutes} min)
            </div>

            {appointment.provider.practiceName && (
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                {appointment.provider.practiceName}
              </div>
            )}
          </div>

          {appointment.reason && (
            <div className="mt-3">
              <p className="text-gray-300">
                <span className="font-medium">Reason:</span> {appointment.reason}
              </p>
            </div>
          )}
        </div>
      </div>

      {appointment.status !== 'Cancelled' && appointment.status !== 'Completed' && (
        <button
          onClick={() => cancelAppointment(appointment.id)}
          className="ml-4 px-4 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
        >
          Cancel
        </button>
      )}
    </div>
  </div>
))}
```

#### Key Functions

##### Book Appointment
```typescript
const handleBookAppointment = async (e: React.FormEvent) => {
  e.preventDefault()
  
  try {
    const token = localStorage.getItem('token')
    if (!token) return

    // Combine date and time
    const appointmentDateTime = new Date(`${appointmentForm.appointmentDate}T${appointmentForm.appointmentTime}`)

    const response = await fetch('http://localhost:5000/api/appointments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        providerId: parseInt(appointmentForm.providerId),
        appointmentDate: appointmentDateTime.toISOString(),
        durationMinutes: 30,
        appointmentType: 'Consultation',
        reason: appointmentForm.reason
      })
    })

    if (response.ok) {
      setShowBookingModal(false)
      setAppointmentForm({
        providerId: '',
        appointmentDate: '',
        appointmentTime: '',
        reason: ''
      })
      fetchAppointments() // Refresh the list
      alert('Appointment booked successfully!')
    } else {
      const error = await response.json()
      alert(error.message || 'Failed to book appointment')
    }
  } catch (error) {
    console.error('Error booking appointment:', error)
    alert('Failed to book appointment')
  }
}
```

##### Cancel Appointment
```typescript
const cancelAppointment = async (id: number) => {
  if (!confirm('Are you sure you want to cancel this appointment?')) return

  try {
    const token = localStorage.getItem('token')
    if (!token) return

    const response = await fetch(`http://localhost:5000/api/appointments/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.ok) {
      fetchAppointments() // Refresh the list
      alert('Appointment cancelled successfully')
    } else {
      alert('Failed to cancel appointment')
    }
  } catch (error) {
    console.error('Error cancelling appointment:', error)
    alert('Failed to cancel appointment')
  }
}
```

##### Status Management
```typescript
const getStatusIcon = (status: string) => {
  switch (status) {
    case 'Confirmed':
      return <CheckCircle className="h-5 w-5 text-green-500" />
    case 'Cancelled':
      return <XCircle className="h-5 w-5 text-red-500" />
    default:
      return <AlertCircle className="h-5 w-5 text-blue-500" />
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Confirmed':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'Cancelled':
      return 'bg-red-100 text-red-800 border-red-200'
    default:
      return 'bg-blue-100 text-blue-800 border-blue-200'
  }
}
```

#### Provider Integration
The appointments page integrates seamlessly with the provider directory. When a user clicks "Book Appointment" from a provider card, they are redirected to the appointments page with the provider pre-selected:

```typescript
// In Providers.tsx
<button 
  className="btn-primary"
  onClick={() => navigate('/appointments', { state: { selectedProviderId: provider.id } })}
>
  <Calendar className="w-4 h-4 mr-2" />
  Book Appointment
</button>

// In Appointments.tsx
useEffect(() => {
  // Check if a provider was selected from the Providers page
  const state = location.state as { selectedProviderId?: number }
  if (state?.selectedProviderId) {
    setAppointmentForm(prev => ({
      ...prev,
      providerId: state.selectedProviderId?.toString() || ''
    }))
    setShowBookingModal(true)
  }
}, [location.state])
```

---

## Frontend Styling and Design System

### Tailwind CSS Configuration
The application uses a consistent design system built with Tailwind CSS:

#### Color Palette
```css
/* Primary Colors */
bg-gray-900    /* Main background */
bg-gray-800    /* Card backgrounds */
bg-gray-700    /* Input backgrounds */
text-white     /* Primary text */
text-gray-400  /* Secondary text */

/* Accent Colors */
bg-blue-600    /* Primary buttons */
text-blue-400  /* Links and accents */
bg-green-600   /* Success states */
bg-yellow-600  /* Warning states */
bg-red-600     /* Error states */
```

#### Component Classes
```css
/* Custom button styles */
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200;
}

.btn-outline {
  @apply inline-flex items-center px-4 py-2 bg-transparent text-white text-sm font-medium rounded-lg border border-gray-600 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors duration-200;
}

/* Form inputs */
.form-input {
  @apply w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent;
}
```

#### Animations
```css
/* Custom animations */
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

/* Gradient text */
.text-gradient {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

### Responsive Design
All components are designed mobile-first with responsive breakpoints:

```typescript
// Example responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Cards adapt from 1 column on mobile to 3 on desktop */}
</div>

// Responsive navigation
<div className="hidden sm:flex items-center space-x-3 ml-4">
  {/* Hidden on mobile, visible on tablet and up */}
</div>
```

### Loading States and Error Handling
Consistent loading and error states across all components:

```typescript
// Loading spinner
{loading && (
  <div className="flex items-center justify-center min-h-96">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
  </div>
)}

// Error display
{error && (
  <div className="bg-red-900/50 border border-red-700/50 rounded-lg p-4">
    <div className="flex">
      <div className="ml-3">
        <p className="text-sm text-red-200">{error}</p>
      </div>
    </div>
  </div>
)}
```

---

*Frontend documentation complete. Next sections cover Backend API and Python Services documentation.*