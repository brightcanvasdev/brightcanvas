import { useRef, useMemo, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { RoundedBox, Line } from "@react-three/drei"
import { EffectComposer, Bloom } from "@react-three/postprocessing"
import * as THREE from "three"

/* -------------------------------------------------------------------------- */
/*  Palette                                                                    */
/* -------------------------------------------------------------------------- */

const ORANGE = "#e8571e"
const ORANGE_LIGHT = "#ff8a5c"
const CARD = "#1a1a1a"
const WHITE = "#f4f4f5"
const GRAY = "#4a4a4a"

const cOrange = new THREE.Color(ORANGE)
const cOrangeLight = new THREE.Color(ORANGE_LIGHT)
const cWhite = new THREE.Color(WHITE)

/* -------------------------------------------------------------------------- */
/*  Central AI voice core                                                      */
/* -------------------------------------------------------------------------- */

function VoiceCore({ activity }) {
  const inner = useRef(null)
  const innerMat = useRef(null)
  const shell = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const a = activity.current.intensity
    const pulse = 1 + Math.sin(t * 3.4) * (0.05 + a * 0.09) + Math.sin(t * 7.1) * 0.02
    if (inner.current) {
      inner.current.scale.setScalar(0.62 * pulse)
      inner.current.rotation.y = t * 0.35
      inner.current.rotation.x = t * 0.2
    }
    if (innerMat.current) {
      innerMat.current.emissiveIntensity = 1.6 + a * 2.6 + Math.sin(t * 3.4) * 0.3
    }
    if (shell.current) {
      shell.current.rotation.y = -t * 0.15
      shell.current.scale.setScalar(1 + Math.sin(t * 2) * 0.015)
    }
  })

  return (
    <group>
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.75, 4]} />
        <meshStandardMaterial
          ref={innerMat}
          color={ORANGE}
          emissive={ORANGE}
          emissiveIntensity={2}
          roughness={0.25}
          metalness={0.1}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={shell}>
        <icosahedronGeometry args={[0.7, 2]} />
        <meshBasicMaterial color={ORANGE_LIGHT} wireframe transparent opacity={0.28} toneMapped={false} />
      </mesh>

      <mesh>
        <sphereGeometry args={[1.05, 48, 48]} />
        <meshPhysicalMaterial
          color={WHITE}
          transmission={0.9}
          thickness={0.6}
          roughness={0.15}
          metalness={0}
          ior={1.3}
          transparent
          opacity={0.14}
          clearcoat={1}
          clearcoatRoughness={0.2}
        />
      </mesh>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Radiating voice waveform rings                                             */
/* -------------------------------------------------------------------------- */

function WaveRing({ delay, activity }) {
  const ref = useRef(null)
  const mat = useRef(null)

  useFrame((state) => {
    const a = activity.current.intensity
    const speed = 0.45 + a * 0.4
    const p = (state.clock.elapsedTime * speed + delay) % 1
    const scale = 1.15 + p * (2.3 + a * 0.6)
    if (ref.current) ref.current.scale.set(scale, scale, scale)
    if (mat.current) mat.current.opacity = (1 - p) * (0.5 + a * 0.4)
  })

  return (
    <mesh ref={ref}>
      <torusGeometry args={[1, 0.014, 16, 96]} />
      <meshBasicMaterial ref={mat} color={ORANGE_LIGHT} transparent opacity={0.4} toneMapped={false} />
    </mesh>
  )
}

/* -------------------------------------------------------------------------- */
/*  Orbiting call nodes                                                        */
/* -------------------------------------------------------------------------- */

function CallNode({ radius, speed, phase, tilt, activity }) {
  const ref = useRef(null)
  const mat = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const a = activity.current.intensity
    const angle = t * speed * (1 + a * 0.5) + phase
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    const y = Math.sin(angle) * Math.sin(tilt) * radius
    if (ref.current) {
      ref.current.position.set(x, y, z * Math.cos(tilt))
      const s = 1 + Math.sin(t * 4 + phase) * 0.12
      ref.current.scale.setScalar(s)
    }
    if (mat.current) mat.current.emissiveIntensity = 1.4 + a * 1.6 + Math.sin(t * 5 + phase) * 0.4
  })

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshStandardMaterial
          ref={mat}
          color={ORANGE}
          emissive={ORANGE}
          emissiveIntensity={1.6}
          roughness={0.3}
          toneMapped={false}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.15, 20, 20]} />
        <meshBasicMaterial color={ORANGE_LIGHT} transparent opacity={0.15} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Floating info cards (customer profile / calendar / follow-up)              */
/* -------------------------------------------------------------------------- */

