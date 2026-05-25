const WAVE_SPAN = 2.422
/** 1 = tamaño base. 2 = el doble de grande. */
const DIAMOND_SCALE = 2.35
const FACE_OVERLAP = 1.11
const REF_COLUMNS = 7
const COL_STEP_MUL = 1.4
const ROW_STEP_MUL = 0.7

function edgeKey(x1, y1, x2, y2) {
  const r = (v) => Math.round(v)
  const a = `${r(x1)},${r(y1)}`
  const b = `${r(x2)},${r(y2)}`
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

function pickGlowTone(ny, height) {
  const t = ny / height
  if (t < 0.3) return 'pink'
  if (t < 0.58) return 'violet'
  return 'blue'
}

function hashDistort(px, py) {
  const x = Math.sin(px * 0.031) * 43758.5453
  const y = Math.sin(py * 0.027 + x) * 12345.6789
  return y - Math.floor(y)
}

function waveDelayDistorted(px, py, width, height) {
  const cx = width / 2
  const cy = height / 2
  const maxDist = Math.hypot(cx, cy)
  const dx = px - cx
  const dy = py - cy
  const dist = Math.hypot(dx, dy) / maxDist
  const angle = Math.atan2(dy, dx)
  const angleNorm = (angle + Math.PI) / (Math.PI * 2)

  const spiral = (angleNorm + dist * 2.8) % 1
  const ripple = Math.sin(angle * 4 + dist * 11) * 0.12
  const ripple2 = Math.cos(angle * 6 - dist * 8) * 0.1
  const grain = hashDistort(px, py) * 0.24

  const inward = dist * WAVE_SPAN * 0.38
  const twist = spiral * WAVE_SPAN * 0.58
  const noise = (ripple + ripple2 + grain) * WAVE_SPAN * 0.5

  return Math.min(Math.max(inward + twist + noise, 0), WAVE_SPAN * 0.98)
}

function pickDiamondType(row, col) {
  const n = (row * 5 + col * 3) % 6
  if (n <= 1) return 'formed'
  if (n <= 3) return 'long'
  return 'wide'
}

/** Misma longitud de lado en todos los tipos para que encajen. */
function diamondDims(type, unit) {
  if (type === 'long') {
    return { hw: unit * 0.52, hh: unit * 0.88 }
  }
  if (type === 'wide') {
    return { hw: unit * 0.88, hh: unit * 0.52 }
  }
  return { hw: unit * 0.72, hh: unit * 0.72 }
}

function diamondVerts(cx, cy, hw, hh) {
  const r = (v) => Math.round(v)
  return [
    [r(cx), r(cy - hh)],
    [r(cx + hw), r(cy)],
    [r(cx), r(cy + hh)],
    [r(cx - hw), r(cy)],
  ]
}

function diamondPoints(verts) {
  return verts.map(([x, y]) => `${x},${y}`).join(' ')
}

export function buildMosaicMesh(width, height) {
  const unit = (width / REF_COLUMNS) * DIAMOND_SCALE
  const colStep = unit * COL_STEP_MUL
  const rowStep = unit * ROW_STEP_MUL

  const cols = Math.ceil(width / colStep) + 4
  const rows = Math.ceil(height / rowStep) + 4

  const globalEdges = new Map()
  const cells = []

  let id = 0
  for (let row = -1; row < rows; row += 1) {
    const offsetX = (row % 2) * (colStep / 2)
    for (let col = -1; col < cols; col += 1) {
      const cx = col * colStep + offsetX + colStep / 2
      const cy = row * rowStep + rowStep
      const type = pickDiamondType(row, col)
      const { hw, hh } = diamondDims(type, unit)

      if (cx < -unit * 3 || cx > width + unit * 3 || cy < -unit * 3 || cy > height + unit * 3) {
        continue
      }

      const faceVerts = diamondVerts(cx, cy, hw * FACE_OVERLAP, hh * FACE_OVERLAP)
      const edgeVerts = diamondVerts(cx, cy, hw, hh)
      const glow = pickGlowTone(cy, height)
      const mirrorDelay = waveDelayDistorted(cx, cy, width, height) + 0.102

      const dx = cx - width / 2
      const dy = cy - height / 2
      const angle = Math.atan2(dy, dx)
      const dist = Math.hypot(dx, dy) / Math.hypot(width / 2, height / 2)
      const shatterDelay = Math.min(dist * 0.11 + hashDistort(cx, cy) * 0.028, 0.13)

      cells.push({
        id: id + 1,
        points: diamondPoints(faceVerts),
        verts: faceVerts,
        cx,
        cy,
        type,
        angle,
        dist,
        glow,
        mirrorDelay: Math.min(mirrorDelay, WAVE_SPAN),
        shatterDelay,
      })
      id += 1

      for (let v = 0; v < 4; v += 1) {
        const [x1, y1] = edgeVerts[v]
        const [x2, y2] = edgeVerts[(v + 1) % 4]
        const key = edgeKey(x1, y1, x2, y2)
        if (globalEdges.has(key)) continue

        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2

        if (hashDistort(mx * 1.3, my * 1.1) < 0.42) continue

        globalEdges.set(key, {
          id: key,
          x1,
          y1,
          x2,
          y2,
          waveDelay: waveDelayDistorted(mx, my, width, height),
          glow: pickGlowTone(my, height),
        })
      }
    }
  }

  return {
    cells,
    edges: [...globalEdges.values()].sort((a, b) => a.waveDelay - b.waveDelay),
  }
}

/** Duración CSS de cada pulso neón en grietas / espejo (s). */
export const WAVE_RUN_SEC = 0.763

/** ms hasta que termina la onda; inicia salida un poco antes del último pulso. */
export function getMosaicWaveEndMs(mesh, overlapMs = 290) {
  const edgeMax = mesh.edges.length
    ? Math.max(...mesh.edges.map((e) => e.waveDelay))
    : 0
  const mirrorMax = mesh.cells.length
    ? Math.max(...mesh.cells.map((c) => c.mirrorDelay))
    : 0
  const peakSec = Math.max(edgeMax, mirrorMax) + WAVE_RUN_SEC
  return Math.max(800, Math.round(peakSec * 1000 - overlapMs))
}

/** @deprecated Usar getMosaicWaveEndMs(mesh) */
export const MOSAIC_WAVE_MS = Math.round(WAVE_SPAN * 0.98 * 1000 + WAVE_RUN_SEC * 1000)

function lerpPt(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

function edgeLen(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}

function triCentroid(p1, p2, p3) {
  return [(p1[0] + p2[0] + p3[0]) / 3, (p1[1] + p2[1] + p3[1]) / 3]
}

function pushCrystalShard(shards, nextId, p1, p2, p3, cellId) {
  const [sx, sy] = triCentroid(p1, p2, p3)
  const shine = hashDistort(sx, sy + cellId) * 360
  shards.push({
    index: nextId.index,
    points: `${Math.round(p1[0])},${Math.round(p1[1])} ${Math.round(p2[0])},${Math.round(p2[1])} ${Math.round(p3[0])},${Math.round(p3[1])}`,
    cx: sx,
    cy: sy,
    shine,
  })
  nextId.index += 1
}

function rayHitPolygon(px, py, dx, dy, verts) {
  let hit = null
  let minT = Infinity

  for (let i = 0; i < verts.length; i += 1) {
    const [x1, y1] = verts[i]
    const [x2, y2] = verts[(i + 1) % verts.length]
    const ex = x2 - x1
    const ey = y2 - y1
    const denom = dx * ey - dy * ex
    if (Math.abs(denom) < 1e-6) continue

    const t = ((x1 - px) * ey - (y1 - py) * ex) / denom
    const u = ((x1 - px) * dy - (y1 - py) * dx) / denom
    if (t > 0.001 && u >= 0 && u <= 1 && t < minT) {
      minT = t
      hit = [px + dx * t, py + dy * t]
    }
  }

  return hit
}

function buildShatterImpact(cell) {
  const { cx, cy, id, verts } = cell
  const hw = Math.max(...verts.map((v) => Math.abs(v[0] - cx)), 8)
  const hh = Math.max(...verts.map((v) => Math.abs(v[1] - cy)), 8)
  const h1 = hashDistort(cx + id, cy)
  const h2 = hashDistort(cy, cx + id)

  return [
    cx + (h1 - 0.5) * hw * 0.32,
    cy + (h2 - 0.5) * hh * 0.32,
  ]
}

/** Astillas irregulares desde un punto de impacto (sin cuadrícula). */
function buildShatterGeometry(cell) {
  const { verts, cx, cy, id } = cell
  const impact = buildShatterImpact(cell)
  const rayCount = 5 + (id % 3)
  const endpoints = []
  const baseAngle = hashDistort(cx, cy + id) * Math.PI * 2

  for (let i = 0; i < rayCount; i += 1) {
    const wobble = (hashDistort(id + i * 1.7, cx + cy) - 0.5) * 0.62
    const angle = baseAngle + (i / rayCount) * Math.PI * 2 + wobble
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    const hit = rayHitPolygon(impact[0], impact[1], dx, dy, verts)
    if (!hit) continue

    const pull = 0.05 + hashDistort(i, id) * 0.1
    endpoints.push([
      hit[0] + (impact[0] - hit[0]) * pull,
      hit[1] + (impact[1] - hit[1]) * pull,
    ])
  }

  endpoints.sort(
    (a, b) => Math.atan2(a[1] - impact[1], a[0] - impact[0])
      - Math.atan2(b[1] - impact[1], b[0] - impact[0]),
  )

  return { impact, endpoints }
}

/** Astillas de vidrio irregulares (no cuadros ni rejilla). */
export function buildCrystalShards(cell) {
  const { id } = cell
  const { impact, endpoints } = buildShatterGeometry(cell)
  const shards = []
  const nextId = { index: 0 }

  for (let i = 0; i < endpoints.length; i += 1) {
    const a = endpoints[i]
    const b = endpoints[(i + 1) % endpoints.length]

    if (endpoints.length > 4 && i % 2 === 0 && hashDistort(i, cell.id) > 0.42) {
      const mid = lerpPt(a, b, 0.32 + hashDistort(a[0], a[1]) * 0.36)
      const kinkT = 0.5 + hashDistort(mid[0], mid[1]) * 0.28
      const kink = lerpPt(impact, mid, kinkT)
      pushCrystalShard(shards, nextId, impact, a, kink, id)
      pushCrystalShard(shards, nextId, impact, kink, b, id)
    } else {
      pushCrystalShard(shards, nextId, impact, a, b, id)
    }
  }

  return shards.slice(0, 9)
}

export const buildGlassShards = buildCrystalShards

/** Grietas radiales irregulares hacia el impacto. */
export function buildCrystalCracks(cell) {
  const { impact, endpoints } = buildShatterGeometry(cell)
  const lines = []

  endpoints.forEach((pt, i) => {
    lines.push({
      x1: impact[0],
      y1: impact[1],
      x2: pt[0],
      y2: pt[1],
      len: Math.round(edgeLen(impact, pt)),
    })

    if (i > 0 && hashDistort(i, cell.id) > 0.55) {
      const prev = endpoints[i - 1]
      const chord = lerpPt(prev, pt, 0.38 + hashDistort(pt[0], pt[1]) * 0.24)
      lines.push({
        x1: chord[0],
        y1: chord[1],
        x2: lerpPt(impact, pt, 0.62)[0],
        y2: lerpPt(impact, pt, 0.62)[1],
        len: Math.round(edgeLen(chord, lerpPt(impact, pt, 0.62))),
      })
    }
  })

  return lines
}

export const buildGlassCracks = buildCrystalCracks

function pickParticleGlow(cell, seed) {
  const roll = hashDistort(cell.cx + seed, cell.cy + seed * 2)
  if (roll < 0.34) return 'pink'
  if (roll < 0.67) return 'violet'
  return 'blue'
}

/** Puntitos neón que salen volando al romperse. */
export function buildNeonBurstParticles(cell) {
  const count = 4 + Math.floor(hashDistort(cell.cx, cell.cy) * 3)
  const particles = []

  for (let i = 0; i < count; i += 1) {
    const h1 = hashDistort(cell.cx + i * 2.17, cell.cy + i * 1.43)
    const h2 = hashDistort(cell.cy + i, cell.cx + cell.id)
    const angle = h1 * Math.PI * 2
    const speed = 140 + h2 * 340
    const jitterX = (h1 - 0.5) * 18
    const jitterY = (h2 - 0.5) * 14

    particles.push({
      id: `${cell.id}-n${i}`,
      x0: cell.cx + jitterX,
      y0: cell.cy + jitterY,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      color: pickParticleGlow(cell, i),
      size: 2.5 + h1 * 5.5,
      delay: cell.shatterDelay + h2 * 0.07,
      duration: 0.5 + h1 * 0.45,
    })
  }

  return particles
}

export function buildAllShatterParticles(mesh) {
  const fromCells = mesh.cells.flatMap((cell) => buildNeonBurstParticles(cell))
  const fromEdges = mesh.edges.flatMap((edge, i) => {
    if (i % 2 !== 0) return []
    const mx = (edge.x1 + edge.x2) / 2
    const my = (edge.y1 + edge.y2) / 2
    const h = hashDistort(mx, my)
    const angle = h * Math.PI * 2
    const speed = 90 + hashDistort(my, mx) * 220
    return [
      {
        id: `edge-${i}-a`,
        x0: mx,
        y0: my,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        color: edge.glow,
        size: 3 + h * 4,
        delay: h * 0.1,
        duration: 0.55 + h * 0.3,
      },
      {
        id: `edge-${i}-b`,
        x0: mx + 4,
        y0: my - 3,
        dx: Math.cos(angle + 1.2) * speed * 1.1,
        dy: Math.sin(angle + 1.2) * speed * 1.1,
        color: edge.glow,
        size: 2 + h * 3,
        delay: h * 0.1 + 0.025,
        duration: 0.48 + h * 0.35,
      },
    ]
  })

  return [...fromCells, ...fromEdges].slice(0, 520)
}
