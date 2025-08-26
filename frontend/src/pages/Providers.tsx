import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  Search, 
  MapPin, 
  Phone, 
  Star,
  Filter,
  Building,
  Heart,
  Brain,
  Eye,
  Activity,
  Stethoscope,
  UserCheck,
  Calendar,
  Zap
} from 'lucide-react'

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

export default function Providers() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState('all')
  const navigate = useNavigate()

  useEffect(() => {
    fetchProviders()
  }, [])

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
    } finally {
      setLoading(false)
    }
  }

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

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.address.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSpecialty = specialtyFilter === 'all' || provider.specialty === specialtyFilter
    return matchesSearch && matchesSpecialty
  })

  const uniqueSpecialties = Array.from(new Set(providers.map(p => p.specialty)))
  const totalProviders = providers.length
  const acceptingPatients = providers.filter(p => p.acceptingNewPatients).length
  const averageRating = providers.length > 0 ? providers.reduce((sum, p) => sum + p.rating, 0) / providers.length : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center animate-float">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div className="text-lg font-semibold text-white">Finding healthcare providers...</div>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
      </div>

      {/* Search and Filter */}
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

      {/* Providers List */}
      <div className="space-y-4">
        {filteredProviders.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-12 text-center">
            <div className="w-20 h-20 bg-gray-700 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No providers found</h3>
            <p className="text-gray-400 mb-6">
              {searchTerm || specialtyFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.' 
                : 'No providers available in this area.'}
            </p>
          </div>
        ) : (
          filteredProviders.map((provider) => (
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
          ))
        )}
      </div>
    </div>
  )
}
