import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Apple,
  Baby,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Diamond,
  Dog,
  Dumbbell,
  Music,
  Plus,
  Shirt,
  Sparkles,
  Store,
} from 'lucide-react'

const softEase = [0.45, 0, 0.55, 1]
const AUTO_SCROLL_SPEED = 0.45
const AUTO_RESUME_MS = 5000

const categories = [
  {
    id: 'belleza',
    label: 'Belleza',
    Icon: Sparkles,
    color: 'from-[#ff4da6] to-[#9d1f5c]',
    iconColor: 'text-[#ffd0ea]',
  },
  {
    id: 'frutas',
    label: 'Frutas',
    Icon: Apple,
    color: 'from-[#5cd67a] to-[#1e7a3e]',
    iconColor: 'text-[#d4ffe0]',
  },
  {
    id: 'musica',
    label: 'Música',
    Icon: Music,
    color: 'from-[#a78bfa] to-[#5b3db8]',
    iconColor: 'text-[#ede9fe]',
  },
  {
    id: 'tiendas',
    label: 'Tiendas',
    Icon: Store,
    color: 'from-[#fb923c] to-[#b45309]',
    iconColor: 'text-[#ffedd5]',
  },
  {
    id: 'joyeria',
    label: 'Joyería',
    Icon: Diamond,
    color: 'from-[#fbbf24] to-[#b45309]',
    iconColor: 'text-[#fef3c7]',
    iconFill: 'fill-[#fde68a]/50',
  },
  {
    id: 'moda',
    label: 'Moda',
    Icon: Shirt,
    color: 'from-[#e879f9] to-[#9333ea]',
    iconColor: 'text-[#fae8ff]',
  },
  {
    id: 'bebes',
    label: 'Bebés',
    Icon: Baby,
    color: 'from-[#38bdf8] to-[#0369a1]',
    iconColor: 'text-[#e0f2fe]',
  },
  {
    id: 'mascotas',
    label: 'Mascotas',
    Icon: Dog,
    color: 'from-[#f59e0b] to-[#b45309]',
    iconColor: 'text-[#fef3c7]',
  },
  {
    id: 'citas',
    label: 'Citas',
    Icon: CalendarHeart,
    color: 'from-[#fb7185] to-[#be123c]',
    iconColor: 'text-[#ffe4e6]',
  },
  {
    id: 'tecnologia',
    label: 'Tecnología',
    Icon: Cpu,
    color: 'from-[#22d3ee] to-[#0e7490]',
    iconColor: 'text-[#cffafe]',
  },
  {
    id: 'deportes',
    label: 'Deportes',
    Icon: Dumbbell,
    color: 'from-[#84cc16] to-[#4d7c0f]',
    iconColor: 'text-[#ecfccb]',
  },
]

