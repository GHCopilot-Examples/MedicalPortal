import { 
  Heart, 
  Shield, 
  Users, 
  Phone, 
  MapPin, 
  Calendar,
  Pill,
  Stethoscope
} from 'lucide-react'

const services = [
  {
    name: 'Individual & Family Plans',
    description: 'Comprehensive health insurance plans designed for individuals and families.',
    icon: Users,
    features: ['Preventive care coverage', 'Prescription benefits', 'Network providers', 'Telehealth services']
  },
  {
    name: 'Employer Group Plans',
    description: 'Competitive group health insurance solutions for businesses of all sizes.',
    icon: Shield,
    features: ['Flexible plan options', 'Employee wellness programs', 'Cost-effective solutions', 'Dedicated support']
  },
  {
    name: 'Medicare Plans',
    description: 'Medicare Advantage and Supplement plans with comprehensive coverage.',
    icon: Heart,
    features: ['Medicare Advantage', 'Supplement insurance', 'Prescription drug coverage', 'Extra benefits']
  },
  {
    name: 'Spira Care Centers',
    description: 'Advanced primary care at nine KC metro locations for eligible members.',
    icon: Stethoscope,
    features: ['Same-day appointments', 'Integrated services', 'Flexible scheduling', 'Comprehensive care']
  }
]

const additionalServices = [
  {
    name: '24/7 Customer Support',
    description: 'Award-winning customer service available when you need it.',
    icon: Phone
  },
  {
    name: 'Find Care Network',
    description: 'Extensive network of trusted healthcare providers across Kansas City.',
    icon: MapPin
  },
  {
    name: 'Prescription Coverage',
    description: 'Comprehensive prescription drug coverage with preferred pharmacies.',
    icon: Pill
  },
  {
    name: 'Wellness Programs',
    description: 'Health and wellness resources to keep you and your family healthy.',
    icon: Calendar
  }
]

export default function Services() {
  return (
    <section id="services" className="py-24 bg-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Covering you through all of life's
          </h2>
          <p className="text-3xl font-bold text-gradient sm:text-4xl lg:text-5xl mt-2">
            twists, turns, and triumphs
          </p>
          <p className="mt-6 text-xl text-gray-300 max-w-3xl mx-auto">
            With 32 surrounding counties in Missouri and Kansas, we're here to provide 
            the healthcare coverage you need, wherever life takes you.
          </p>
        </div>

        {/* Main Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {services.map((service) => {
            const Icon = service.icon
            return (
              <div key={service.name} className="card p-8 card-hover">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                
                <h3 className="text-xl font-semibold text-white mb-4">
                  {service.name}
                </h3>
                
                <p className="text-gray-300 mb-6">
                  {service.description}
                </p>
                
                <ul className="space-y-2">
                  {service.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-400">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-3" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        {/* Additional Services */}
        <div className="border-t border-gray-700 pt-16">
          <h3 className="text-2xl font-bold text-white text-center mb-12">
            Additional Services & Support
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {additionalServices.map((service) => {
              const Icon = service.icon
              return (
                <div key={service.name} className="text-center">
                  <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-blue-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">
                    {service.name}
                  </h4>
                  <p className="text-gray-400 text-sm">
                    {service.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
