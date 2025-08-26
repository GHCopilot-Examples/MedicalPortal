# UI Components Overview

The Blue KC Healthcare Portal features a comprehensive set of UI components built with React, TypeScript, and Tailwind CSS. This document provides detailed information about each component with direct code references.

## Component Architecture

The UI is organized into two main applications:
1. **Landing Page** - Marketing website ([`/landingPage/src/`](../../landingPage/src/))
2. **Main Portal** - Healthcare dashboard ([`/frontend/src/`](../../frontend/src/))

## Landing Page Components

### Hero Section
**File**: [`/landingPage/src/sections/Hero.tsx`](../../landingPage/src/sections/Hero.tsx)

The hero section is the main landing area featuring:
- **Company Branding**: Blue KC logo with shield icon
- **Trust Badge**: "Trusted Healthcare Coverage Since 1982"
- **Main Headline**: "From here. For wherever you are."
- **Call-to-Action Buttons**: "Find Your Plan" and "Member Login"
- **Statistics**: 32 counties, 1M+ members served, 24/7 support

**Key UI Elements:**
```tsx
// Trust badge with shield icon
<div className="inline-flex items-center rounded-full bg-blue-900/30 px-4 py-2 text-sm text-blue-300 ring-1 ring-blue-600/20 mb-8">
  <Shield className="w-4 h-4 mr-2" />
  Trusted Healthcare Coverage Since 1982
</div>

// Primary CTA button with hover animation
<button
  onClick={handleGetQuoteRedirect}
  className="btn-primary group"
>
  Find Your Plan
  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
</button>
```

**Navigation Actions:**
- **Find Your Plan**: Redirects to login portal
- **Member Login**: Direct access to healthcare dashboard

### Services Section
**File**: [`/landingPage/src/sections/Services.tsx`](../../landingPage/src/sections/Services.tsx)

Comprehensive service overview with:
- **Individual & Family Plans**: Comprehensive health insurance
- **Employer Group Plans**: Business health insurance solutions
- **Medicare Plans**: Medicare Advantage and Supplement plans
- **Spira Care Centers**: Advanced primary care locations

**Service Card Structure:**
```tsx
{services.map((service) => {
  const Icon = service.icon
  return (
    <div key={service.name} className="bg-gray-800 border border-gray-700 rounded-xl p-8">
      <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mb-6">
        <Icon className="w-8 h-8 text-white" />
      </div>
      <h3 className="text-xl font-bold text-white mb-4">{service.name}</h3>
      <p className="text-gray-300 mb-6">{service.description}</p>
    </div>
  )
})}
```

### About Section
**File**: [`/landingPage/src/sections/About.tsx`](../../landingPage/src/sections/About.tsx)

Company information and values presentation.

## Main Portal Components

### Layout Component
**File**: [`/frontend/src/components/Layout.tsx`](../../frontend/src/components/Layout.tsx)

The main layout wrapper provides:
- **Responsive Navigation**: Desktop sidebar, mobile overlay
- **User Information**: Welcome message and user status
- **Logout Functionality**: Secure session termination

**Navigation Structure:**
```tsx
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Claims', href: '/claims', icon: FileText },
  { name: 'Providers', href: '/providers', icon: Users },
  { name: 'Appointments', href: '/appointments', icon: Calendar }
]
```

**Mobile Navigation:**
- **Hamburger Menu**: Three-line menu icon
- **Overlay Sidebar**: Full-screen navigation on mobile
- **Touch-Friendly**: Optimized for mobile interaction

### Login Component
**File**: [`/frontend/src/pages/Login.tsx`](../../frontend/src/pages/Login.tsx)

Secure authentication interface featuring:
- **Blue KC Branding**: Company logo and healthcare focus
- **Form Validation**: Email and password validation
- **Demo Accounts**: Pre-configured test accounts
- **Loading States**: Spinner during authentication
- **Error Handling**: User-friendly error messages

**Demo Account Display:**
```tsx
<div className="mt-6 space-y-3">
  <div className="bg-gray-700 rounded-lg p-3">
    <h4 className="text-sm font-medium text-white">Test Member</h4>
    <p className="text-xs text-gray-300 mt-1">
      Email: john.doe@email.com<br />
      Password: Password123!
    </p>
  </div>
</div>
```

## Dashboard Components

### Dashboard Overview
**File**: [`/frontend/src/pages/Dashboard.tsx`](../../frontend/src/pages/Dashboard.tsx)

Comprehensive healthcare dashboard featuring:

#### Header Section
- **Professional Branding**: Blue KC with shield logo
- **User Welcome**: Personalized greeting
- **Coverage Information**: Active plan details

#### Metrics Cards
- **Total Claims**: Current year claim count with trend indicators
- **Approved Amount**: Total approved claim value
- **Pending Claims**: Claims awaiting processing
- **Next Appointment**: Upcoming appointment details

