import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Environment, Float, QuadraticBezierLine, RoundedBox } from "@react-three/drei"
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing"
import * as THREE from "three"

/* -------------------------------------------------------------------------- */
/*  Brand palette                                                             */
/* -------------------------------------------------------------------------- */

const ORANGE = "#e8571e"
const ORANGE_LIGHT = "#ff8a52"
const CHARCOAL = "#101010"

const damp = THREE.MathUtils.damp

/* -------------------------------------------------------------------------- */
/*  AI Vibe Core                                                              */
/* -------------------------------------------------------------------------- */

function VibeCore({ hovered }) {
  const inner = useRef(null)
  const shell = useRef(null)
  const halo = useRef(null)
  const innerMat = useRef(null)

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    // Heartbeat: two quick beats then a rest, then repeat.
    const beat =
      Math.pow(Math.sin(t * 2.1), 12) * 0.5 +
      Math.pow(Math.sin(t * 2.1 + 0.5), 12) * 0.35
    const pulse = 1 + beat * (hovered ? 0.22 : 0.13)

    if (inner.current) {
      inner.current.scale.setScalar(damp(inner.current.scale.x, pulse, 6, dt))
      inner.current.rotation.y += dt * 0.25
      inner.current.rotation.x += dt * 0.12
    }
    if (innerMat.current) {
      const target = (hovered ? 3.2 : 2.1) + beat * 2.4
      innerMat.current.emissiveIntensity = damp(
        innerMat.current.emissiveIntensity,
        target,
        6,
        dt,
      )
    }
    if (shell.current) {
      shell.current.rotation.y -= dt * 0.18
      shell.current.rotation.z += dt * 0.06
    }
    if (halo.current) {
      const s = 1 + beat * 0.4
      halo.current.scale.setScalar(damp(halo.current.scale.x, s, 5, dt))
      const m = halo.current.material
      m.opacity = damp(m.opacity, 0.12 + beat * 0.18, 6, dt)
    }
  })

  return (
    <group>
      {/* Glowing inner intelligence engine */}
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.5, 3]} />
        <meshStandardMaterial
          ref={innerMat}
          color={ORANGE}
          emissive={ORANGE}
          emissiveIntensity={2.2}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>

      {/* Faceted dark glass shell */}
      <mesh ref={shell}>
        <icosahedronGeometry args={[0.92, 1]} />
        <meshPhysicalMaterial
          color={CHARCOAL}
          roughness={0.15}
          metalness={0.4}
          transmission={0.55}
          thickness={1.2}
          ior={1.4}
          clearcoat={1}
          clearcoatRoughness={0.15}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Soft glow halo */}
      <mesh ref={halo}>
        <sphereGeometry args={[1.15, 32, 32]} />
        <meshBasicMaterial
          color={ORANGE_LIGHT}
          transparent
          opacity={0.14}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Content card glyphs                                                       */
/* -------------------------------------------------------------------------- */

function ReelGlyph() {
  return (
    <mesh position={[0, 0, 0.06]}>
      <coneGeometry args={[0.12, 0.22, 3]} />
      <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={2} roughness={0.3} />
    </mesh>
  )
}

function PostGlyph() {
  const dots = [
    [-0.1, 0.1],
    [0.1, 0.1],
    [-0.1, -0.1],
    [0.1, -0.1],
  ]
  return (
    <group position={[0, 0, 0.06]}>
      {dots.map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[0.11, 0.11, 0.04]} />
          <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

function StoryGlyph() {
  return (
    <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.16, 0.035, 12, 32]} />
      <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={2} roughness={0.3} />
    </mesh>
  )
}

