import { 
  Users, 
  FileText, 
  CreditCard, 
  Activity, 
  Calendar, 
  DollarSign, 
  Bell,
  TrendingUp,
  MapPin,
  Clock,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Heart,
  Star,
  Shield
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();

  const handleSubmitNewClaim = () => {
    navigate('/claims?action=new-claim');
  };

  const handleFindProviders = () => {
    navigate('/providers');
  };

  const handleHealthTools = () => {
    // Navigate to a health tools section or show modal
    alert('Health Tools feature coming soon!');
  };

  const handleViewAllClaims = () => {
    navigate('/claims');
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Professional Header Section */}
        <div className="mb-8">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mr-4">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">Welcome to Mona's Health Company</h1>
                  <p className="text-gray-400 mt-1">Comprehensive Healthcare Solutions Portal</p>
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
                    <span className="text-xs text-blue-400">Premium</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:bg-gray-750 transition-colors duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs text-green-400 bg-green-900/30 px-2 py-1 rounded">+12%</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Total Claims</p>
              <p className="text-2xl font-bold text-white">24</p>
              <p className="text-xs text-gray-500 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                This month
              </p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:bg-gray-750 transition-colors duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs text-blue-400 bg-blue-900/30 px-2 py-1 rounded">Active</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Network Providers</p>
              <p className="text-2xl font-bold text-white">1,247</p>
              <p className="text-xs text-gray-500 mt-2 flex items-center">
                <MapPin className="w-3 h-3 mr-1" />
                Kansas City area
              </p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:bg-gray-750 transition-colors duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs text-emerald-400 bg-emerald-900/30 px-2 py-1 rounded">Saved</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm mb-1">Coverage Remaining</p>
              <p className="text-2xl font-bold text-white">$8,750</p>
              <p className="text-xs text-gray-500 mt-2 flex items-center">
                <DollarSign className="w-3 h-3 mr-1" />
                Out of $10,000
              </p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:bg-gray-750 transition-colors duration-200">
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
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div 
              className="bg-gray-800 border border-gray-700 rounded-lg p-6 cursor-pointer hover:bg-gray-750 hover:border-blue-500 transition-colors duration-200"
              onClick={handleSubmitNewClaim}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-4">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Submit New Claim</h3>
                    <p className="text-gray-400 text-sm">File a claim for recent medical services</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>

            <div 
              className="bg-gray-800 border border-gray-700 rounded-lg p-6 cursor-pointer hover:bg-gray-750 hover:border-purple-500 transition-colors duration-200"
              onClick={handleFindProviders}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center mr-4">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Find Providers</h3>
                    <p className="text-gray-400 text-sm">Search in-network healthcare providers</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>

            <div 
              className="bg-gray-800 border border-gray-700 rounded-lg p-6 cursor-pointer hover:bg-gray-750 hover:border-emerald-500 transition-colors duration-200"
              onClick={handleHealthTools}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center mr-4">
                    <Heart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Health Tools</h3>
                    <p className="text-gray-400 text-sm">Access wellness and prevention resources</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity & Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Claims */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Recent Claims</h3>
              <button 
                className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors duration-200"
                onClick={handleViewAllClaims}
              >
                View All
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center mr-3">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">Annual Physical</p>
                    <p className="text-gray-400 text-xs">Dr. Sarah Johnson</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-green-400 text-sm font-medium">Approved</p>
                  <p className="text-gray-500 text-xs">Nov 28</p>
                </div>
              </div>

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
                  <p className="text-blue-400 text-sm font-medium">Processing</p>
                  <p className="text-gray-500 text-xs">Dec 1</p>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications & Alerts */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Notifications</h3>
              <Bell className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              <div className="flex items-start p-4 bg-blue-900/30 border border-blue-700/50 rounded-lg">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <Bell className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Preventive Care Reminder</p>
                  <p className="text-blue-200 text-xs mt-1">Your annual wellness exam is due. Schedule with your primary care provider.</p>
                  <p className="text-blue-400 text-xs mt-2">2 days ago</p>
                </div>
              </div>

              <div className="flex items-start p-4 bg-green-900/30 border border-green-700/50 rounded-lg">
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Claim Processed</p>
                  <p className="text-green-200 text-xs mt-1">Your recent claim for $125 has been approved and processed.</p>
                  <p className="text-green-400 text-xs mt-2">1 week ago</p>
                </div>
              </div>

              <div className="flex items-start p-4 bg-orange-900/30 border border-orange-700/50 rounded-lg">
                <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <AlertCircle className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Plan Updates Available</p>
                  <p className="text-orange-200 text-xs mt-1">Review your 2024 plan options during open enrollment.</p>
                  <p className="text-orange-400 text-xs mt-2">2 weeks ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