**Metric Card Example:**
```tsx
<div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-blue-400">Total Claims</p>
      <p className="text-2xl font-bold text-white">{totalClaims}</p>
      <p className="text-xs text-gray-400 mt-1">
        <TrendingUp className="w-3 h-3 inline mr-1" />
        +2 this month
      </p>
    </div>
    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
      <FileText className="w-6 h-6 text-white" />
    </div>
  </div>
</div>
```

#### Quick Actions
Three primary action cards:
1. **Submit New Claim**: File claim for medical services
2. **Find Care**: Access provider directory
3. **Health Tools**: Wellness and prevention resources

#### Recent Activity
- **Recent Claims**: Latest claim submissions with status
- **Important Notifications**: System alerts and updates

## Claims Management

### Claims Component
**File**: [`/frontend/src/pages/Claims.tsx`](../../frontend/src/pages/Claims.tsx)

Comprehensive claims management interface:

#### Claims Statistics
- **Total Claims**: Lifetime claim count
- **Approved Amount**: Total approved value with payment status
- **Pending Claims**: Claims under review
- **Average Processing**: Time metrics

#### Claims List
- **Status Indicators**: Visual status with color coding
- **Provider Information**: Healthcare provider details
- **Claim Details**: Service dates, amounts, descriptions
- **Action Buttons**: View details, track status

**Status Icon Mapping:**
```tsx
const getStatusIcon = (status: string) => {
  switch (status) {
    case 'Approved':
      return <CheckCircle className="h-5 w-5 text-green-500" />
    case 'Denied':
      return <XCircle className="h-5 w-5 text-red-500" />
    case 'Pending':
      return <Clock className="h-5 w-5 text-yellow-500" />
    case 'Under Review':
      return <AlertCircle className="h-5 w-5 text-blue-500" />
  }
}
```

## Provider Directory

### Providers Component
**File**: [`/frontend/src/pages/Providers.tsx`](../../frontend/src/pages/Providers.tsx)

Healthcare provider search and directory:

#### Search and Filter
- **Name Search**: Provider name lookup
- **Specialty Filter**: Medical specialty filtering
- **Location Filter**: Geographic area selection
- **Availability Filter**: Accepting new patients

#### Provider Statistics
- **Total Providers**: Network provider count
- **Accepting Patients**: Available providers
- **Average Rating**: Provider rating metrics

#### Provider Cards
- **Provider Information**: Name, specialty, practice
- **Contact Details**: Phone and address
- **Ratings**: Star ratings and patient reviews
- **Booking Integration**: Direct appointment scheduling

**Provider Card Structure:**
```tsx
<div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
  <div className="flex justify-between items-start mb-4">
    <div>
      <h3 className="text-lg font-semibold text-white">{provider.name}</h3>
      <p className="text-blue-400 text-sm">{provider.specialty}</p>
    </div>
    <div className="flex items-center">
      <Star className="w-4 h-4 text-yellow-500 mr-1" />
      <span className="text-white text-sm">{provider.rating}</span>
    </div>
  </div>
</div>
```

## Appointment Management

### Appointments Component
**File**: [`/frontend/src/pages/Appointments.tsx`](../../frontend/src/pages/Appointments.tsx)

Complete appointment booking and management system:

#### Booking Modal
- **Provider Selection**: Dropdown with network providers
- **Date Picker**: Calendar-based date selection
- **Time Selection**: Available time slots
- **Reason Input**: Visit reason description

#### Appointment List
- **Status Tracking**: Confirmed, cancelled, completed
- **Appointment Details**: Provider, date, time, duration
- **Action Buttons**: Cancel appointment (when applicable)

**Booking Form Structure:**
```tsx
<form onSubmit={handleBookAppointment} className="space-y-4">
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-1">Provider</label>
    <select
      value={appointmentForm.providerId}
      onChange={(e) => setAppointmentForm({...appointmentForm, providerId: e.target.value})}
      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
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
</form>
```

## Design System

### Color Scheme
The application uses a professional healthcare color palette:
- **Primary Blue**: #3B82F6 (blue-600)
- **Secondary Blue**: #6366F1 (indigo-600)
- **Success Green**: #10B981 (emerald-600)
- **Warning Yellow**: #F59E0B (amber-600)
- **Error Red**: #EF4444 (red-600)
- **Background**: #111827 (gray-900)

### Typography
- **Headings**: Font weight 600-700, various sizes
- **Body Text**: Font weight 400, gray-300 color
- **Labels**: Font weight 500, smaller sizes
- **Code**: Monospace font for technical content

### Icons
**Lucide React** icon library provides:
- **Navigation Icons**: Home, FileText, Users, Calendar
- **Status Icons**: CheckCircle, XCircle, AlertCircle, Clock
- **Action Icons**: Plus, Search, Filter, ChevronRight
- **Healthcare Icons**: Heart, Shield, Stethoscope, Activity

### Responsive Design
- **Mobile First**: Tailwind CSS mobile-first approach
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Grid System**: CSS Grid and Flexbox for layouts
- **Touch Targets**: Minimum 44px touch targets on mobile

---

*See also: [Landing Page Documentation](Landing-Page-Documentation.md), [Main Portal Documentation](Main-Portal-Documentation.md)*