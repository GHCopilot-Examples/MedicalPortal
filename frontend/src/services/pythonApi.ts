// Python Analytics and ML Services API Client
// Centralized service for calling Python microservices

const ANALYTICS_BASE_URL = 'http://localhost:8001';
const ML_BASE_URL = 'http://localhost:8002';

// ============================================
// Analytics Service APIs
// ============================================

export interface ClaimsSummary {
  total_claims: number;
  claims_by_status: Array<{
    status: string;
    count: number;
  }>;
  amounts: {
    total_billed: string;
    total_covered: string;
    total_patient_responsibility: string;
  };
  monthly_trend: Array<{
    month: string;
    claim_count: number;
    total_amount: number;
  }>;
  top_specialties: Array<{
    specialty: string;
    claim_count: number;
    avg_amount: string;
  }>;
  generated_at: string;
}

export interface UserAnalytics {
  user_id: number;
  user_email: string;
  total_claims: number;
  total_billed: number;
  total_covered: number;
  total_patient_responsibility: number;
  avg_claim_amount: number;
  recent_claims: Array<{
    claim_number: string;
    service_date: string;
    billed_amount: number;
    status: string;
  }>;
  specialties_visited: Array<{
    specialty: string;
    visit_count: number;
  }>;
}

export interface ProviderPerformance {
  providers: Array<{
    provider_id: number;
    provider_name: string;
    specialty: string;
    total_claims: number;
    avg_claim_amount: number;
    approval_rate: number;
    total_patients: number;
    rating: number;
  }>;
  top_performers: Array<any>;
  specialty_breakdown: Array<{
    specialty: string;
    total_claims: number;
    avg_amount: number;
  }>;
}

export interface CostTrends {
  cost_trends: Array<{
    month: string;
    avg_cost: number;
    total_cost: number;
  }>;
  cost_by_specialty: Array<{
    specialty: string;
    avg_cost: number;
    claim_count: number;
  }>;
  predictions: Array<{
    month: string;
    predicted_avg_cost: number;
  }>;
  generated_at: string;
}

// ============================================
// ML Service APIs
// ============================================

export interface RiskAssessment {
  user_id: number;
  risk_score: number;
  risk_level: string;
  recommendations: string[];
  confidence: number;
  risk_factors?: {
    total_claims: number;
    high_cost_claims: number;
    recent_activity: string;
    age_factor: number;
    specialty_risk: string;
  };
}

export interface ClaimPrediction {
  prediction: string;
  approval_probability: number;
  confidence: number;
  reasoning: string[];
  similar_claims?: {
    total: number;
    approved: number;
    denied: number;
  };
}

export interface CostPrediction {
  predicted_cost: number;
  cost_range: {
    minimum: number;
    maximum: number;
    confidence_interval: number;
  };
  historical_average: number;
  factors: string[];
  comparable_treatments: number;
}

export interface ProviderRecommendation {
  provider_id: number;
  provider_name: string;
  specialty: string;
  location: string;
  rating: number;
  match_score: number;
  reasons: string[];
  estimated_wait_time?: string;
  patient_count?: number;
}

export interface ProviderRecommendations {
  user_id: number;
  recommendations: ProviderRecommendation[];
  criteria: {
    specialty?: string;
    location?: string;
    user_specialties: string[];
  };
  generated_at: string;
}

// ============================================
// Analytics Service Functions
// ============================================

export async function getAnalyticsHealth(): Promise<any> {
  const response = await fetch(`${ANALYTICS_BASE_URL}/health`);
  if (!response.ok) throw new Error('Analytics service unavailable');
  return response.json();
}

export async function getClaimsSummary(): Promise<ClaimsSummary> {
  const response = await fetch(`${ANALYTICS_BASE_URL}/analytics/claims-summary`);
  if (!response.ok) throw new Error('Failed to fetch claims summary');
  return response.json();
}

export async function getUserAnalytics(userId: number): Promise<UserAnalytics> {
  const response = await fetch(`${ANALYTICS_BASE_URL}/analytics/user/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch user analytics');
  return response.json();
}

export async function getProviderPerformance(): Promise<ProviderPerformance> {
  const response = await fetch(`${ANALYTICS_BASE_URL}/analytics/provider-performance`);
  if (!response.ok) throw new Error('Failed to fetch provider performance');
  return response.json();
}

export async function getCostTrends(): Promise<CostTrends> {
  const response = await fetch(`${ANALYTICS_BASE_URL}/analytics/cost-trends`);
  if (!response.ok) throw new Error('Failed to fetch cost trends');
  return response.json();
}

// ============================================
// ML Service Functions
// ============================================

export async function getMLHealth(): Promise<any> {
  const response = await fetch(`${ML_BASE_URL}/health`);
  if (!response.ok) throw new Error('ML service unavailable');
  return response.json();
}

export async function getRiskAssessment(userId: number): Promise<RiskAssessment> {
  const response = await fetch(`${ML_BASE_URL}/ml/risk-assessment/${userId}`);
  if (!response.ok) throw new Error('Failed to fetch risk assessment');
  return response.json();
}

export async function predictClaimApproval(claimData: {
  diagnosis_code: string;
  procedure_code: string;
  billed_amount: number;
  provider_specialty: string;
  service_type: string;
}): Promise<ClaimPrediction> {
  const response = await fetch(`${ML_BASE_URL}/ml/predict-claim-approval`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(claimData)
  });
  if (!response.ok) throw new Error('Failed to predict claim approval');
  return response.json();
}

export async function predictTreatmentCost(treatmentData: {
  diagnosis_code: string;
  procedure_code: string;
  provider_specialty: string;
  service_type: string;
}): Promise<CostPrediction> {
  const response = await fetch(`${ML_BASE_URL}/ml/predict-treatment-cost`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(treatmentData)
  });
  if (!response.ok) throw new Error('Failed to predict treatment cost');
  return response.json();
}

export async function getProviderRecommendations(
  userId: number,
  specialty?: string,
  location?: string
): Promise<ProviderRecommendations> {
  const params = new URLSearchParams();
  if (specialty) params.append('specialty', specialty);
  if (location) params.append('location', location);
  
  const url = `${ML_BASE_URL}/ml/recommend-providers/${userId}${params.toString() ? '?' + params.toString() : ''}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to get provider recommendations');
  return response.json();
}

// ============================================
// Utility Functions
// ============================================

export function formatCurrency(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(numAmount);
}

export function formatPercentage(value: number): string {
  // Value is already a percentage (0-100), just format it
  return `${value.toFixed(1)}%`;
}

export function getRiskLevelColor(riskLevel: string): string {
  switch (riskLevel.toLowerCase()) {
    case 'low':
      return 'text-green-400 bg-green-900/30';
    case 'medium':
      return 'text-yellow-400 bg-yellow-900/30';
    case 'high':
      return 'text-red-400 bg-red-900/30';
    default:
      return 'text-gray-400 bg-gray-900/30';
  }
}

export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'approved':
    case 'paid':
      return 'text-green-400 bg-green-900/30';
    case 'pending':
    case 'processing':
      return 'text-yellow-400 bg-yellow-900/30';
    case 'denied':
      return 'text-red-400 bg-red-900/30';
    default:
      return 'text-gray-400 bg-gray-900/30';
  }
}
