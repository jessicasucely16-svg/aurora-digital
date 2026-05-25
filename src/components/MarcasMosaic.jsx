import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import NeonShatterParticles from './NeonShatterParticles'
import {
  buildMosaicMesh,
  buildAllShatterParticles,
  buildCrystalShards,
  getMosaicWaveEndMs,
} from './voronoiBlocks'
import { playCrystalShatter } from '../utils/crystalShatterSound'

const SHATTER_DURATION = 0.62

function orientEdgeTowardCenter(edge, width, height) {
  const cx = width / 2
  const cy = height / 2
  const d1 = Math.hypot(edge.x1 - cx, edge.y1 - cy)
  const d2 = Math.hypot(edge.x2 - cx, edge.y2 - cy)
  if (d1 >= d2) return edge
  return { ...edge, x1: edge.x2, y1: edge.y2, x2: edge.x1, y2: edge.y1 }
}

function glassShardKeyframes(cell, shard, sepX, sepY) {
  const h = hashShard(cell.id, shard.index)
  const h2 = hashShard(cell.id, shard.index + 3)
  const dx = shard.cx - cell.cx
  const dy = shard.cy - cell.cy
  const angle = Math.atan2(dy, dx)
  const radial = Math.hypot(dx, dy)

  const burstX = Math.cos(angle) * (16 + radial * 0.85 + h * 32) + (h - 0.5) * 14
  const popY = Math.sin(angle) * (8 + radial * 0.35) + (h2 - 0.5) * 10
  const fallY = popY + 48 + h * 52 + cell.dist * 35
  const tumble = (h - 0.5) * 150 + shard.index * 13

  return {
    x: [sepX, sepX + burstX * 0.28, sepX + burstX],
    y: [sepY, sepY + popY * 0.15, sepY + fallY],
    rotate: [0, tumble * 0.12, tumble],
    scale: [1, 0.97, 0.28],
    opacity: [1, 1, 0],
  }
}

