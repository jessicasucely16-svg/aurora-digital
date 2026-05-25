export const SOCIAL_TYPES = ['instagram', 'facebook', 'tiktok']

export const SOCIAL_PATHS = {
  instagram:
    'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
  facebook:
    'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  tiktok:
    'M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z',
}

export function buildNetwork() {
  const nodes = []
  const lines = []
  const nodeMap = new Map()
  const lineSet = new Set()

  const getNode = (x, y) => {
    const key = `${Math.round(x * 10)},${Math.round(y * 10)}`
    if (!nodeMap.has(key)) {
      const id = nodes.length
      nodeMap.set(key, id)
      nodes.push({
        id,
        x,
        y,
        depth: 0.3 + ((id * 3) % 5) * 0.1,
        social: null,
      })
    }
    return nodeMap.get(key)
  }

  const addLine = (a, b) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`
    if (!lineSet.has(key)) {
      lineSet.add(key)
      lines.push([a, b])
    }
  }

  const addDiamond = (cx, cy, w, h) => {
    const top = getNode(cx, cy - h)
    const right = getNode(cx + w, cy)
    const bottom = getNode(cx, cy + h)
    const left = getNode(cx - w, cy)
    addLine(top, right)
    addLine(right, bottom)
    addLine(bottom, left)
    addLine(left, top)
  }

  const dw = 6.2
  const dh = 4.8
  const cols = 9
  const rows = 8
  const padX = 5
  const padY = 5
  const spanX = 90
  const spanY = 90
  const stepX = spanX / (cols - 1)
  const stepY = spanY / (rows - 1)

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = padX + col * stepX + (row % 2) * stepX * 0.28
      const cy = padY + row * stepY
      addDiamond(cx, cy, dw, dh)
    }
  }

  let socialIndex = 0
  nodes.forEach((node, index) => {
    if (index % 2 === 0) {
      node.social = SOCIAL_TYPES[socialIndex % SOCIAL_TYPES.length]
      socialIndex += 1
    }
  })

  return { nodes, lines }
}

export function shiftNode(node, mx, my) {
  return {
    x: node.x + mx * 22 * node.depth,
    y: node.y + my * 14 * node.depth,
  }
}

export function networkToSvgString(nodes, lines) {
  const scale = 0.09
  const offset = 12 * scale

  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
  <g stroke="#0c2d52" stroke-width="0.1" opacity="0.35">
`

  for (const [a, b] of lines) {
    const from = nodes[a]
    const to = nodes[b]
    svg += `    <line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"/>\n`
  }

  svg += '  </g>\n  <g fill="#0c2d52" opacity="0.5">\n'

  for (const node of nodes) {
    if (!node.social) {
      const r = node.depth * 0.35 + 0.18
      svg += `    <circle cx="${node.x}" cy="${node.y}" r="${r}"/>\n`
    }
  }

  svg += '  </g>\n  <g fill="#0c2d52">\n'

  for (const node of nodes) {
    if (node.social) {
      const path = SOCIAL_PATHS[node.social]
      const x = node.x - offset
      const y = node.y - offset
      svg += `    <circle cx="${node.x}" cy="${node.y}" r="1.15" fill="white" opacity="0.55"/>\n`
      svg += `    <g transform="translate(${x} ${y}) scale(${scale})" opacity="0.85"><path d="${path}"/></g>\n`
    }
  }

  svg += `  </g>
</svg>`

  return svg
}
