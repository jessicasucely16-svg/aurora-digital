import { motion } from 'framer-motion'

export default function NeonShatterParticles({ particles }) {
  if (!particles.length) return null

  return (
    <div className="marcas-neon-particles pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className={`marcas-neon-dot marcas-neon-dot--${p.color}`}
          style={{
            left: p.x0,
            top: p.y0,
            width: p.size,
            height: p.size,
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: p.dx,
            y: p.dy,
            opacity: [1, 1, 0],
            scale: [1, 1.4, 0.15],
          }}
          transition={{
            delay: p.delay,
            duration: p.duration,
            ease: [0.15, 0.85, 0.25, 1],
          }}
        />
      ))}
    </div>
  )
}