function InfoCard({ position, type, floatPhase, activity }) {
  const group = useRef(null)
  const glow = useRef(null)
  const base = useMemo(() => new THREE.Vector3(...position), [position])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const a = activity.current.intensity
    if (group.current) {
      group.current.position.y = base.y + Math.sin(t * 0.9 + floatPhase) * 0.12
      group.current.position.x = base.x + Math.cos(t * 0.6 + floatPhase) * 0.05
      group.current.rotation.z = Math.sin(t * 0.5 + floatPhase) * 0.06
      group.current.rotation.y = Math.sin(t * 0.4 + floatPhase) * 0.12
    }
    if (glow.current) glow.current.opacity = 0.25 + a * 0.35 + Math.sin(t * 2 + floatPhase) * 0.05
  })

  return (
    <group ref={group} position={position}>
      <RoundedBox args={[0.72, 0.48, 0.02]} radius={0.06} smoothness={4} position={[0, 0, -0.02]}>
        <meshBasicMaterial ref={glow} color={ORANGE} transparent opacity={0.3} toneMapped={false} />
      </RoundedBox>
      <RoundedBox args={[0.68, 0.44, 0.04]} radius={0.05} smoothness={4}>
        <meshStandardMaterial color={CARD} roughness={0.5} metalness={0.2} />
      </RoundedBox>

      {type === "profile" && (
        <group position={[0, 0, 0.03]}>
          <mesh position={[-0.28, 0.1, 0]}>
            <circleGeometry args={[0.11, 24]} />
            <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.8} toneMapped={false} />
          </mesh>
          <mesh position={[0.08, 0.16, 0]}>
            <planeGeometry args={[0.42, 0.06]} />
            <meshBasicMaterial color={WHITE} />
          </mesh>
          <mesh position={[0.02, 0.04, 0]}>
            <planeGeometry args={[0.3, 0.05]} />
            <meshBasicMaterial color={GRAY} />
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <planeGeometry args={[0.7, 0.05]} />
            <meshBasicMaterial color={GRAY} />
          </mesh>
        </group>
      )}

      {type === "calendar" && (
        <group position={[0, 0, 0.03]}>
          <mesh position={[0, 0.19, 0]}>
            <planeGeometry args={[0.7, 0.12]} />
            <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.7} toneMapped={false} />
          </mesh>
          {[-0.22, 0, 0.22].map((x) =>
            [-0.02, -0.18].map((y) => (
              <mesh key={`${x}-${y}`} position={[x, y, 0]}>
                <planeGeometry args={[0.14, 0.1]} />
                <meshBasicMaterial color={x === 0 && y === -0.02 ? ORANGE_LIGHT : GRAY} toneMapped={false} />
              </mesh>
            )),
          )}
        </group>
      )}

      {type === "check" && (
        <group position={[0, 0, 0.03]}>
          <mesh>
            <circleGeometry args={[0.17, 32]} />
            <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
          <Line
            points={[
              [-0.07, 0, 0.01],
              [-0.02, -0.06, 0.01],
              [0.08, 0.06, 0.01],
            ]}
            color={WHITE}
            lineWidth={3}
          />
        </group>
      )}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Energy connection between core and a card                                  */
/* -------------------------------------------------------------------------- */

function EnergyLink({ target, activity }) {
  const ref = useRef(null)
  const points = useMemo(() => {
    const start = new THREE.Vector3(0, 0, 0)
    const end = new THREE.Vector3(...target)
    const mid = start.clone().lerp(end, 0.5)
    mid.y += 0.35
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
    return curve.getPoints(40)
  }, [target])

  useFrame((state) => {
    const a = activity.current.intensity
    if (ref.current?.material) {
      ref.current.material.opacity = 0.12 + a * 0.4
      ref.current.material.dashOffset = -state.clock.elapsedTime * (0.4 + a * 0.8)
    }
  })

  return (
    <Line
      ref={ref}
      points={points}
      color={ORANGE_LIGHT}
      lineWidth={1.4}
      dashed
      dashScale={6}
      dashSize={0.3}
      gapSize={0.2}
      transparent
      opacity={0.2}
      toneMapped={false}
    />
  )
}

/* -------------------------------------------------------------------------- */
/*  24/7 orbit ring with a traveling day/night light                          */
/* -------------------------------------------------------------------------- */

