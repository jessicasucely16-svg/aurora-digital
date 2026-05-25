import { useCallback, useState } from 'react'
import { primeCrystalAudio } from './utils/crystalShatterSound'
import Footer from './components/Footer'
import Hero from './components/Hero'
import MarcasPage from './components/MarcasPage'
import MarcasTransition from './components/MarcasTransition'
import Navbar from './components/Navbar'
import Services from './components/Services'

function App() {
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [showMarcas, setShowMarcas] = useState(false)

  const beginMarcasTransition = useCallback(() => {
    primeCrystalAudio()
    setShowMarcas(false)
    setIsTransitioning(true)
  }, [])

  const handleTransitionComplete = useCallback(() => {
    setIsTransitioning(false)
    setShowMarcas(true)
    window.scrollTo(0, 0)
  }, [])

  const handleBackToCreadores = useCallback(() => {
    setShowMarcas(false)
    setIsTransitioning(false)
    window.setTimeout(() => {
      document.getElementById('inicio')?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }, [])

  if (showMarcas) {
    return (
      <>
        <MarcasPage onBackToCreadores={handleBackToCreadores} />
        <MarcasTransition active={isTransitioning} onComplete={handleTransitionComplete} />
      </>
    )
  }

  return (
    <div className="neu-dark-base min-h-svh overflow-x-hidden">
      <Navbar onMarcasClick={beginMarcasTransition} onCreadoresClick={handleBackToCreadores} />
      <main id="principal" className="neu-dark-base">
        <Hero />
        <Services />
      </main>
      <Footer />

      <MarcasTransition active={isTransitioning} onComplete={handleTransitionComplete} />
    </div>
  )
}

export default App
