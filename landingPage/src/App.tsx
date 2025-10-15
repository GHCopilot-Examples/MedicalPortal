import { BrowserRouter as Router } from 'react-router-dom'
import Header from './components/Header'
import Hero from './sections/Hero'
import Services from './sections/Services'
import About from './sections/About'
import Footer from './components/Footer'
import PageTransition from './components/PageTransition'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-900">
        <Header />
        <PageTransition>
          <main>
            <Hero />
            <Services />
            <About />
          </main>
        </PageTransition>
        <Footer />
      </div>
    </Router>
  )
}

export default App
