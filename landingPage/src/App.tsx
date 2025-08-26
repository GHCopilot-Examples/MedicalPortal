import { BrowserRouter as Router } from 'react-router-dom'
import Header from './components/Header'
import Hero from './sections/Hero'
import Services from './sections/Services'
import About from './sections/About'
import Footer from './components/Footer'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-900">
        <Header />
        <main>
          <Hero />
          <Services />
          <About />
        </main>
        <Footer />
      </div>
    </Router>
  )
}

export default App
