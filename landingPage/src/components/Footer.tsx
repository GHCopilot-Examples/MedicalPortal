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
    { name: 'About Mona\'s Health', href: '#about' },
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
                <span className="text-xl font-bold text-white">Mona's Health Company</span>
                <div className="text-xs text-gray-400">Comprehensive Healthcare Solutions</div>
              </div>
            </div>
            <p className="text-gray-300 mb-6 max-w-sm">
              Providing comprehensive healthcare coverage and insurance solutions 
              across multiple states with personalized service for over 25 years.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3 text-sm">
              <div className="flex items-center text-gray-300">
                <MapPin className="w-4 h-4 mr-3 text-blue-400" />
                2500 Healthcare Plaza, Suite 300, Springfield, IL 62701
              </div>
              <div className="flex items-center text-gray-300">
                <Phone className="w-4 h-4 mr-3 text-blue-400" />
                <a href="tel:(555) 847-2100" className="hover:text-blue-400 transition-colors">
                  (555) 847-2100
                </a>
              </div>
              <div className="flex items-center text-gray-300">
                <Mail className="w-4 h-4 mr-3 text-blue-400" />
                <a href="mailto:support@monashealth.com" className="hover:text-blue-400 transition-colors">
                  support@monashealth.com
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
              ©2025 Mona's Health Company. All rights reserved.
            </p>
            <p className="text-xs text-gray-500 mt-4 md:mt-0">
              Licensed healthcare insurance provider
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
