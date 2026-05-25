import { motion } from 'framer-motion'
import EarthUniverse3D from './EarthUniverse3D'

export default function ParallaxHeroImage({ className = '' }) {
  return (
    <motion.div
      className={`relative mx-auto w-full max-w-none px-0 py-4 md:py-8 ${className}`.trim()}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.35 }}
    >
      <EarthUniverse3D />
    </motion.div>
  )
}