function WaveGlyph() {
  const bars = useRef(null)
  useFrame((state) => {
    if (!bars.current) return
    const t = state.clock.elapsedTime
    bars.current.children.forEach((c, i) => {
      const h = 0.12 + (Math.sin(t * 4 + i * 0.9) * 0.5 + 0.5) * 0.28
      c.scale.y = h / 0.2
    })
  })
  return (
    <group ref={bars} position={[0, 0, 0.06]}>
      {[-0.18, -0.06, 0.06, 0.18].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]}>
          <boxGeometry args={[0.05, 0.2, 0.05]} />
          <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={1.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

const GLYPHS = {
  reel: ReelGlyph,
  post: PostGlyph,
  story: StoryGlyph,
  wave: WaveGlyph,
}

/* -------------------------------------------------------------------------- */
/*  Orbiting frosted content card + energy ribbon                             */
/* -------------------------------------------------------------------------- */

function ContentCard({ config, index, hovered }) {
  const anchor = useRef(null)
  const Glyph = GLYPHS[config.type]

  const basePos = useMemo(() => {
    return [
      Math.cos(config.angle) * config.radius,
      config.height,
      Math.sin(config.angle) * config.radius,
    ]
  }, [config])

  useFrame((state, dt) => {
    if (!anchor.current) return
    const t = state.clock.elapsedTime
    // Zero-gravity float
    anchor.current.position.y = damp(
      anchor.current.position.y,
      basePos[1] + Math.sin(t * config.speed + index) * 0.18,
      4,
      dt,
    )
    // Micro rotation
    anchor.current.rotation.z = Math.sin(t * 0.6 + index) * 0.12
    anchor.current.rotation.x = Math.cos(t * 0.5 + index) * 0.08
  })

  return (
    <group>
      {/* Energy ribbon from core to card */}
      <QuadraticBezierLine
        start={[0, 0, 0]}
        end={basePos}
        mid={[basePos[0] * 0.4, basePos[1] * 0.5 + 0.3, basePos[2] * 0.4]}
        color={ORANGE}
        lineWidth={hovered ? 2.4 : 1.6}
        transparent
        opacity={0.55}
        dashed
        dashScale={6}
        gapSize={3}
      />

      <group ref={anchor} position={basePos}>
        {/* Billboard-ish frosted glass card */}
        <group rotation={[0, -config.angle + Math.PI / 2, 0]}>
          <RoundedBox args={[config.size[0], config.size[1], 0.08]} radius={0.06} smoothness={4}>
            <meshPhysicalMaterial
              color={CHARCOAL}
              roughness={0.1}
              metalness={0.2}
              transmission={0.9}
              thickness={0.6}
              ior={1.3}
              clearcoat={1}
              clearcoatRoughness={0.1}
              transparent
              opacity={0.85}
              reflectivity={0.6}
            />
          </RoundedBox>
          <Glyph />
        </group>
      </group>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Reaction particles                                                        */
/* -------------------------------------------------------------------------- */

function ReactionParticles({ hovered }) {
  const ref = useRef(null)
  const matRef = useRef(null)
  const count = 90

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const r = 1.4 + Math.random() * 2.2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = (Math.random() - 0.5) * 3.2
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      seeds[i] = Math.random() * Math.PI * 2
    }
    return { positions, seeds }
  }, [])

  useFrame((state, dt) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.rotation.y += dt * (hovered ? 0.14 : 0.06)
    const geo = ref.current.geometry
    const pos = geo.attributes.position
    for (let i = 0; i < count; i++) {
      const y = pos.getY(i)
      pos.setY(i, y + Math.sin(t * 1.5 + seeds[i]) * dt * 0.25)
    }
    pos.needsUpdate = true
    if (matRef.current) {
      matRef.current.opacity = 0.55 + Math.sin(t * 2) * 0.2
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        color={ORANGE_LIGHT}
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/* -------------------------------------------------------------------------- */
/*  Viral ripple rings                                                        */
/* -------------------------------------------------------------------------- */

function ViralRipple({ hovered, offset }) {
  const ref = useRef(null)

  useFrame((state) => {
    if (!ref.current) return
    const speed = hovered ? 0.9 : 0.55
    const cycle = (state.clock.elapsedTime * speed + offset) % 1
    const scale = 0.8 + cycle * (hovered ? 3.6 : 3)
    ref.current.scale.set(scale, scale, scale)
    const mat = ref.current.material
    mat.opacity = (1 - cycle) * (hovered ? 0.45 : 0.3)
  })

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.92, 1, 64]} />
      <meshBasicMaterial
        color={ORANGE}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

/* -------------------------------------------------------------------------- */
/*  Scene — parallax + orbit + hover spring                                   */
/* -------------------------------------------------------------------------- */

const CARDS = [
  { type: "reel", angle: 0, radius: 1.8, height: 0.5, size: [0.85, 1.1], speed: 1.1 },
  { type: "story", angle: Math.PI * 0.5, radius: 1.9, height: -0.6, size: [0.8, 1.05], speed: 0.9 },
  { type: "post", angle: Math.PI, radius: 1.8, height: 0.7, size: [0.95, 0.95], speed: 1.2 },
  { type: "wave", angle: Math.PI * 1.5, radius: 1.9, height: -0.4, size: [1.05, 0.7], speed: 1.0 },
  { type: "reel", angle: Math.PI * 0.28, radius: 2.1, height: 1.1, size: [0.6, 0.8], speed: 1.3 },
  { type: "post", angle: Math.PI * 1.28, radius: 2.1, height: -1.2, size: [0.65, 0.65], speed: 0.85 },
]

function Scene({ hovered }) {
  const group = useRef(null)
  const orbit = useRef(null)
  const rim = useRef(null)

  useFrame((state, dt) => {
    const { pointer } = state

    if (group.current) {
      // Parallax tilt driven by pointer with spring damping
      group.current.rotation.y = damp(group.current.rotation.y, pointer.x * 0.5, 4, dt)
      group.current.rotation.x = damp(group.current.rotation.x, -pointer.y * 0.35, 4, dt)
      const target = hovered ? 1.05 : 1
      group.current.scale.setScalar(damp(group.current.scale.x, target, 5, dt))
    }

    if (orbit.current) {
      orbit.current.rotation.y += dt * (hovered ? 0.28 : 0.16)
    }

    if (rim.current) {
      // Lighting shifts with pointer
      rim.current.position.x = damp(rim.current.position.x, pointer.x * 4, 4, dt)
      rim.current.position.y = damp(rim.current.position.y, 2 + pointer.y * 3, 4, dt)
    }
  })

  return (
    <group ref={group}>
      {/* Lighting */}
      <ambientLight intensity={0.35} />
      <pointLight ref={rim} position={[3, 3, 2]} intensity={40} color={ORANGE_LIGHT} distance={12} />
      <directionalLight position={[-4, 2, -3]} intensity={1.2} color="#ffffff" />

      <VibeCore hovered={hovered} />

      <group ref={orbit}>
        {CARDS.map((c, i) => (
          <ContentCard key={i} config={c} index={i} hovered={hovered} />
        ))}
      </group>

      <ReactionParticles hovered={hovered} />

      <ViralRipple hovered={hovered} offset={0} />
      <ViralRipple hovered={hovered} offset={0.33} />
      <ViralRipple hovered={hovered} offset={0.66} />

      <Environment preset="night" />
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Public component                                                          */
/* -------------------------------------------------------------------------- */

export function VibeMarketingIcon({ className }) {
  const [hovered, setHovered] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return <div className={className} aria-hidden />
  }

  return (
    <div
      className={className}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={{ touchAction: "none" }}
      role="img"
      aria-label="Animated 3D icon of an AI core amplifying creative marketing signals"
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
        style={{ background: "transparent" }}
      >
        <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
          <Scene hovered={hovered} />
        </Float>

        <EffectComposer>
          <Bloom intensity={0.9} luminanceThreshold={0.2} luminanceSmoothing={0.9} mipmapBlur />
          <Vignette eskil={false} offset={0.3} darkness={0.6} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}

export default VibeMarketingIcon