function OrbitRing({ activity }) {
  const group = useRef(null)
  const traveler = useRef(null)
  const travelerMat = useRef(null)
  const radius = 2.0

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const a = activity.current.intensity
    if (group.current) group.current.rotation.z = t * 0.12
    const angle = t * (0.5 + a * 0.3)
    if (traveler.current) {
      traveler.current.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0)
    }
    if (travelerMat.current) {
      const mix = (Math.sin(angle) + 1) / 2
      travelerMat.current.color.copy(cOrange).lerp(cWhite, mix * 0.7)
      travelerMat.current.emissive.copy(cOrange).lerp(cWhite, mix * 0.7)
      travelerMat.current.emissiveIntensity = 2 + a * 1.5
    }
  })

  return (
    <group ref={group} rotation={[Math.PI / 2.5, 0, 0]}>
      <mesh>
        <torusGeometry args={[radius, 0.008, 12, 160]} />
        <meshBasicMaterial color={GRAY} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <mesh ref={traveler}>
        <sphereGeometry args={[0.07, 20, 20]} />
        <meshStandardMaterial ref={travelerMat} color={ORANGE} emissive={ORANGE} emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Follow-up timeline with sequential glowing checkpoints                     */
/* -------------------------------------------------------------------------- */

function Timeline({ activity }) {
  const count = 4
  const spacing = 0.55
  const startX = (-(count - 1) * spacing) / 2
  const dots = useRef([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const a = activity.current.intensity
    const active = (t * (0.7 + a * 0.5)) % (count + 1)
    dots.current.forEach((d, i) => {
      if (!d) return
      const on = active > i ? 1 : 0.12
      const mat = d.material
      mat.emissiveIntensity = on * (1.8 + a)
      mat.color.copy(on > 0.5 ? cOrangeLight : new THREE.Color(GRAY))
      mat.emissive.copy(cOrange)
      d.scale.setScalar(0.9 + (on > 0.5 ? Math.sin(t * 4 + i) * 0.08 + 0.15 : 0))
    })
  })

  return (
    <group position={[0, -2.1, 0]}>
      <Line
        points={[
          [startX, 0, 0],
          [startX + (count - 1) * spacing, 0, 0],
        ]}
        color={GRAY}
        lineWidth={1.2}
        transparent
        opacity={0.4}
      />
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) dots.current[i] = el
          }}
          position={[startX + i * spacing, 0, 0]}
        >
          <sphereGeometry args={[0.07, 20, 20]} />
          <meshStandardMaterial color={GRAY} emissive={ORANGE} emissiveIntensity={0.5} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/*  Ambient floating particles                                                 */
/* -------------------------------------------------------------------------- */

function Particles({ count = 160 }) {
  const ref = useRef(null)
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 1.5 + Math.random() * 3
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6
      arr[i * 3 + 2] = r * Math.cos(phi)
    }
    return arr
  }, [count])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.03
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={ORANGE_LIGHT} size={0.035} transparent opacity={0.6} sizeAttenuation toneMapped={false} />
    </points>
  )
}

/* -------------------------------------------------------------------------- */
/*  Scene: parallax + hover, drives interaction intensity                      */
/* -------------------------------------------------------------------------- */

function Scene({ hovered }) {
  const root = useRef(null)
  const activity = useRef({ intensity: 0.35, targetIntensity: 0.35 })
  const { pointer } = useThree()

  const cards = useMemo(
    () => [
      { position: [-1.6, 0.7, 0.3], type: "profile", phase: 0 },
      { position: [1.6, 0.5, -0.2], type: "profile", phase: 1.5 },
      { position: [1.4, -0.7, 0.4], type: "calendar", phase: 3 },
      { position: [-1.5, -0.6, -0.3], type: "check", phase: 4.2 },
      { position: [0.1, 1.3, -0.4], type: "check", phase: 2.1 },
    ],
    [],
  )

  useFrame((_, delta) => {
    const pointerMag = Math.min(1, Math.hypot(pointer.x, pointer.y))
    activity.current.targetIntensity = 0.35 + (hovered ? 0.45 : 0) + pointerMag * 0.2
    activity.current.intensity = THREE.MathUtils.damp(
      activity.current.intensity,
      activity.current.targetIntensity,
      4,
      delta,
    )

    if (root.current) {
      const targetY = pointer.x * 0.4
      const targetX = -pointer.y * 0.3
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, targetY, 3, delta)
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, targetX, 3, delta)
      const s = THREE.MathUtils.damp(root.current.scale.x, hovered ? 1.05 : 1, 5, delta)
      root.current.scale.setScalar(s)
    }
  })

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 4]} intensity={40} color={ORANGE_LIGHT} />
      <pointLight position={[-4, -2, 2]} intensity={18} color={WHITE} />
      <directionalLight position={[0, 5, 5]} intensity={1.2} />

      <group ref={root}>
        <VoiceCore activity={activity} />
        <WaveRing delay={0} activity={activity} />
        <WaveRing delay={0.33} activity={activity} />
        <WaveRing delay={0.66} activity={activity} />

        <CallNode radius={1.2} speed={0.5} phase={0} tilt={0.3} activity={activity} />
        <CallNode radius={1.35} speed={0.4} phase={2} tilt={0.6} activity={activity} />
        <CallNode radius={1.15} speed={0.6} phase={4} tilt={-0.4} activity={activity} />
        <CallNode radius={1.45} speed={0.35} phase={5.2} tilt={0.15} activity={activity} />

        {cards.map((c, i) => (
          <group key={i}>
            <EnergyLink target={c.position} activity={activity} />
            <InfoCard position={c.position} type={c.type} floatPhase={c.phase} activity={activity} />
          </group>
        ))}

        <OrbitRing activity={activity} />
        <Timeline activity={activity} />
        <Particles />
      </group>

      <EffectComposer>
        <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.6} luminanceSmoothing={0.3} radius={0.7} />
      </EffectComposer>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*  Public component                                                           */
/* -------------------------------------------------------------------------- */

export default function AiCallingAgentIcon({ className }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className={className ?? "w-full h-full"}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      role="img"
      aria-label="Animated 3D icon of an AI voice agent making 24/7 sales calls and follow-ups"
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Scene hovered={hovered} />
      </Canvas>
    </div>
  )
}