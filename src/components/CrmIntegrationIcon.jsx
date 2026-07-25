import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, RoundedBox, Html, Sparkles, Float } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useSpring, animated } from "@react-spring/three";
import * as THREE from "three";
import {
  Mail,
  Phone,
  Globe,
  MessageSquare,
  Calendar,
  TrendingUp,
  Megaphone,
  Headphones,
  Sparkles as SparklesIcon,
  User,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Palette                                                                    */
/* -------------------------------------------------------------------------- */

const ORANGE = "#e8571e";
const ORANGE_LIGHT = "#ff8a5c";
const CHARCOAL_LIGHT = "#1c1c1e";

/* -------------------------------------------------------------------------- */
/*  Data source definitions                                                    */
/* -------------------------------------------------------------------------- */

const SOURCES = [
  { id: "email", label: "Email", icon: <Mail size={18} strokeWidth={2} /> },
  { id: "phone", label: "Phone", icon: <Phone size={18} strokeWidth={2} /> },
  { id: "website", label: "Website", icon: <Globe size={18} strokeWidth={2} /> },
  { id: "chat", label: "Chat", icon: <MessageSquare size={18} strokeWidth={2} /> },
  { id: "calendar", label: "Calendar", icon: <Calendar size={18} strokeWidth={2} /> },
  { id: "pipeline", label: "Pipeline", icon: <TrendingUp size={18} strokeWidth={2} /> },
  { id: "marketing", label: "Marketing", icon: <Megaphone size={18} strokeWidth={2} /> },
  { id: "support", label: "Support", icon: <Headphones size={18} strokeWidth={2} /> },
];

const RADIUS = 2.3;

/* -------------------------------------------------------------------------- */
/*  Central intelligence core                                                  */
/* -------------------------------------------------------------------------- */

function CoreGlow({ color, scale }) {
  return (
    <mesh scale={scale}>
      <sphereGeometry args={[0.85, 32, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.14} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

function Core({ boost }) {
  const inner = useRef(null);
  const shell = useRef(null);
  const glowRef = useRef(null);
  const light = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const b = boost.current;
    const pulse = 0.5 + Math.sin(t * 1.6) * 0.5; // 0..1
    if (inner.current) {
      const mat = inner.current.material;
      mat.emissiveIntensity = 1.6 + pulse * 0.9 + b * 2.4;
      const s = 1 + pulse * 0.04 + b * 0.06;
      inner.current.scale.setScalar(s);
    }
    if (glowRef.current) {
      const g = 1 + pulse * 0.08 + b * 0.25;
      glowRef.current.scale.setScalar(g);
    }
    if (light.current) {
      light.current.intensity = 6 + pulse * 3 + b * 10;
    }
    if (shell.current) {
      shell.current.rotation.y = t * 0.25;
      shell.current.rotation.x = Math.sin(t * 0.4) * 0.15;
    }
  });

  return (
    <group>
      <pointLight ref={light} color={ORANGE} intensity={6} distance={14} />

      {/* glass shell */}
      <group ref={shell}>
        <RoundedBox args={[1.9, 1.9, 1.9]} radius={0.34} smoothness={6}>
          <meshPhysicalMaterial
            color={CHARCOAL_LIGHT}
            transmission={0.92}
            thickness={1.4}
            roughness={0.12}
            metalness={0}
            ior={1.4}
            clearcoat={1}
            clearcoatRoughness={0.1}
            transparent
            opacity={0.9}
            attenuationColor={ORANGE}
            attenuationDistance={3}
          />
        </RoundedBox>
        {/* wireframe accent */}
        <RoundedBox args={[1.92, 1.92, 1.92]} radius={0.34} smoothness={4}>
          <meshBasicMaterial color={ORANGE} wireframe transparent opacity={0.08} />
        </RoundedBox>
      </group>

      {/* glowing intelligence sphere */}
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.62, 4]} />
        <meshStandardMaterial
          color={ORANGE}
          emissive={ORANGE}
          emissiveIntensity={2}
          roughness={0.3}
          metalness={0.1}
          toneMapped={false}
        />
      </mesh>

      <group ref={glowRef}>
        <CoreGlow color={ORANGE_LIGHT} scale={1.1} />
        <CoreGlow color={ORANGE} scale={1.7} />
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Data source node + billboard icon                                          */
/* -------------------------------------------------------------------------- */

function DataNode({ source, index, boost }) {
  const group = useRef(null);
  const chip = useRef(null);
  const angle = (index / SOURCES.length) * Math.PI * 2;
  const yOffset = Math.sin(index * 1.7) * 0.7;

  const basePos = useMemo(
    () => new THREE.Vector3(Math.cos(angle) * RADIUS, yOffset, Math.sin(angle) * RADIUS),
    [angle, yOffset],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = basePos.y + Math.sin(t * 0.9 + index) * 0.14;
    }
    if (chip.current) {
      chip.current.rotation.y = t * 0.4 + index;
      chip.current.rotation.x = Math.sin(t * 0.6 + index) * 0.2;
      const mat = chip.current.material;
      mat.emissiveIntensity = 0.35 + boost.current * 0.8;
    }
  });

  return (
    <group ref={group} position={basePos}>
      <RoundedBox ref={chip} args={[0.62, 0.62, 0.62]} radius={0.16} smoothness={5}>
        <meshStandardMaterial
          color={CHARCOAL_LIGHT}
          emissive={ORANGE}
          emissiveIntensity={0.35}
          roughness={0.25}
          metalness={0.4}
        />
      </RoundedBox>
      <Html center distanceFactor={9} pointerEvents="none">
        <div className="flex flex-col items-center gap-1 select-none">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-lg"
            style={{
              background: "rgba(20,20,22,0.65)",
              border: "1px solid rgba(232,87,30,0.35)",
              backdropFilter: "blur(4px)",
            }}
          >
            {source.icon}
          </div>
          <span className="text-[9px] font-medium tracking-wide text-white/70">{source.label}</span>
        </div>
      </Html>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Flowing data stream (particles moving along a curve into the core)         */
/* -------------------------------------------------------------------------- */

const PARTICLES_PER_STREAM = 6;

function DataStream({ index, boost }) {
  const angle = (index / SOURCES.length) * Math.PI * 2;
  const yOffset = Math.sin(index * 1.7) * 0.7;

  const curve = useMemo(() => {
    const start = new THREE.Vector3(Math.cos(angle) * RADIUS, yOffset, Math.sin(angle) * RADIUS);
    const end = new THREE.Vector3(0, 0, 0);
    const mid = start
      .clone()
      .multiplyScalar(0.5)
      .add(new THREE.Vector3(0, 0.9 + Math.sin(index) * 0.5, 0));
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [angle, yOffset, index]);

  const points = useMemo(() => curve.getPoints(40), [curve]);
  const lineGeo = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  const particles = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speed = 0.18 + boost.current * 0.4;
    if (particles.current) {
      for (let i = 0; i < PARTICLES_PER_STREAM; i++) {
        const phase = (t * speed + i / PARTICLES_PER_STREAM + index * 0.13) % 1;
        const p = curve.getPoint(phase);
        // shrink as it approaches the core
        const scale = 0.06 + (1 - phase) * 0.05;
        dummy.position.copy(p);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        particles.current.setMatrixAt(i, dummy.matrix);
      }
      particles.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <primitive object={new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.15 }))} />
      <instancedMesh ref={particles} args={[undefined, undefined, PARTICLES_PER_STREAM]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color={ORANGE_LIGHT} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Expanding synchronization rings                                            */
/* -------------------------------------------------------------------------- */

function SyncRings() {
  const rings = useRef([]);
  const COUNT = 3;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    rings.current.forEach((ring, i) => {
      if (!ring) return;
      const phase = (t * 0.35 + i / COUNT) % 1;
      const s = 1.2 + phase * 3.4;
      ring.scale.set(s, s, s);
      const mat = ring.material;
      mat.opacity = (1 - phase) * 0.4;
    });
  });

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {Array.from({ length: COUNT }).map((_, i) => (
        <mesh key={i} ref={(el) => { if (el) rings.current[i] = el; }}>
          <torusGeometry args={[1, 0.015, 8, 80]} />
          <meshBasicMaterial color={ORANGE} transparent opacity={0.3} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Floating customer profile card                                             */
/* -------------------------------------------------------------------------- */

function ProfileCard({ boost }) {
  const ref = useRef(null);

  useFrame(() => {
    if (ref.current) {
      ref.current.style.borderColor = `rgba(232,87,30,${0.35 + boost.current * 0.5})`;
      ref.current.style.boxShadow = `0 12px 40px rgba(232,87,30,${0.12 + boost.current * 0.25})`;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.15} floatIntensity={0.5}>
      <group position={[2.4, 1.7, 1.2]}>
        <Html center distanceFactor={8} pointerEvents="none">
          <div
            ref={ref}
            className="w-[130px] rounded-2xl p-3 text-white select-none"
            style={{
              background: "rgba(16,16,16,0.72)",
              border: "1px solid rgba(232,87,30,0.35)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 12px 40px rgba(232,87,30,0.12)",
            }}
          >
            <div className="flex items-center gap-2">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-white"
                style={{ background: ORANGE }}
              >
                <User size={16} />
              </div>
              <div className="leading-tight">
                <div className="text-[11px] font-semibold">Unified Profile</div>
                <div className="text-[9px] text-white/50">Acme Corporation</div>
              </div>
            </div>
            <div className="mt-2.5 space-y-1.5">
              {[100, 72, 88].map((w, i) => (
                <div key={i} className="h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${w}%`, background: i === 0 ? ORANGE : "rgba(255,255,255,0.35)" }} />
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[8px] text-white/45">
              <span>Timeline</span>
              <span>360° View</span>
            </div>
          </div>
        </Html>
      </group>
    </Float>
  );
}

/* -------------------------------------------------------------------------- */
/*  AI insight badges that fade in and out                                     */
/* -------------------------------------------------------------------------- */

const INSIGHTS = [
  { label: "High intent lead", pos: [-2.7, 1.9, 0.6] },
  { label: "+24% engagement", pos: [-2.9, -1.4, 1.1] },
  { label: "Next best action", pos: [2.6, -1.7, 0.4] },
];

function InsightBadge({ label, pos, delay }) {
  const ref = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime + delay;
    // appear/disappear cycle
    const cycle = (t % 6) / 6;
    let o = 0;
    if (cycle < 0.1) o = cycle / 0.1;
    else if (cycle < 0.5) o = 1;
    else if (cycle < 0.6) o = 1 - (cycle - 0.5) / 0.1;
    if (ref.current) {
      ref.current.style.opacity = String(o);
      ref.current.style.transform = `translateY(${(1 - o) * 8}px)`;
    }
  });

  return (
    <group position={[pos[0], pos[1], pos[2]]}>
      <Html center distanceFactor={9} pointerEvents="none">
        <div
          ref={ref}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-medium text-white select-none"
          style={{
            background: "rgba(232,87,30,0.16)",
            border: "1px solid rgba(232,87,30,0.5)",
            backdropFilter: "blur(6px)",
            opacity: 0,
          }}
        >
          <SparklesIcon size={11} color={ORANGE_LIGHT} />
          {label}
        </div>
      </Html>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Scene: parallax tilt + hover spring                                        */
/* -------------------------------------------------------------------------- */

function Scene({ hovered, pointer }) {
  const group = useRef(null);
  const boost = useRef(0);

  const { scale } = useSpring({
    scale: hovered ? 1.05 : 1,
    config: { mass: 1, tension: 170, friction: 22 },
  });

  useFrame((_, delta) => {
    // ease the interaction boost
    const target = hovered ? 1 : 0;
    boost.current += (target - boost.current) * Math.min(1, delta * 4);

    if (group.current) {
      const targetY = pointer.current.x * 0.4;
      const targetX = -pointer.current.y * 0.3;
      group.current.rotation.y += (targetY - group.current.rotation.y) * Math.min(1, delta * 3);
      group.current.rotation.x += (targetX - group.current.rotation.x) * Math.min(1, delta * 3);
      // slow ambient rotation
      group.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 6, 5]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[-5, -2, -4]} intensity={0.5} color={ORANGE} />
      <Environment preset="city" />

      <animated.group ref={group} scale={scale} position={[-0.6, -0.15, 0]}>
        <Core boost={boost} />
        <SyncRings />
        {SOURCES.map((s, i) => (
          <DataNode key={s.id} source={s} index={i} boost={boost} />
        ))}
        {SOURCES.map((_, i) => (
          <DataStream key={i} index={i} boost={boost} />
        ))}
        <ProfileCard boost={boost} />
        {INSIGHTS.map((ins, i) => (
          <InsightBadge key={ins.label} label={ins.label} pos={ins.pos} delay={i * 2} />
        ))}
        <Sparkles count={60} scale={9} size={2} speed={0.3} color={ORANGE_LIGHT} opacity={0.5} />
      </animated.group>

      <EffectComposer>
        <Bloom intensity={0.9} luminanceThreshold={0.2} luminanceSmoothing={0.9} mipmapBlur radius={0.7} />
      </EffectComposer>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Public component                                                           */
/* -------------------------------------------------------------------------- */

export default function CrmIntegrationIcon({ className }) {
  const [hovered, setHovered] = useState(false);
  const pointer = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  const reset = () => {
    pointer.current.x = 0;
    pointer.current.y = 0;
    setHovered(false);
  };

  return (
    <div
      className={className}
      style={{ width: "100%", height: "100%", cursor: "pointer" }}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={reset}
    >
      <Canvas
        camera={{ position: [-0.4, 0, 11], fov: 50 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
        style={{ background: "transparent" }}
      >
        <Scene hovered={hovered} pointer={pointer} />
      </Canvas>
    </div>
    
  );
}