function CategoryCard({ cat, index, duplicateIndex }) {
  const Icon = cat.Icon
  const floatDelay = (index + duplicateIndex * categories.length) * 0.2

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.99 }}
      className="neu-dark-chip group flex min-w-[92px] shrink-0 flex-col items-center gap-2 px-3 py-3"
    >
      <motion.span
        className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br shadow-[0_4px_14px_rgba(0,0,0,0.35)] ${cat.color}`}
        animate={{ y: [0, -3, 0] }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: floatDelay,
        }}
      >
        {cat.id === 'joyeria' ? (
          <Diamond
            className={`size-6 ${cat.iconFill ?? ''} ${cat.iconColor}`}
            strokeWidth={1.25}
            aria-hidden
          />
        ) : (
          <Icon className={`size-5 ${cat.iconColor}`} strokeWidth={1.25} aria-hidden />
        )}
      </motion.span>
      <span className="text-[10px] font-medium tracking-wide text-neu-dark-text uppercase">
        {cat.label}
      </span>
    </motion.button>
  )
}

function MoreCard({ duplicateIndex }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.99 }}
      aria-label="Ver más categorías"
      className="neu-dark-chip group flex min-w-[92px] shrink-0 flex-col items-center gap-2 px-3 py-3 opacity-90"
    >
      <motion.span
        className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#ff007f] to-[#c40062] shadow-[0_4px_14px_rgba(0,0,0,0.35)]"
        animate={{ y: [0, -3, 0] }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: duplicateIndex * 0.5,
        }}
      >
        <Plus className="size-5 text-[#ffd6ec]" strokeWidth={1.25} aria-hidden />
      </motion.span>
      <span className="text-[10px] font-medium tracking-wide text-neu-dark-text uppercase">
        Más
      </span>
    </motion.button>
  )
}

export default function CategorySlider() {
  const scrollRef = useRef(null)
  const resumeTimerRef = useRef(null)
  const isHoveringRef = useRef(false)
  const pendingResumeRef = useRef(false)
  const [autoScroll, setAutoScroll] = useState(true)

  const normalizeScroll = useCallback((el) => {
    const half = el.scrollWidth / 2
    if (half <= 0) return
    if (el.scrollLeft >= half) el.scrollLeft -= half
    if (el.scrollLeft < 0) el.scrollLeft += half
  }, [])

  const getScrollStep = useCallback((el) => {
    const firstCard = el.querySelector('button')
    if (!firstCard) return 108
    return firstCard.offsetWidth + 16
  }, [])

  const pauseAutoAndScheduleResume = useCallback(() => {
    setAutoScroll(false)
    pendingResumeRef.current = true
    clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = window.setTimeout(() => {
      resumeTimerRef.current = null
      pendingResumeRef.current = false
      if (!isHoveringRef.current) setAutoScroll(true)
    }, AUTO_RESUME_MS)
  }, [])

  const scrollByDirection = useCallback(
    (direction) => {
      const el = scrollRef.current
      if (!el) return

      pauseAutoAndScheduleResume()

      const step = getScrollStep(el)
      const half = el.scrollWidth / 2

      if (direction === 'right') {
        el.scrollBy({ left: step, behavior: 'smooth' })
        window.setTimeout(() => {
          if (el.scrollLeft >= half) el.scrollLeft -= half
        }, 320)
      } else {
        if (el.scrollLeft <= step) el.scrollLeft += half
        el.scrollBy({ left: -step, behavior: 'smooth' })
      }
    },
    [getScrollStep, pauseAutoAndScheduleResume],
  )

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return undefined

    let frameId = 0

    const tick = () => {
      const el = scrollRef.current
      if (el && autoScroll && !isHoveringRef.current) {
        el.scrollLeft += AUTO_SCROLL_SPEED
        normalizeScroll(el)
      }
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frameId)
      clearTimeout(resumeTimerRef.current)
    }
  }, [autoScroll, normalizeScroll])

  const renderSet = (duplicateIndex) => (
    <>
      {categories.map((cat, index) => (
        <CategoryCard
          key={`${cat.id}-${duplicateIndex}`}
          cat={cat}
          index={index}
          duplicateIndex={duplicateIndex}
        />
      ))}
      <MoreCard key={`mas-${duplicateIndex}`} duplicateIndex={duplicateIndex} />
    </>
  )

  return (
    <motion.div
      className="category-zone relative mt-10 w-full max-w-4xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.4, ease: softEase }}
      onMouseEnter={() => {
        isHoveringRef.current = true
        setAutoScroll(false)
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false
        if (!pendingResumeRef.current) setAutoScroll(true)
      }}
    >
      <div className="neu-dark-raised mb-4 w-full px-6 py-3">
        <p className="neu-dark-heading text-center text-sm tracking-wide uppercase md:text-base">
          Explora creadores publicados
        </p>
      </div>

      <div className="relative z-10 flex items-center gap-3">
        <button
          type="button"
          onClick={() => scrollByDirection('left')}
          aria-label="Ver categorías anteriores"
          className="neu-dark-icon-btn relative z-20 h-10 w-10 shrink-0 cursor-pointer"
        >
          <ChevronLeft className="size-5" strokeWidth={1.5} />
        </button>

        <div
          ref={scrollRef}
          className="category-slider-viewport neu-dark-inset min-w-0 flex-1 overflow-x-auto rounded-[30px] py-2"
          aria-label="Carrusel de categorías"
        >
          <div className="category-slider-track flex w-max gap-4 px-2 py-2">
            {renderSet(0)}
            {renderSet(1)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollByDirection('right')}
          aria-label="Ver más categorías"
          className="neu-dark-icon-btn relative z-20 h-10 w-10 shrink-0 cursor-pointer"
        >
          <ChevronRight className="size-5" strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  )
}
