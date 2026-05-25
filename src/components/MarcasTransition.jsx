import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import MarcasMosaic from './MarcasMosaic'

const FADE_MS = 360

export default function MarcasTransition({ active, onComplete }) {
  const [fading, setFading] = useState(false)

  const handleMosaicDone = useCallback(() => {
    setFading(true)
    window.setTimeout(onComplete, FADE_MS)
  }, [onComplete])

  useEffect(() => {
    if (!active) {
      setFading(false)
      return undefined
    }

    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [active])

  if (!active) return null

  return (
    <AnimatePresence>
      <motion.div
        className="marcas-transition-overlay fixed inset-0 z-[100]"
        initial={{ opacity: 0 }}
        animate={{ opacity: fading ? 0 : 1 }}
        transition={{ duration: fading ? FADE_MS / 1000 : 0.35, ease: 'easeInOut' }}
        aria-busy="true"
        role="dialog"
        aria-label="Transición a Marcas"
      >
        <MarcasMosaic active={!fading} onComplete={handleMosaicDone} />
      </motion.div>
    </AnimatePresence>
  )
}
