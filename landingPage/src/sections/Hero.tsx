import { ArrowRight, Shield } from 'lucide-react'

export default function Hero() {
  const handleLoginRedirect = () => {
    window.location.href = 'http://localhost:5173/login'
  }

  const handleGetQuoteRedirect = () => {
    // For demo purposes, also redirect to login
    window.location.href = 'http://localhost:5173/login'
  }

  return (
    <section className="relative pt-16 pb-24 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-gray-900" />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center rounded-full bg-blue-900/30 px-4 py-2 text-sm text-blue-300 ring-1 ring-blue-600/20 mb-8">
              <Shield className="w-4 h-4 mr-2" />
              Trusted Healthcare Coverage Since 1982
            </div>
            
            {/* Main heading */}
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
              <span className="block">From here.</span>
              <span className="block text-gradient">For wherever you are.</span>
            </h1>
            
            {/* Subheading */}
            <p className="mt-6 text-xl text-gray-300 max-w-3xl">
              Proudly serving Kansas City with comprehensive healthcare coverage. 
              Find the right plan for you and your family with our award-winning customer service.
            </p>
            
            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleGetQuoteRedirect}
                className="btn-primary group"
              >
                Find Your Plan
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button
                onClick={handleLoginRedirect}
                className="btn-outline"
              >
                Member Login
              </button>
            </div>
            
            {/* Stats */}
            <div className="mt-16 grid grid-cols-2 gap-8 md:grid-cols-3">
              <div>
                <div className="text-2xl font-bold text-white">32</div>
                <div className="text-sm text-gray-400">Surrounding Counties</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">1M+</div>
                <div className="text-sm text-gray-400">Members Served</div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <div className="text-2xl font-bold text-white">40+</div>
                <div className="text-sm text-gray-400">Years of Trust</div>
              </div>
            </div>
          </div>
          
          <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
            <div className="relative mx-auto w-full rounded-lg lg:max-w-md">
              {/* Healthcare illustration placeholder */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl transform rotate-6" />
                <div className="relative bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700">
                  <div className="text-center">
                    <Shield className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">
                      Your Health, Protected
                    </h3>
                    <p className="text-gray-300 text-sm mb-6">
                      Comprehensive coverage with network providers across Kansas City
                    </p>
                    
                    {/* Feature highlights */}
                    <div className="space-y-3 text-left">
                      <div className="flex items-center text-sm text-gray-300">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-3" />
                        Telehealth Services
                      </div>
                      <div className="flex items-center text-sm text-gray-300">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-3" />
                        Prescription Coverage
                      </div>
                      <div className="flex items-center text-sm text-gray-300">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-3" />
                        Preventive Care
                      </div>
                      <div className="flex items-center text-sm text-gray-300">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-3" />
                        24/7 Support
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