function hashShard(a, b) {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function DiamondGroup({ cell, phase }) {
  if (phase === 'shatter') {
    return <ShatterCell cell={cell} />
  }

  return (
    <motion.g
      style={{ transformOrigin: `${cell.cx}px ${cell.cy}px` }}
      initial={{ x: 0, y: 0, scale: 1, opacity: 0, rotate: 0 }}
      animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
      transition={{ duration: 0.388, ease: [0.33, 0.86, 0.42, 1] }}
    >
      <polygon className="mosaic-glass-pane" points={cell.points} fill="url(#glass-pane)" />
      <polygon className="mosaic-glass-pane-shine" points={cell.points} fill="url(#glass-shine)" />
      <polygon
        className={`mosaic-diamond-mirror mosaic-diamond-mirror--${cell.glow}`}
        points={cell.points}
        fill={`url(#mirror-${cell.glow})`}
        style={{ '--mirror-delay': `${cell.mirrorDelay}s` }}
      />
    </motion.g>
  )
}

function ShatterCell({ cell }) {
  const shards = useMemo(() => buildCrystalShards(cell), [cell])

  return (
    <g className="mosaic-shatter-cell">
      {shards.map((shard) => {
        const sepX = (shard.cx - cell.cx) * 0.08
        const sepY = (shard.cy - cell.cy) * 0.08
        const flyDelay =
          cell.shatterDelay + Math.min(0.035, Math.hypot(shard.cx - cell.cx, shard.cy - cell.cy) * 0.0007)

        return (
        <motion.g
          key={`${cell.id}-shard-${shard.index}`}
          style={{ transformOrigin: `${shard.cx}px ${shard.cy}px` }}
          initial={{ x: sepX, y: sepY, scale: 1, opacity: 1, rotate: 0 }}
          animate={glassShardKeyframes(cell, shard, sepX, sepY)}
          transition={{
            delay: flyDelay,
            duration: SHATTER_DURATION,
            times: [0, 0.14, 1],
            ease: [0.08, 0.96, 0.3, 1],
          }}
        >
          <polygon
            className="mosaic-glass-shard"
            points={shard.points}
            fill="url(#glass-shard)"
          />
          <polygon
            className="mosaic-glass-shard-highlight"
            points={shard.points}
            fill="url(#glass-highlight)"
          />
        </motion.g>
        )
      })}
    </g>
  )
}

export default function MarcasMosaic({ active, onComplete }) {
  const [size, setSize] = useState({ width: 900, height: 1400 })
  const [phase, setPhase] = useState('wave')
  const sceneRef = useRef(null)
  const soundPlayedRef = useRef(false)

  const mesh = useMemo(
    () => buildMosaicMesh(size.width, size.height),
    [size.width, size.height],
  )

  const waveEndMs = useMemo(() => getMosaicWaveEndMs(mesh), [mesh])

  const shatterParticles = useMemo(() => {
    if (phase !== 'shatter') return []
    return buildAllShatterParticles(mesh)
  }, [phase, mesh])

  useEffect(() => {
    const node = sceneRef.current
    if (!node || !active) return undefined
    const update = () => {
      const rect = node.getBoundingClientRect()
      setSize({
        width: Math.max(320, Math.round(rect.width)),
        height: Math.max(480, Math.round(rect.height)),
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [active])

  useEffect(() => {
    if (!active) {
      setPhase('wave')
      soundPlayedRef.current = false
      return undefined
    }
    const shatterTimer = window.setTimeout(() => setPhase('shatter'), waveEndMs)
    return () => window.clearTimeout(shatterTimer)
  }, [active, waveEndMs])

  useEffect(() => {
    if (phase !== 'shatter') return undefined
    if (!soundPlayedRef.current) {
      soundPlayedRef.current = true
      playCrystalShatter({ intensity: 1.15 })
    }
    return undefined
  }, [phase])

  useEffect(() => {
    if (phase !== 'shatter' || !onComplete) return undefined
    const maxDelay = Math.max(...mesh.cells.map((c) => c.shatterDelay), 0)
    const maxParticle = shatterParticles.reduce((m, p) => Math.max(m, p.delay + p.duration), 0)
    const totalSec = Math.max(maxDelay + SHATTER_DURATION, maxParticle) + 0.08
    const doneTimer = window.setTimeout(onComplete, totalSec * 1000)
    return () => window.clearTimeout(doneTimer)
  }, [phase, mesh.cells, onComplete, shatterParticles])

  if (!active) return null

  const isShatter = phase === 'shatter'

  return (
    <motion.div
      ref={sceneRef}
      className="marcas-mosaic fixed inset-0 z-10 overflow-hidden"
      aria-hidden
      animate={{ opacity: isShatter ? 0 : 1 }}
      transition={{
        duration: isShatter ? SHATTER_DURATION * 0.75 : 0.35,
        ease: [0.9, 0, 1, 0.05],
        delay: isShatter ? SHATTER_DURATION * 0.45 : 0,
      }}
    >
      <div className="marcas-mosaic__ambient pointer-events-none absolute inset-0" />

      {isShatter && (
        <>
          <motion.div
            className="marcas-mosaic__glass-flash pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.75, 0] }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            aria-hidden
          />
          <NeonShatterParticles particles={shatterParticles} />
        </>
      )}

      <motion.svg
        className="marcas-mosaic__svg absolute inset-0 h-full w-full"
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="xMidYMid slice"
        animate={{ opacity: isShatter ? 0 : 1 }}
        transition={{
          duration: isShatter ? SHATTER_DURATION * 0.6 : 0.35,
          ease: [0.9, 0, 1, 0.05],
          delay: isShatter ? SHATTER_DURATION * 0.35 : 0,
        }}
      >
        <defs>
          <linearGradient id="mosaic-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a1a14" />
            <stop offset="35%" stopColor="#14101c" />
            <stop offset="100%" stopColor="#080c14" />
          </linearGradient>

          <linearGradient id="glass-pane" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.03)" />
            <stop offset="22%" stopColor="rgba(210, 230, 250, 0.015)" />
            <stop offset="50%" stopColor="rgba(20, 28, 40, 0.035)" />
            <stop offset="100%" stopColor="rgba(8, 12, 20, 0.055)" />
          </linearGradient>

          <linearGradient id="glass-shine" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.06)" />
            <stop offset="40%" stopColor="rgba(255, 255, 255, 0.01)" />
            <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
          </linearGradient>

          <linearGradient id="glass-shard" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.08)" />
            <stop offset="30%" stopColor="rgba(220, 235, 250, 0.035)" />
            <stop offset="65%" stopColor="rgba(40, 55, 75, 0.02)" />
            <stop offset="100%" stopColor="rgba(12, 18, 28, 0.045)" />
          </linearGradient>

          <linearGradient id="glass-highlight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.08)" />
            <stop offset="45%" stopColor="rgba(255, 255, 255, 0)" />
            <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
          </linearGradient>

          <linearGradient id="diamond-matte" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3d3836" />
            <stop offset="18%" stopColor="#1a1817" />
            <stop offset="55%" stopColor="#0e0d0c" />
            <stop offset="100%" stopColor="#080807" />
          </linearGradient>

          <linearGradient id="mirror-pink" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255, 0, 127, 0)" />
            <stop offset="35%" stopColor="rgba(255, 0, 127, 0.55)" />
            <stop offset="55%" stopColor="rgba(255, 0, 127, 0.2)" />
            <stop offset="100%" stopColor="rgba(255, 0, 127, 0)" />
          </linearGradient>

          <linearGradient id="mirror-violet" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(192, 38, 211, 0)" />
            <stop offset="40%" stopColor="rgba(192, 38, 211, 0.5)" />
            <stop offset="60%" stopColor="rgba(192, 38, 211, 0.18)" />
            <stop offset="100%" stopColor="rgba(192, 38, 211, 0)" />
          </linearGradient>

          <linearGradient id="mirror-blue" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="rgba(79, 124, 255, 0)" />
            <stop offset="45%" stopColor="rgba(79, 124, 255, 0.48)" />
            <stop offset="55%" stopColor="rgba(79, 124, 255, 0.15)" />
            <stop offset="100%" stopColor="rgba(79, 124, 255, 0)" />
          </linearGradient>
        </defs>

        <rect width={size.width} height={size.height} fill="url(#mosaic-bg)" />

        <g className="marcas-mosaic__faces" shapeRendering="geometricPrecision">
          {mesh.cells.map((cell) => (
            <DiamondGroup key={cell.id} cell={cell} phase={phase} />
          ))}
        </g>

        {phase === 'wave' && (
          <g className="marcas-mosaic__cracks">
            {mesh.edges.map((edge) => {
              const e = orientEdgeTowardCenter(edge, size.width, size.height)
              const len = Math.round(Math.hypot(e.x2 - e.x1, e.y2 - e.y1))
              return (
                <line
                  key={edge.id}
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  className={`mosaic-crack mosaic-crack--${edge.glow}`}
                  strokeDasharray={`12 ${len + 40}`}
                  style={{
                    '--wave-delay': `${edge.waveDelay}s`,
                    '--dash-len': `${len}`,
                  }}
                />
              )
            })}
          </g>
        )}
      </motion.svg>
    </motion.div>
  )
}
