import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { 
  FileText, 
  Plus, 
  Search, 
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  Calendar,
  Building,
  Zap,
  TrendingUp
} from 'lucide-react'

interface Claim {
  id: number
  claimNumber: string
  serviceDate: string
  providerName: string | null
  claimType: string
  billedAmount: number
  coveredAmount?: number | null
  patientResponsibility?: number | null
  status: string
  statusReason?: string | null
  processedDate?: string | null
}

interface Provider {
  id: number
  name: string
  specialty: string
  practiceName?: string
}

export default function Claims() {
  const [searchParams] = useSearchParams()
  const [claims, setClaims] = useState<Claim[]>([])
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  const [claimForm, setClaimForm] = useState({
    providerId: '',
    serviceDate: '',
    claimType: 'Medical',
    billedAmount: '',
    description: ''
  })

  useEffect(() => {
    fetchClaims()
    fetchProviders()
    
    // Check if we should open the new claim modal from dashboard
    if (searchParams.get('action') === 'new-claim') {
      setShowSubmitModal(true)
    }
  }, [searchParams])

  const fetchClaims = async () => {
    try {
      // Use demo endpoint to show claims without requiring authentication
      const response = await fetch('http://localhost:5000/api/claims/demo', {
        headers: {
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

  const fetchProviders = async () => {
    try {
      // Providers endpoint is now public with AllowAnonymous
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
    }
  }

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const token = localStorage.getItem('token')
      if (!token) return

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
        setClaimForm({
          providerId: '',
          serviceDate: '',
          claimType: 'Medical',
          billedAmount: '',
          description: ''
        })
        await fetchClaims() // Refresh the claims list
      } else {
        console.error('Failed to submit claim')
      }
    } catch (error) {
      console.error('Error submitting claim:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'Denied':
        return <XCircle className="h-5 w-5 text-red-500" />
      case 'Processing':
        return <Clock className="h-5 w-5 text-blue-500 animate-spin" />
      default:
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'Denied':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'Processing':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    }
  }

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (claim.providerName?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
                         claim.claimType.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || claim.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const totalAmount = claims.reduce((sum, claim) => sum + claim.billedAmount, 0)
  const approvedAmount = claims.filter(c => c.status === 'Approved').reduce((sum, claim) => sum + claim.billedAmount, 0)
  const pendingClaims = claims.filter(c => c.status === 'Pending' || c.status === 'Processing').length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center animate-float">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <div className="text-lg font-semibold text-white">Loading your claims...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 rounded-3xl" />
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="relative p-8 sm:p-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center animate-float">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold text-white">Claims Management</h1>
                  <p className="text-gray-300 mt-2">Track and manage your healthcare claims</p>
                </div>
              </div>
            </div>
            <button 
              className="btn-primary mt-6 sm:mt-0"
              onClick={() => setShowSubmitModal(true)}
            >
              <Plus className="w-5 h-5 mr-2" />
              New Claim
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-400">Total Claims Value</p>
              <p className="text-2xl font-bold text-white">${totalAmount.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-1">All time</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-400">Approved Amount</p>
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

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-400">Pending Claims</p>
              <p className="text-2xl font-bold text-white">{pendingClaims}</p>
              <p className="text-xs text-gray-400 mt-1">
                <Zap className="w-3 h-3 inline mr-1" />
                In review process
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-2xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search claims by number, provider, or service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input w-full pl-10 pr-4"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-input pl-10 pr-8"
              aria-label="Filter claims by status"
              title="Filter claims by status"
            >
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Approved">Approved</option>
              <option value="Denied">Denied</option>
            </select>
          </div>
        </div>
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {filteredClaims.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-12 text-center">
            <div className="w-20 h-20 bg-gray-700 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No claims found</h3>
            <p className="text-gray-400 mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria.' 
                : 'Get started by submitting your first claim.'}
            </p>
            <button 
              className="btn-primary"
              onClick={() => setShowSubmitModal(true)}
            >
              <Plus className="w-5 h-5 mr-2" />
              Submit New Claim
            </button>
          </div>
        ) : (
          filteredClaims.map((claim) => (
            <div key={claim.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-all duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-sm font-semibold text-blue-400 bg-blue-900/30 px-3 py-1 rounded-lg border border-blue-700">
                      {claim.claimNumber}
                    </span>
                    <span className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-lg border ${getStatusColor(claim.status)}`}>
                      {getStatusIcon(claim.status)}
                      <span className="ml-1">{claim.status}</span>
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-white">{claim.claimType}</h3>
                    <p className="text-gray-300">{claim.statusReason || 'Claim processing'}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                      <div className="flex items-center">
                        <Building className="w-4 h-4 mr-1" />
                        {claim.providerName || 'Provider not assigned'}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(claim.serviceDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 sm:mt-0 sm:ml-6 text-right">
                  <div className="text-2xl font-bold text-white">${claim.billedAmount.toLocaleString()}</div>
                  <div className="text-sm text-gray-400 mt-1">
                    {claim.processedDate ? `Processed ${new Date(claim.processedDate).toLocaleDateString()}` : 'Processing'}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Submit Claim Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Submit New Claim</h2>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-gray-400 hover:text-white"
                title="Close modal"
                aria-label="Close modal"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={submitClaim} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Provider
                </label>
                <select
                  value={claimForm.providerId}
                  onChange={(e) => setClaimForm({...claimForm, providerId: e.target.value})}
                  className="form-input w-full"
                  title="Select Provider"
                  required
                >
                  <option value="">Select a provider</option>
                  {providers.map((provider) => (
                    <option key={provider.id} value={provider.id.toString()}>
                      {provider.name} - {provider.specialty}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Service Date
                </label>
                <input
                  type="date"
                  value={claimForm.serviceDate}
                  onChange={(e) => setClaimForm({...claimForm, serviceDate: e.target.value})}
                  className="form-input w-full"
                  title="Service Date"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Claim Type
                </label>
                <select
                  value={claimForm.claimType}
                  onChange={(e) => setClaimForm({...claimForm, claimType: e.target.value})}
                  className="form-input w-full"
                  title="Claim Type"
                  required
                >
                  <option value="Medical">Medical</option>
                  <option value="Dental">Dental</option>
                  <option value="Vision">Vision</option>
                  <option value="Prescription">Prescription</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Billed Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={claimForm.billedAmount}
                  onChange={(e) => setClaimForm({...claimForm, billedAmount: e.target.value})}
                  className="form-input w-full"
                  placeholder="0.00"
                  title="Billed Amount"
                  required
                />
              </div>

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
    </div>
  )
}
