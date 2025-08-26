import { Award, MapPin, Users, Clock } from 'lucide-react'

const stats = [
  { name: 'Years of Service', value: '40+', icon: Clock },
  { name: 'Members Served', value: '1M+', icon: Users },
  { name: 'Counties Covered', value: '32', icon: MapPin },
  { name: 'Award-Winning Service', value: '2024', icon: Award },
]

const highlights = [
  {
    title: 'Award-winning customer service',
    description: 'Our Kansas City-based team earned top honors from Service Quality Management for delivering exceptional customer service in 2024.'
  },
  {
    title: 'Primary care that\'s close to home',
    description: 'Spira Care offers advanced primary care at nine KC metro locations for eligible Blue KC members with flexible scheduling options.'
  },
  {
    title: 'Programs that meet your needs',
    description: 'Our Care Management programs help you stay organized, informed and at peace throughout your healthcare journey.'
  }
]

export default function About() {
  return (
    <section id="about" className="py-24 bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Proudly serving
          </h2>
          <p className="text-3xl font-bold text-gradient sm:text-4xl lg:text-5xl mt-2">
            Kansas City
          </p>
          <p className="mt-6 text-xl text-gray-300 max-w-3xl mx-auto">
            With 32 surrounding counties in Missouri and Kansas, Blue Cross and Blue Shield 
            of Kansas City has been your trusted healthcare partner for over 40 years.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.name} className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-400">
                  {stat.name}
                </div>
              </div>
            )
          })}
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {highlights.map((highlight, index) => (
            <div key={index} className="card p-8">
              <h3 className="text-xl font-semibold text-white mb-4">
                {highlight.title}
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {highlight.description}
              </p>
            </div>
          ))}
        </div>

        {/* Company Info */}
        <div className="mt-20 text-center border-t border-gray-700 pt-16">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-6">
              Blue Cross and Blue Shield of Kansas City
            </h3>
            <div className="text-gray-300 space-y-2">
              <p>1400 Baltimore Avenue</p>
              <p>Kansas City, MO 64105-1903</p>
              <p className="text-blue-400">
                <a href="tel:(816) 395-3558" className="hover:text-blue-300 transition-colors">
                  (816) 395-3558
                </a>
              </p>
            </div>
            
            <div className="mt-8">
              <p className="text-sm text-gray-400">
                An independent licensee of the Blue Cross Blue Shield Association
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
