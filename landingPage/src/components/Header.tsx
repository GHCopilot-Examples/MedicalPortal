import { useState } from 'react'
import { Shield, Menu, X } from 'lucide-react'

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLoginRedirect = () => {
    // Redirect to the main portal login page
    window.location.href = 'http://localhost:3000/login'
  }

  return (
    <header className="sticky top-0 z-50 bg-gray-800/95 backdrop-blur-sm border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-blue-400" />
            <div className="ml-3">
              <span className="text-xl font-bold text-white">Mona's Health Company</span>
              <div className="text-xs text-gray-400">Comprehensive Healthcare Solutions</div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <a href="#services" className="text-gray-300 hover:text-blue-400 transition-colors duration-200">
              Services
            </a>
            <a href="#about" className="text-gray-300 hover:text-blue-400 transition-colors duration-200">
              About
            </a>
            <a href="#contact" className="text-gray-300 hover:text-blue-400 transition-colors duration-200">
              Contact
            </a>
          </nav>

          {/* Login Button */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={handleLoginRedirect}
              className="btn-primary"
            >
              Member Login
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              type="button"
              className="text-gray-400 hover:text-white p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 bg-gray-800 border-t border-gray-700">
            <a
              href="#services"
              className="block px-3 py-2 text-gray-300 hover:text-blue-400 transition-colors duration-200"
              onClick={() => setMobileMenuOpen(false)}
            >
              Services
            </a>
            <a
              href="#about"
              className="block px-3 py-2 text-gray-300 hover:text-blue-400 transition-colors duration-200"
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </a>
            <a
              href="#contact"
              className="block px-3 py-2 text-gray-300 hover:text-blue-400 transition-colors duration-200"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </a>
            <div className="px-3 py-2">
              <button
                onClick={handleLoginRedirect}
                className="w-full btn-primary"
              >
                Member Login
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
