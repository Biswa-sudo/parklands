import { useEffect, useState } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './styles/global.css'
import './styles/pages.css'
import { TopBar, Navbar } from './components/Header'
import HeroSection from './components/HeroSection'
import AboutSection from './components/AboutSection'
import AboutPage from './components/AboutPage'
import ServicesSection from './components/ServicesSection'
import EmiSection from './components/EmiSection'
import TestimonialsSection from './components/TestimonialsSection'
import StatisticsSection from './components/StatisticsSection'
import SolarProcessSection from './components/SolarProcessSection'
import MapSection from './components/MapSection'
import Footer from './components/Footer'
import ProductsPage from './components/ProductsPage'
import SolutionsPage from './components/SolutionsPage'
import CareersPage from './components/CareersPage'
import ContactPage from './components/ContactPage'
import CollaborationPage from './components/CollaborationPage'

function App() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const updatePath = () => {
      setPath(window.location.pathname)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    window.addEventListener('popstate', updatePath)
    return () => window.removeEventListener('popstate', updatePath)
  }, [])

  const page = {
    '/about-us': <AboutPage />,
    '/our-products': <ProductsPage />,
    '/our-solutions': <SolutionsPage />,
    '/careers': <CareersPage />,
    '/contact-us': <ContactPage />,
    '/get-in-collaboration': <CollaborationPage />,
  }[path]

  return (
    <>
      <TopBar />
      <Navbar />
      <main>
        {page || (
          <>
            <HeroSection />
            <AboutSection />
            <ServicesSection />
            <EmiSection />
            <TestimonialsSection />
            <StatisticsSection />
            <SolarProcessSection />
            <MapSection />
          </>
        )}
      </main>
      <Footer />
    </>
  )
}

export default App
