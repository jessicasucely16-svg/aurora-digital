import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import {
  PANTALLAS,
  PANTALLAS_SOCIALES,
  PANTALLA_PLANE_HEIGHT,
  PANTALLA_PLANE_WIDTH,
  PANTALLA_SOCIAL_RADIUS,
} from './earthPantallas'

function isEarthLand(r, g, b) {
  if (b > r + 18 && b > g + 8 && b > 95) return false
  if (g >= b - 6 && r + g > b * 1.1) return true
  if (r > b + 14 && r > 75) return true
  return g > 68 && g >= b
}

function boostScreenContrast(sourceTexture, contrast = 1.05) {
  const image = sourceTexture.image
  if (!image?.width) return sourceTexture

  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imgData.data

  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(
      255,
      Math.max(0, Math.round(((data[i] / 255 - 0.5) * contrast + 0.5) * 255)),
    )
    data[i + 1] = Math.min(
      255,
      Math.max(0, Math.round(((data[i + 1] / 255 - 0.5) * contrast + 0.5) * 255)),
    )
    data[i + 2] = Math.min(
      255,
      Math.max(0, Math.round(((data[i + 2] / 255 - 0.5) * contrast + 0.5) * 255)),
    )
  }

  ctx.putImageData(imgData, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function boostContinentsTexture(sourceTexture, boost = 1.03) {
  const image = sourceTexture.image
  if (!image?.width) return sourceTexture

  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imgData.data

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    if (!isEarthLand(r, g, b)) continue

    data[i] = Math.min(255, Math.round(r * boost))
    data[i + 1] = Math.min(255, Math.round(g * boost * 1.012))
    data[i + 2] = Math.min(255, Math.round(b * (1 + (boost - 1) * 0.35)))
  }

  ctx.putImageData(imgData, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const _inwardDir = new THREE.Vector3()
const _worldUp = new THREE.Vector3()
const _right = new THREE.Vector3()
const _up = new THREE.Vector3()
const _basis = new THREE.Matrix4()

/** Orienta el plano hacia el centro sin volteos ni espejo (up estable = Y). */
function orientTowardCenter(mesh, x, y, z) {
  _inwardDir.set(-x, -y, -z).normalize()
  _worldUp.set(0, 1, 0)
  _right.crossVectors(_worldUp, _inwardDir)

  if (_right.lengthSq() < 1e-6) {
    _worldUp.set(0, 0, 1)
    _right.crossVectors(_worldUp, _inwardDir)
  }

  _right.normalize()
  _up.crossVectors(_inwardDir, _right).normalize()
  _basis.makeBasis(_right, _up, _inwardDir)
  mesh.quaternion.setFromRotationMatrix(_basis)
}

function disposeMaterial(material) {
  if (!material) return
  const materials = Array.isArray(material) ? material : [material]
  materials.forEach((mat) => {
    Object.values(mat).forEach((value) => {
      if (value?.isTexture) value.dispose()
    })
    mat.dispose()
  })
}

export default function EarthUniverse3D({ className = '' }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x12182b)

    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    )
    camera.position.z = 5

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    container.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xb8c8e8, 0.44))

    const sunLight = new THREE.DirectionalLight(0xfff4e6, 1.56)
    sunLight.position.set(6, 4, 9)
    scene.add(sunLight)

    const rimLight = new THREE.PointLight(0x6ec8ff, 0.51, 30)
    rimLight.position.set(-7, 2, 5)
    scene.add(rimLight)

    const greenLight = new THREE.PointLight(0x62d48a, 0.075, 28)
    greenLight.position.set(3, -1, 5)
    scene.add(greenLight)

    const earthTint = new THREE.Color(1.14, 1.24, 1.1)

    const textureLoader = new THREE.TextureLoader()
    const disposables = []

    const tierraGroup = new THREE.Group()
    scene.add(tierraGroup)

    const tierraGeo = new THREE.SphereGeometry(2.25, 48, 48)
    const tierra = new THREE.Mesh(
      tierraGeo,
      new THREE.MeshStandardMaterial({
        color: earthTint,
        roughness: 0.66,
        metalness: 0.04,
      }),
    )
    tierra.renderOrder = 0
    tierraGroup.add(tierra)
    disposables.push(tierraGeo, tierra.material)

    textureLoader.load('/images/imagenes/mapa_tierra_realistic.jpg', (tierraTex) => {
      tierraTex.colorSpace = THREE.SRGBColorSpace
      const mapTex = boostContinentsTexture(tierraTex, 1.03)
      disposables.push(tierraTex, mapTex)

      tierra.material.dispose()
      tierra.material = new THREE.MeshStandardMaterial({
        map: mapTex,
        color: earthTint,
        roughness: 0.7,
        metalness: 0.02,
      })
      disposables.push(tierra.material)
    })

    const grupoOrbitas = new THREE.Group()
    scene.add(grupoOrbitas)

    const pantallaGeo = new THREE.PlaneGeometry(
      PANTALLA_PLANE_WIDTH,
      PANTALLA_PLANE_HEIGHT,
    )
    disposables.push(pantallaGeo)

    const addOrbitScreen = ({ src, x, y, z, round }) => {
      textureLoader.load(src, (pantallaTex) => {
        pantallaTex.colorSpace = THREE.SRGBColorSpace
        const mapTex = round ? pantallaTex : boostScreenContrast(pantallaTex, 1.05)
        disposables.push(pantallaTex)
        if (!round) disposables.push(mapTex)

        const pantallaMat = new THREE.MeshBasicMaterial({
          map: mapTex,
          side: round ? THREE.FrontSide : THREE.DoubleSide,
          transparent: true,
          depthWrite: false,
        })

        const geometry = round
          ? new THREE.CircleGeometry(PANTALLA_SOCIAL_RADIUS, 48)
          : pantallaGeo
        if (round) disposables.push(geometry)

        const meshPantalla = new THREE.Mesh(geometry, pantallaMat)
        meshPantalla.renderOrder = 2
        meshPantalla.position.set(x, y, z)
        if (round) {
          orientTowardCenter(meshPantalla, x, y, z)
        } else {
          meshPantalla.lookAt(0, 0, 0)
        }
        grupoOrbitas.add(meshPantalla)
        disposables.push(pantallaMat)
      })
    }

    PANTALLAS.forEach((pantalla) => addOrbitScreen(pantalla))
    PANTALLAS_SOCIALES.forEach((pantalla) => addOrbitScreen(pantalla))

    let frameId = 0
    const animate = () => {
      frameId = requestAnimationFrame(animate)
      if (!reducedMotion) {
        tierraGroup.rotation.y += 0.0044
        grupoOrbitas.rotation.y += 0.00567
        grupoOrbitas.rotation.x += 0.00113
      }
      renderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      const { clientWidth, clientHeight } = container
      if (clientWidth === 0 || clientHeight === 0) return
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(clientWidth, clientHeight)
    }

    const resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(container)
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      window.removeEventListener('resize', onResize)
      disposables.forEach((resource) => resource?.dispose?.())
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      className={`earth-universe-wrap ${className}`.trim()}
      aria-label="Universo 3D: planeta Tierra con pantallas orbitando"
      role="img"
    >
      <div
        ref={containerRef}
        className="earth-universe-canvas earth-universe-3d relative mx-auto h-[420px] w-full overflow-hidden sm:h-[500px] md:h-[620px] lg:h-[700px] xl:h-[760px]"
      />
    </div>
  )
}
