import {
  buildNetwork,
  shiftNode,
  SOCIAL_PATHS,
} from '../assets/buildTechNetwork'

const { nodes, lines } = buildNetwork()

function SocialIcon({ type, x, y }) {
  const scale = 0.09
  const offset = 12 * scale

  return (
    <g transform={`translate(${x - offset}, ${y - offset}) scale(${scale})`} opacity={0.85}>
      <path fill="currentColor" d={SOCIAL_PATHS[type]} />
    </g>
  )
}

export default function TechNetworkSvg({ mouse, shiftX = 0, shiftY = 0, className = '' }) {
  return (
    <svg
      className={`h-full w-full text-aurora-blue ${className}`.trim()}
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      style={{
        transform: `translate(${shiftX}px, ${shiftY}px)`,
      }}
    >
      <g opacity={0.35} stroke="currentColor" strokeWidth="0.1">
        {lines.map(([a, b], i) => {
          const from = shiftNode(nodes[a], mouse.x, mouse.y)
          const to = shiftNode(nodes[b], mouse.x, mouse.y)
          return (
            <line
              key={i}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
            />
          )
        })}
      </g>

      <g fill="currentColor" opacity={0.5}>
        {nodes.map((node) => {
          if (node.social) return null
          const pos = shiftNode(node, mouse.x, mouse.y)
          return (
            <circle
              key={node.id}
              cx={pos.x}
              cy={pos.y}
              r={node.depth * 0.35 + 0.18}
            />
          )
        })}
      </g>

      <g fill="currentColor">
        {nodes.map((node) => {
          if (!node.social) return null
          const pos = shiftNode(node, mouse.x, mouse.y)
          return (
            <g key={node.id}>
              <circle cx={pos.x} cy={pos.y} r={1.15} fill="white" opacity={0.55} />
              <circle
                cx={pos.x}
                cy={pos.y}
                r={1.15}
                fill="none"
                stroke="currentColor"
                strokeWidth={0.08}
                opacity={0.5}
              />
              <SocialIcon type={node.social} x={pos.x} y={pos.y} />
            </g>
          )
        })}
      </g>
    </svg>
  )
}
