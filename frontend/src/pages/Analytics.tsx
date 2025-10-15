import { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Activity,
  DollarSign,
  Users,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Brain,
  Shield,
  Target,
  Zap,
  FileText,
  ArrowRight,
  Info,
  RefreshCw
} from 'lucide-react';
import * as PythonAPI from '../services/pythonApi';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  memberId?: string;
  role: string;
}

interface AnalyticsProps {
  user?: User;
}

const Analytics = ({ user }: AnalyticsProps) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claimsSummary, setClaimsSummary] = useState<PythonAPI.ClaimsSummary | null>(null);
  const [costTrends, setCostTrends] = useState<PythonAPI.CostTrends | null>(null);
  const [providerPerformance, setProviderPerformance] = useState<PythonAPI.ProviderPerformance | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<PythonAPI.RiskAssessment | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'costs' | 'providers' | 'ml'>('overview');

  useEffect(() => {
    fetchAllAnalytics();
  }, [user?.id]);

  const fetchAllAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use the current user's ID, fallback to 1 if not available
      const userId = user?.id || 1;
      
      // Fetch all analytics data in parallel
      const [claims, costs, providers, risk] = await Promise.all([
        PythonAPI.getClaimsSummary(),
        PythonAPI.getCostTrends(),
        PythonAPI.getProviderPerformance(),
        PythonAPI.getRiskAssessment(userId)
      ]);

      setClaimsSummary(claims);
      setCostTrends(costs);
      setProviderPerformance(providers);
      setRiskAssessment(risk);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-900/20 border border-red-500 rounded-lg p-6">
            <div className="flex items-center">
              <AlertCircle className="w-6 h-6 text-red-500 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-red-500">Error Loading Analytics</h3>
                <p className="text-gray-400 mt-1">{error}</p>
                <button
                  onClick={fetchAllAnalytics}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-white/20 rounded-lg flex items-center justify-center mr-4 backdrop-blur-sm">
                  <BarChart3 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
                  <p className="text-blue-100 mt-1">AI-Powered Healthcare Insights & Predictions</p>
                </div>
              </div>
              <button
                onClick={fetchAllAnalytics}
                className="flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex space-x-2 bg-gray-800 p-1 rounded-lg border border-gray-700">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'overview'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <FileText className="w-4 h-4 inline-block mr-2" />
            Claims Overview
          </button>
          <button
            onClick={() => setActiveTab('costs')}
            className={`flex-1 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'costs'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <DollarSign className="w-4 h-4 inline-block mr-2" />
            Cost Analysis
          </button>
          <button
            onClick={() => setActiveTab('providers')}
            className={`flex-1 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'providers'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Users className="w-4 h-4 inline-block mr-2" />
            Provider Performance
          </button>
          <button
            onClick={() => setActiveTab('ml')}
            className={`flex-1 px-4 py-2 rounded-md transition-colors ${
              activeTab === 'ml'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Brain className="w-4 h-4 inline-block mr-2" />
            ML Predictions
          </button>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'overview' && claimsSummary && (
          <ClaimsOverviewTab data={claimsSummary} />
        )}
        {activeTab === 'costs' && costTrends && (
          <CostAnalysisTab data={costTrends} />
        )}
        {activeTab === 'providers' && providerPerformance && (
          <ProviderPerformanceTab data={providerPerformance} />
        )}
        {activeTab === 'ml' && riskAssessment && (
          <MLPredictionsTab data={riskAssessment} />
        )}
      </div>
    </div>
  );
};

// ============================================
// Claims Overview Tab Component
// ============================================
interface ClaimsOverviewTabProps {
  data: PythonAPI.ClaimsSummary;
}

const ClaimsOverviewTab = ({ data }: ClaimsOverviewTabProps) => {
  const totalBilled = parseFloat(data.amounts.total_billed);
  const totalCovered = parseFloat(data.amounts.total_covered);
  const totalPatientResp = parseFloat(data.amounts.total_patient_responsibility);
  const coverageRate = totalBilled > 0 ? (totalCovered / totalBilled) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <FileText className="w-8 h-8 text-blue-500" />
            <span className="text-2xl font-bold text-white">{data.total_claims}</span>
          </div>
          <p className="text-gray-400 text-sm">Total Claims</p>
          <div className="mt-2 flex items-center text-xs text-green-400">
            <TrendingUp className="w-3 h-3 mr-1" />
            Processing all claims
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <DollarSign className="w-8 h-8 text-emerald-500" />
            <span className="text-2xl font-bold text-white">
              {PythonAPI.formatCurrency(totalBilled)}
            </span>
          </div>
          <p className="text-gray-400 text-sm">Total Billed</p>
          <div className="mt-2 flex items-center text-xs text-gray-400">
            Across all claims
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <Shield className="w-8 h-8 text-purple-500" />
            <span className="text-2xl font-bold text-white">
              {PythonAPI.formatCurrency(totalCovered)}
            </span>
          </div>
          <p className="text-gray-400 text-sm">Total Covered</p>
          <div className="mt-2 flex items-center text-xs text-purple-400">
            {coverageRate.toFixed(1)}% coverage rate
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold text-white">
              {PythonAPI.formatCurrency(totalPatientResp)}
            </span>
          </div>
          <p className="text-gray-400 text-sm">Patient Responsibility</p>
          <div className="mt-2 flex items-center text-xs text-orange-400">
            Out-of-pocket costs
          </div>
        </div>
      </div>

      {/* Claims by Status */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Target className="w-5 h-5 mr-2 text-blue-500" />
          Claims Status Distribution
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {data.claims_by_status.map((status) => {
            const percentage = data.total_claims > 0 
              ? ((status.count / data.total_claims) * 100).toFixed(1)
              : '0';
            
            return (
              <div key={status.status} className="bg-gray-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  {status.status.toLowerCase() === 'approved' || status.status.toLowerCase() === 'paid' ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : status.status.toLowerCase() === 'denied' ? (
                    <XCircle className="w-5 h-5 text-red-400" />
                  ) : (
                    <Clock className="w-5 h-5 text-yellow-400" />
                  )}
                  <span className="text-2xl font-bold text-white">{status.count}</span>
                </div>
                <p className="text-sm text-gray-400 capitalize">{status.status}</p>
                <div className={`mt-2 inline-block px-2 py-1 rounded text-xs ${PythonAPI.getStatusColor(status.status)}`}>
                  {percentage}%
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Trend */}
      {data.monthly_trend.length > 0 && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
            Monthly Claims Trend
          </h3>
          <div className="space-y-3">
            {data.monthly_trend.slice(-6).map((month) => {
              const maxAmount = Math.max(...data.monthly_trend.map(m => m.total_amount));
              const widthPercent = maxAmount > 0 ? (month.total_amount / maxAmount) * 100 : 0;
              
              return (
                <div key={month.month} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">{month.month}</span>
                    <div className="flex items-center space-x-4">
                      <span className="text-blue-400">{month.claim_count} claims</span>
                      <span className="text-white font-semibold">
                        {PythonAPI.formatCurrency(month.total_amount)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Specialties */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Users className="w-5 h-5 mr-2 text-blue-500" />
          Top Medical Specialties by Volume
        </h3>
        <div className="space-y-3">
          {data.top_specialties.slice(0, 5).map((specialty, index) => (
            <div
              key={specialty.specialty}
              className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">{index + 1}</span>
                </div>
                <div>
                  <p className="text-white font-medium">{specialty.specialty}</p>
                  <p className="text-gray-400 text-sm">{specialty.claim_count} claims</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">
                  {PythonAPI.formatCurrency(parseFloat(specialty.avg_amount))}
                </p>
                <p className="text-gray-400 text-xs">avg per claim</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ML Logic Flow Diagram */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-blue-500/30 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Brain className="w-5 h-5 mr-2 text-purple-500" />
          Analytics Processing Flow
        </h3>
        <div className="flex items-center justify-between">
          <ProcessStep 
            icon={<FileText className="w-5 h-5" />}
            title="Data Collection"
            description="Claims, providers, users"
            color="blue"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Activity className="w-5 h-5" />}
            title="Data Processing"
            description="Aggregation & analysis"
            color="purple"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<BarChart3 className="w-5 h-5" />}
            title="Pattern Recognition"
            description="Trends & insights"
            color="emerald"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Zap className="w-5 h-5" />}
            title="Insights Generated"
            description="Actionable reports"
            color="yellow"
          />
        </div>
      </div>
    </div>
  );
};

// ============================================
// Cost Analysis Tab Component
// ============================================
interface CostAnalysisTabProps {
  data: PythonAPI.CostTrends;
}

const CostAnalysisTab = ({ data }: CostAnalysisTabProps) => {
  return (
    <div className="space-y-6">
      {/* Cost Trends Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <DollarSign className="w-8 h-8 text-emerald-500 mb-3" />
          <p className="text-gray-400 text-sm mb-1">Average Cost</p>
          <p className="text-2xl font-bold text-white">
            {data.cost_trends.length > 0
              ? PythonAPI.formatCurrency(
                  data.cost_trends[data.cost_trends.length - 1].avg_cost
                )
              : '$0.00'}
          </p>
          <p className="text-xs text-gray-500 mt-2">Current month</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <TrendingUp className="w-8 h-8 text-blue-500 mb-3" />
          <p className="text-gray-400 text-sm mb-1">Total Costs</p>
          <p className="text-2xl font-bold text-white">
            {PythonAPI.formatCurrency(
              data.cost_trends.reduce((sum, month) => sum + month.total_cost, 0)
            )}
          </p>
          <p className="text-xs text-gray-500 mt-2">All time</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <Activity className="w-8 h-8 text-purple-500 mb-3" />
          <p className="text-gray-400 text-sm mb-1">Predicted Next Month</p>
          <p className="text-2xl font-bold text-white">
            {data.predictions.length > 0
              ? PythonAPI.formatCurrency(data.predictions[0].predicted_avg_cost)
              : 'N/A'}
          </p>
          <p className="text-xs text-gray-500 mt-2">ML prediction</p>
        </div>
      </div>

      {/* Monthly Cost Trends */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
          Historical Cost Trends
        </h3>
        <div className="space-y-3">
          {data.cost_trends.slice(-6).map((month) => {
            const maxCost = Math.max(...data.cost_trends.map(m => m.total_cost));
            const widthPercent = maxCost > 0 ? (month.total_cost / maxCost) * 100 : 0;
            
            return (
              <div key={month.month} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">{month.month}</span>
                  <div className="flex items-center space-x-4">
                    <span className="text-emerald-400">
                      Avg: {PythonAPI.formatCurrency(month.avg_cost)}
                    </span>
                    <span className="text-white font-semibold">
                      Total: {PythonAPI.formatCurrency(month.total_cost)}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-blue-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cost by Specialty */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Users className="w-5 h-5 mr-2 text-blue-500" />
          Cost Analysis by Medical Specialty
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.cost_by_specialty.slice(0, 6).map((specialty) => (
            <div
              key={specialty.specialty}
              className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-white font-medium">{specialty.specialty}</p>
                <span className="text-blue-400 text-sm">{specialty.claim_count} claims</span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-gray-400 text-sm">Average Cost</p>
                <p className="text-emerald-400 font-semibold">
                  {PythonAPI.formatCurrency(specialty.avg_cost)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Prediction Flow */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-emerald-500/30 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Brain className="w-5 h-5 mr-2 text-emerald-500" />
          Cost Prediction Algorithm Flow
        </h3>
        <div className="flex items-center justify-between">
          <ProcessStep 
            icon={<FileText className="w-5 h-5" />}
            title="Historical Data"
            description="Past cost patterns"
            color="blue"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Activity className="w-5 h-5" />}
            title="Time Series Analysis"
            description="Trend detection"
            color="purple"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Brain className="w-5 h-5" />}
            title="ML Forecasting"
            description="Future predictions"
            color="emerald"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Target className="w-5 h-5" />}
            title="Cost Estimates"
            description="Actionable insights"
            color="yellow"
          />
        </div>
      </div>

      {/* Predictions */}
      {data.predictions.length > 0 && (
        <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-500/30 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Info className="w-5 h-5 text-purple-400 mr-2" />
            <h3 className="text-xl font-semibold text-white">ML Cost Predictions</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.predictions.slice(0, 3).map((prediction) => (
              <div key={prediction.month} className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-1">{prediction.month}</p>
                <p className="text-2xl font-bold text-purple-400">
                  {PythonAPI.formatCurrency(prediction.predicted_avg_cost)}
                </p>
                <p className="text-xs text-gray-500 mt-2">Predicted average</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// Provider Performance Tab Component
// ============================================
interface ProviderPerformanceTabProps {
  data: PythonAPI.ProviderPerformance;
}

const ProviderPerformanceTab = ({ data }: ProviderPerformanceTabProps) => {
  return (
    <div className="space-y-6">
      {/* Provider Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <Users className="w-8 h-8 text-blue-500 mb-3" />
          <p className="text-gray-400 text-sm mb-1">Total Providers</p>
          <p className="text-2xl font-bold text-white">{data.providers.length}</p>
          <p className="text-xs text-gray-500 mt-2">In network</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <Activity className="w-8 h-8 text-emerald-500 mb-3" />
          <p className="text-gray-400 text-sm mb-1">Average Rating</p>
          <p className="text-2xl font-bold text-white">
            {(data.providers.reduce((sum, p) => sum + p.rating, 0) / data.providers.length).toFixed(1)}
          </p>
          <p className="text-xs text-gray-500 mt-2">Out of 5.0</p>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <Target className="w-8 h-8 text-purple-500 mb-3" />
          <p className="text-gray-400 text-sm mb-1">Avg Approval Rate</p>
          <p className="text-2xl font-bold text-white">
            {PythonAPI.formatPercentage(
              data.providers.reduce((sum, p) => sum + p.approval_rate, 0) / data.providers.length
            )}
          </p>
          <p className="text-xs text-gray-500 mt-2">Claims approved</p>
        </div>
      </div>

      {/* Top Providers */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Users className="w-5 h-5 mr-2 text-blue-500" />
          Top Performing Providers
        </h3>
        <div className="space-y-3">
          {data.providers.slice(0, 5).map((provider, index) => (
            <div
              key={provider.provider_id}
              className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white font-bold">{index + 1}</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">{provider.provider_name}</p>
                    <p className="text-gray-400 text-sm">{provider.specialty}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="text-white font-semibold">{provider.total_claims} claims</p>
                      <p className="text-gray-400 text-xs">{provider.total_patients} patients</p>
                    </div>
                    <div>
                      <p className="text-emerald-400 font-semibold">
                        {PythonAPI.formatCurrency(provider.avg_claim_amount)}
                      </p>
                      <p className="text-gray-400 text-xs">avg claim</p>
                    </div>
                    <div>
                      <p className="text-yellow-400 font-semibold">★ {provider.rating.toFixed(1)}</p>
                      <p className="text-gray-400 text-xs">
                        {PythonAPI.formatPercentage(provider.approval_rate)} approved
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Specialty Breakdown */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <BarChart3 className="w-5 h-5 mr-2 text-blue-500" />
          Claims by Specialty
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.specialty_breakdown.slice(0, 6).map((specialty) => {
            const maxClaims = Math.max(...data.specialty_breakdown.map(s => s.total_claims));
            const widthPercent = maxClaims > 0 ? (specialty.total_claims / maxClaims) * 100 : 0;
            
            return (
              <div key={specialty.specialty} className="bg-gray-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white font-medium">{specialty.specialty}</p>
                  <span className="text-blue-400 text-sm">{specialty.total_claims} claims</span>
                </div>
                <div className="w-full bg-gray-600 rounded-full h-2 mb-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
                <p className="text-gray-400 text-sm">
                  Avg: {PythonAPI.formatCurrency(specialty.avg_amount)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Provider Analytics Flow */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-blue-500/30 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Brain className="w-5 h-5 mr-2 text-blue-500" />
          Provider Performance Analysis Flow
        </h3>
        <div className="flex items-center justify-between">
          <ProcessStep 
            icon={<Users className="w-5 h-5" />}
            title="Provider Data"
            description="Claims & ratings"
            color="blue"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Activity className="w-5 h-5" />}
            title="Performance Metrics"
            description="Success rates"
            color="purple"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Target className="w-5 h-5" />}
            title="Ranking Algorithm"
            description="Multi-factor scoring"
            color="emerald"
          />
          <ArrowRight className="w-6 h-6 text-gray-600" />
          <ProcessStep 
            icon={<Zap className="w-5 h-5" />}
            title="Top Performers"
            description="Recommendations"
            color="yellow"
          />
        </div>
      </div>
    </div>
  );
};

// ============================================
// ML Predictions Tab Component
// ============================================
interface MLPredictionsTabProps {
  data: PythonAPI.RiskAssessment;
}

const MLPredictionsTab = ({ data }: MLPredictionsTabProps) => {
  return (
    <div className="space-y-6">
      {/* Risk Assessment Card */}
      <div className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-purple-500/50 rounded-lg p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Shield className="w-12 h-12 text-purple-500 mr-4" />
            <div>
              <h2 className="text-2xl font-bold text-white">Patient Risk Assessment</h2>
              <p className="text-gray-400 mt-1">AI-powered healthcare risk analysis</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400 mb-1">Confidence Level</p>
            <p className="text-3xl font-bold text-purple-400">
              {PythonAPI.formatPercentage(data.confidence)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-800/50 rounded-lg p-6">
            <p className="text-gray-400 text-sm mb-2">Risk Score</p>
            <div className="flex items-center">
              <div className="flex-1">
                <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
                  <div
                    className={`h-4 rounded-full transition-all duration-500 ${
                      data.risk_score < 0.33
                        ? 'bg-green-500'
                        : data.risk_score < 0.67
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${data.risk_score * 100}%` }}
                  />
                </div>
                <p className="text-white text-sm">{(data.risk_score * 100).toFixed(1)}% risk level</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-6">
            <p className="text-gray-400 text-sm mb-2">Risk Classification</p>
            <div className={`inline-block px-4 py-2 rounded-lg text-xl font-bold ${PythonAPI.getRiskLevelColor(data.risk_level)}`}>
              {data.risk_level} Risk
            </div>
          </div>
        </div>

        {/* Risk Factors */}
        {data.risk_factors && (
          <div className="bg-gray-800/50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Info className="w-5 h-5 mr-2 text-purple-400" />
              Risk Factor Breakdown
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-gray-700/50 rounded p-3">
                <p className="text-gray-400 text-xs mb-1">Total Claims</p>
                <p className="text-white text-lg font-semibold">{data.risk_factors.total_claims}</p>
              </div>
              <div className="bg-gray-700/50 rounded p-3">
                <p className="text-gray-400 text-xs mb-1">High-Cost Claims</p>
                <p className="text-white text-lg font-semibold">{data.risk_factors.high_cost_claims}</p>
              </div>
              <div className="bg-gray-700/50 rounded p-3">
                <p className="text-gray-400 text-xs mb-1">Recent Activity</p>
                <p className="text-white text-lg font-semibold capitalize">{data.risk_factors.recent_activity}</p>
              </div>
              <div className="bg-gray-700/50 rounded p-3">
                <p className="text-gray-400 text-xs mb-1">Age Factor</p>
                <p className="text-white text-lg font-semibold">{data.risk_factors.age_factor} years</p>
              </div>
              <div className="bg-gray-700/50 rounded p-3">
                <p className="text-gray-400 text-xs mb-1">Specialty Risk</p>
                <p className="text-white text-lg font-semibold capitalize">{data.risk_factors.specialty_risk}</p>
              </div>
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div className="bg-gray-800/50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2 text-emerald-400" />
            AI-Generated Recommendations
          </h3>
          <div className="space-y-3">
            {data.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start bg-gray-700/30 rounded p-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 mr-3 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ML Algorithm Flow */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-purple-500/30 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Brain className="w-5 h-5 mr-2 text-purple-500" />
          ML Risk Assessment Algorithm
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <ProcessStep 
              icon={<FileText className="w-5 h-5" />}
              title="Data Collection"
              description="Patient history & claims"
              color="blue"
            />
            <ArrowRight className="w-6 h-6 text-gray-600" />
            <ProcessStep 
              icon={<Activity className="w-5 h-5" />}
              title="Feature Engineering"
              description="Extract key indicators"
              color="purple"
            />
            <ArrowRight className="w-6 h-6 text-gray-600" />
            <ProcessStep 
              icon={<Brain className="w-5 h-5" />}
              title="ML Model"
              description="Random Forest analysis"
              color="emerald"
            />
            <ArrowRight className="w-6 h-6 text-gray-600" />
            <ProcessStep 
              icon={<Target className="w-5 h-5" />}
              title="Risk Score"
              description="Predictive insights"
              color="yellow"
            />
          </div>

          <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mt-6">
            <div className="flex items-start">
              <Info className="w-5 h-5 text-blue-400 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-white font-semibold mb-2">How ML Risk Assessment Works</h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Our machine learning model analyzes multiple factors including claim frequency, cost patterns, 
                  specialty visits, and demographic data. Using a Random Forest classifier, the system identifies 
                  patterns that correlate with future healthcare needs, providing proactive risk assessments with 
                  confidence scores to help guide preventive care decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional ML Features Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-white mb-3 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-500" />
            Claim Approval Prediction
          </h4>
          <p className="text-gray-400 text-sm mb-4">
            Predict claim approval likelihood before submission using diagnosis codes, 
            procedure codes, and provider specialty analysis.
          </p>
          <div className="bg-gray-700/50 rounded p-3">
            <p className="text-xs text-gray-400 mb-1">Model Accuracy</p>
            <p className="text-white font-semibold">~85%</p>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-white mb-3 flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-emerald-500" />
            Cost Prediction Engine
          </h4>
          <p className="text-gray-400 text-sm mb-4">
            Estimate treatment costs based on procedure type, specialty, and historical 
            data using regression models.
          </p>
          <div className="bg-gray-700/50 rounded p-3">
            <p className="text-xs text-gray-400 mb-1">Prediction Range</p>
            <p className="text-white font-semibold">±15% accuracy</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// Process Step Component (for flow diagrams)
// ============================================
interface ProcessStepProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: 'blue' | 'purple' | 'emerald' | 'yellow';
}

const ProcessStep = ({ icon, title, description, color }: ProcessStepProps) => {
  const colorClasses = {
    blue: 'bg-blue-600 border-blue-500',
    purple: 'bg-purple-600 border-purple-500',
    emerald: 'bg-emerald-600 border-emerald-500',
    yellow: 'bg-yellow-600 border-yellow-500',
  };

  return (
    <div className="flex flex-col items-center text-center max-w-[150px]">
      <div className={`w-12 h-12 ${colorClasses[color]} border-2 rounded-lg flex items-center justify-center mb-2 text-white`}>
        {icon}
      </div>
      <p className="text-white font-semibold text-sm mb-1">{title}</p>
      <p className="text-gray-400 text-xs">{description}</p>
    </div>
  );
};

export default Analytics;
