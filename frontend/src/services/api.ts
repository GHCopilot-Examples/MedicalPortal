import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/api/auth/login', { email, password })
    return response.data
  },
  
  register: async (userData: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
    dateOfBirth?: string
    address?: string
  }) => {
    const response = await api.post('/api/auth/register', userData)
    return response.data
  }
}

// Claims API
export const claimsAPI = {
  getClaims: async () => {
    const response = await api.get('/api/claims')
    return response.data
  },
  
  getDemoClaims: async () => {
    const response = await api.get('/api/claims/demo')
    return response.data
  },
  
  getClaim: async (id: number) => {
    const response = await api.get(`/api/claims/${id}`)
    return response.data
  },
  
  getRecentClaims: async (count: number = 5) => {
    const response = await api.get(`/api/claims/recent?count=${count}`)
    return response.data
  }
}

// Providers API
export const providersAPI = {
  getProviders: async () => {
    const response = await api.get('/api/providers')
    return response.data
  },
  
  getProvider: async (id: number) => {
    const response = await api.get(`/api/providers/${id}`)
    return response.data
  },
  
  searchProviders: async (params: {
    specialty?: string
    city?: string
    name?: string
  }) => {
    const queryString = new URLSearchParams(params as Record<string, string>).toString()
    const response = await api.get(`/api/providers/search?${queryString}`)
    return response.data
  },
  
  getSpecialties: async () => {
    const response = await api.get('/api/providers/specialties')
    return response.data
  },
  
  getCities: async () => {
    const response = await api.get('/api/providers/cities')
    return response.data
  }
}

// Python Services API
const ANALYTICS_URL = import.meta.env.VITE_PYTHON_ANALYTICS_URL || 'http://localhost:5001'
const ML_URL = import.meta.env.VITE_PYTHON_ML_URL || 'http://localhost:5002'

export const analyticsAPI = {
  getClaimsSummary: async () => {
    const response = await axios.get(`${ANALYTICS_URL}/analytics/claims-summary`)
    return response.data
  },
  
  getUserInsights: async (userId: number) => {
    const response = await axios.get(`${ANALYTICS_URL}/analytics/user-insights/${userId}`)
    return response.data
  },
  
  getCostTrends: async () => {
    const response = await axios.get(`${ANALYTICS_URL}/analytics/cost-trends`)
    return response.data
  }
}

export const mlAPI = {
  getRiskAssessment: async (userId: number) => {
    const response = await axios.get(`${ML_URL}/ml/risk-assessment/${userId}`)
    return response.data
  },
  
  getCostPrediction: async (userId: number) => {
    const response = await axios.get(`${ML_URL}/ml/cost-prediction/${userId}`)
    return response.data
  },
  
  predictClaimOutcome: async (claimData: {
    claim_type: string
    billed_amount: number
    diagnosis_code?: string
    procedure_code?: string
  }) => {
    const response = await axios.post(`${ML_URL}/ml/claim-outcome-prediction`, claimData)
    return response.data
  },
  
  getProviderRecommendations: async (userId: number, params?: {
    specialty?: string
    location?: string
  }) => {
    const queryString = params ? `?${new URLSearchParams(params as Record<string, string>).toString()}` : ''
    const response = await axios.get(`${ML_URL}/ml/provider-recommendations/${userId}${queryString}`)
    return response.data
  }
}

export default api
