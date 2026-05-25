const PANTALLA_COUNT = 27
const ORBIT_RADIUS = 3.576
const SOCIAL_ORBIT_RADIUS = 3.056
const SOCIAL_COPIES = 3
const SOCIAL_RADIUS_STEP = 0.184

const SOCIAL_ICONS = [
  '/images/imagenes/social-facebook.png',
  '/images/imagenes/social-youtube.png',
  '/images/imagenes/social-tiktok.png',
  '/images/imagenes/social-instagram.png',
]

/** Distribución uniforme en esfera (Fibonacci) alrededor de la Tierra */
function orbitPosition(index, total, radius) {
  const golden = Math.PI * (3 - Math.sqrt(5))
  const y = 1 - (index / Math.max(1, total - 1)) * 2
  const r = Math.sqrt(Math.max(0, 1 - y * y))
  const theta = golden * index
  return {
    x: Math.cos(theta) * r * radius,
    y: y * radius * 0.88,
    z: Math.sin(theta) * r * radius,
  }
}

export const PANTALLAS = Array.from({ length: PANTALLA_COUNT }, (_, i) => ({
  src: `/images/imagenes/pantalla${i + 1}.png`,
  round: false,
  ...orbitPosition(i, PANTALLA_COUNT, ORBIT_RADIUS),
}))

/** Posición social: 3 anillos + fase por red para no amontonar copias */
function socialOrbitPosition(iconIndex, copyIndex) {
  const total = SOCIAL_ICONS.length * SOCIAL_COPIES
  const globalIndex = iconIndex * SOCIAL_COPIES + copyIndex
  const radius = SOCIAL_ORBIT_RADIUS + copyIndex * SOCIAL_RADIUS_STEP
  const pos = orbitPosition(globalIndex, total, radius)

  const phase =
    (iconIndex * (2 * Math.PI)) / SOCIAL_ICONS.length +
    (copyIndex * (2 * Math.PI)) / SOCIAL_COPIES
  const cos = Math.cos(phase)
  const sin = Math.sin(phase)

  return {
    x: pos.x * cos - pos.z * sin,
    y: pos.y + (copyIndex - 1) * 0.143,
    z: pos.x * sin + pos.z * cos,
  }
}

/** 4 redes × 3 copias, órbita cercana con más separación */
export const PANTALLAS_SOCIALES = SOCIAL_ICONS.flatMap((src, iconIndex) =>
  Array.from({ length: SOCIAL_COPIES }, (_, copyIndex) => ({
    src,
    round: true,
    ...socialOrbitPosition(iconIndex, copyIndex),
  })),
)

export const PANTALLA_PLANE_WIDTH = 0.446
export const PANTALLA_PLANE_HEIGHT = 0.637
export const PANTALLA_SOCIAL_RADIUS = 0.24
