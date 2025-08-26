import { Shield, Phone, Mail, MapPin } from 'lucide-react'

const navigation = {
  plans: [
    { name: 'Individual & Family', href: '#' },
    { name: 'Employer Groups', href: '#' },
    { name: 'Medicare Plans', href: '#' },
    { name: 'Find a Provider', href: '#' },
  ],
  support: [
    { name: 'Contact Us', href: '#contact' },
    { name: 'Member Resources', href: '#' },
    { name: 'Knowledge Hub', href: '#' },
    { name: 'Find a Form', href: '#' },
  ],
  company: [
    { name: 'About Blue KC', href: '#about' },
    { name: 'Careers', href: '#' },
    { name: 'In the News', href: '#' },
    { name: 'Community', href: '#' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '#' },
    { name: 'Terms & Conditions', href: '#' },
    { name: 'Non-Discrimination', href: '#' },
    { name: 'Accessibility', href: '#' },
  ],
}

export default function Footer() {
  const handleLoginRedirect = () => {
    window.location.href = 'http://localhost:3000/login'
  }

  return (
    <footer id="contact" className="bg-gray-800 border-t border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 mb-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center mb-6">
              <Shield className="h-8 w-8 text-blue-400" />
              <div className="ml-3">
                <span className="text-xl font-bold text-white">BlueKC</span>
                <div className="text-xs text-gray-400">Health Insurance Kansas City</div>
              </div>
            </div>
            <p className="text-gray-300 mb-6 max-w-sm">
              Proudly serving Kansas City and 32 surrounding counties with comprehensive 
              healthcare coverage for over 40 years.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3 text-sm">
              <div className="flex items-center text-gray-300">
                <MapPin className="w-4 h-4 mr-3 text-blue-400" />
                1400 Baltimore Avenue, Kansas City, MO 64105
              </div>
              <div className="flex items-center text-gray-300">
                <Phone className="w-4 h-4 mr-3 text-blue-400" />
                <a href="tel:(816) 395-3558" className="hover:text-blue-400 transition-colors">
                  (816) 395-3558
                </a>
              </div>
              <div className="flex items-center text-gray-300">
                <Mail className="w-4 h-4 mr-3 text-blue-400" />
                <a href="mailto:info@bluekc.com" className="hover:text-blue-400 transition-colors">
                  info@bluekc.com
                </a>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Plans & Coverage
            </h3>
            <ul className="space-y-2">
              {navigation.plans.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-300 hover:text-blue-400 transition-colors text-sm"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Support
            </h3>
            <ul className="space-y-2">
              {navigation.support.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-300 hover:text-blue-400 transition-colors text-sm"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-2">
              {navigation.company.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-300 hover:text-blue-400 transition-colors text-sm"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Member Access
            </h3>
            <div className="space-y-3">
              <button
                onClick={handleLoginRedirect}
                className="block w-full btn-primary text-left"
              >
                Member Login
              </button>
              <div className="space-y-2">
                <p className="text-xs text-gray-400 mb-2">Quick Access:</p>
                {navigation.legal.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="block text-gray-300 hover:text-blue-400 transition-colors text-xs"
                  >
                    {item.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-400">
              ©2025 Blue Cross and Blue Shield of Kansas City. All rights reserved.
            </p>
            <p className="text-xs text-gray-500 mt-4 md:mt-0">
              An independent licensee of the Blue Cross Blue Shield Association
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
