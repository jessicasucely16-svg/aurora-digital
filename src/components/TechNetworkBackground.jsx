import { useEffect, useRef, useState } from 'react'
import { buildNetwork, networkToSvgString } from '../assets/buildTechNetwork'
import TechNetworkSvg from './TechNetworkSvg'

const { nodes, lines } = buildNetwork()

export default function TechNetworkBackground() {
  const target = useRef({ x: 0, y: 0 })
  const [mouse, setMouse] = useState({ x: 0, y: 0 })

  useEffect(() => {
    let frameId

    const animate = () => {
      setMouse((current) => ({
        x: current.x + (target.current.x - current.x) * 0.07,
        y: current.y + (target.current.y - current.y) * 0.07,
      }))
      frameId = requestAnimationFrame(animate)
    }

    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [])

  useEffect(() => {
    const section = document.getElementById('principal')
    if (!section) return

    const onMouseMove = (e) => {
      const rect = section.getBoundingClientRect()
      target.current = {
        x: (e.clientX - rect.left) / rect.width - 0.5,
        y: (e.clientY - rect.top) / rect.height - 0.5,
      }
    }

    const onMouseLeave = () => {
      target.current = { x: 0, y: 0 }
    }

    section.addEventListener('mousemove', onMouseMove)
    section.addEventListener('mouseleave', onMouseLeave)

    return () => {
      section.removeEventListener('mousemove', onMouseMove)
      section.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [])

  const globalShiftX = mouse.x * 10
  const globalShiftY = mouse.y * 8

  return (
    <div className="pointer-events-none absolute inset-0 z-0 flex min-h-full w-full items-center justify-center overflow-hidden opacity-[0.22]" aria-hidden>
      <TechNetworkSvg mouse={mouse} shiftX={globalShiftX} shiftY={globalShiftY} />

      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.35),transparent_60%)]"
        style={{
          transform: `translate(${mouse.x * 6}px, ${mouse.y * 4}px)`,
        }}
      />
    </div>
  )
}

export { nodes, lines, networkToSvgString }
