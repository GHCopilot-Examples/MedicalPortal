import { useState, useEffect } from 'react'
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
  submissionDate: string
  serviceDate: string
  providerName: string
  serviceType: string
  amount: number
  status: 'Pending' | 'Approved' | 'Denied' | 'Processing'
  description: string
}

export default function Claims() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    fetchClaims()
  }, [])

  const fetchClaims = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return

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
                         claim.providerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.serviceType.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || claim.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const totalAmount = claims.reduce((sum, claim) => sum + claim.amount, 0)
  const approvedAmount = claims.filter(c => c.status === 'Approved').reduce((sum, claim) => sum + claim.amount, 0)
  const pendingClaims = claims.filter(c => c.status === 'Pending' || c.status === 'Processing').length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center animate-float">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <div className="text-lg font-semibold text-gray-900">Loading your claims...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 opacity-10 rounded-3xl" />
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="relative p-8 sm:p-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center animate-float">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Claims Management</h1>
                  <p className="text-gray-600 mt-2">Track and manage your healthcare claims</p>
                </div>
              </div>
            </div>
            <button className="btn-primary mt-6 sm:mt-0">
              <Plus className="w-5 h-5 mr-2" />
              New Claim
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-modern p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Claims Value</p>
              <p className="text-2xl font-bold text-blue-900">${totalAmount.toLocaleString()}</p>
              <p className="text-xs text-blue-500 mt-1">All time</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-modern p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Approved Amount</p>
              <p className="text-2xl font-bold text-green-900">${approvedAmount.toLocaleString()}</p>
              <p className="text-xs text-green-500 mt-1">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                Ready for payment
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-modern p-6 bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Pending Claims</p>
              <p className="text-2xl font-bold text-yellow-900">{pendingClaims}</p>
              <p className="text-xs text-yellow-500 mt-1">
                <Zap className="w-3 h-3 inline mr-1" />
                In review process
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="card-modern p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search claims by number, provider, or service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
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
          <div className="card-modern p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No claims found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria.' 
                : 'Get started by submitting your first claim.'}
            </p>
            <button className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              Submit New Claim
            </button>
          </div>
        ) : (
          filteredClaims.map((claim) => (
            <div key={claim.id} className="card-modern p-6 hover:shadow-xl transition-all duration-300 border border-gray-200/50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-sm font-semibold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-lg">
                      {claim.claimNumber}
                    </span>
                    <span className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-lg border ${getStatusColor(claim.status)}`}>
                      {getStatusIcon(claim.status)}
                      <span className="ml-1">{claim.status}</span>
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-gray-900">{claim.serviceType}</h3>
                    <p className="text-gray-600">{claim.description}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <Building className="w-4 h-4 mr-1" />
                        {claim.providerName}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(claim.serviceDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 sm:mt-0 sm:ml-6 text-right">
                  <div className="text-2xl font-bold text-gray-900">${claim.amount.toLocaleString()}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    Submitted {new Date(claim.submissionDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
