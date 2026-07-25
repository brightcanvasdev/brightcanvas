import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Line,
  Html,
  Points,
  PointMaterial,
  RoundedBox,
  Float,
} from "@react-three/drei";
import { useSpring, animated } from "@react-spring/three";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Palette                                                            */
/* ------------------------------------------------------------------ */
const ORANGE = "#e8571e";
const ORANGE_LIGHT = "#ff7a45";
const CHARCOAL = "#101010";
const CHARCOAL_SOFT = "#1c1c1c";

/* ------------------------------------------------------------------ */
/*  Platform node configuration                                        */
/* ------------------------------------------------------------------ */
const PLATFORMS = [
  { type: "social", label: "Social Media" },
  { type: "network", label: "Professional Network" },
  { type: "email", label: "Email" },
  { type: "crm", label: "CRM" },
  { type: "website", label: "Website" },
  { type: "forms", label: "Forms" },
  { type: "messaging", label: "Messaging" },
  { type: "database", label: "Databases" },
];

const RING_RADIUS = 3.1;

/* ------------------------------------------------------------------ */
/*  Abstract 3D icons (no recognizable brand logos)                    */
/* ------------------------------------------------------------------ */
function AbstractIcon({ type }) {
  const mat = (
    <meshStandardMaterial
      color={ORANGE_LIGHT}
      emissive={ORANGE}
      emissiveIntensity={0.9}
      metalness={0.4}
      roughness={0.25}
    />
  );

  switch (type) {
    case "social":
      return (
        <group>
          {[
            [0, 0.16, 0],
            [-0.16, -0.12, 0],
            [0.16, -0.12, 0],
          ].map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[0.07, 16, 16]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case "network":
      return (
        <group>
          {[0.14, 0, -0.14].map((y, i) => (
            <mesh key={i} position={[i % 2 === 0 ? -0.06 : 0.06, y, 0]}>
              <boxGeometry args={[0.16, 0.08, 0.08]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case "email":
      return (
        <mesh rotation={[0, 0, 0]}>
          <coneGeometry args={[0.2, 0.28, 4]} />
          {mat}
        </mesh>
      );
    case "crm":
      return (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.05, 12, 24]} />
          {mat}
        </mesh>
      );
    case "website":
      return (
        <group>
          {[
            [-0.1, 0.1],
            [0.1, 0.1],
            [-0.1, -0.1],
            [0.1, -0.1],
          ].map((p, i) => (
            <mesh key={i} position={[p[0], p[1], 0]}>
              <boxGeometry args={[0.12, 0.12, 0.06]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case "forms":
      return (
        <group>
          {[0.14, 0, -0.14].map((y, i) => (
            <mesh key={i} position={[0, y, 0]}>
              <boxGeometry args={[0.28, 0.05, 0.05]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case "messaging":
      return (
        <RoundedBox args={[0.32, 0.24, 0.08]} radius={0.06} smoothness={4}>
          {mat}
        </RoundedBox>
      );
    case "database":
      return (
        <group>
          {[0.13, 0, -0.13].map((y, i) => (
            <mesh key={i} position={[0, y, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.06, 24]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Platform node                                                      */
/* ------------------------------------------------------------------ */
function PlatformNode({ def, position }) {
  const ref = useRef(null);

  useFrame((state) => {
    if (!ref.current) return;
    // keep the node facing the camera-ish while gently spinning its accent
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime + position[0]) * 0.15;
  });

  return (
    <group position={position}>
      <group ref={ref}>
        <RoundedBox args={[0.9, 0.9, 0.9]} radius={0.18} smoothness={4}>
          <meshStandardMaterial
            color={CHARCOAL_SOFT}
            metalness={0.7}
            roughness={0.25}
            emissive={ORANGE}
            emissiveIntensity={0.06}
          />
        </RoundedBox>
        {/* accent rim */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.46]}>
          <torusGeometry args={[0.42, 0.02, 12, 40]} />
          <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={1.4} />
        </mesh>
        {/* abstract icon on the front face */}
        <group position={[0, 0, 0.5]}>
          <AbstractIcon type={def.type} />
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Central AI hub                                                     */
/* ------------------------------------------------------------------ */
function AIHub({ glow }) {
  const core = useRef(null);
  const rim = useRef(null);
  const coreMat = useRef(null);
  const glowMesh = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 1.6) * 0.04;
    if (core.current) {
      core.current.rotation.y = t * 0.35;
      core.current.rotation.x = t * 0.12;
      core.current.scale.setScalar(pulse);
    }
    if (rim.current) {
      rim.current.rotation.y = -t * 0.5;
      rim.current.rotation.z = t * 0.2;
    }
    const g = glow.current;
    if (coreMat.current) {
      coreMat.current.emissiveIntensity = 1.1 + Math.sin(t * 1.6) * 0.25 + g * 1.2;
    }
    if (glowMesh.current) {
      const gm = glowMesh.current.material;
      gm.opacity = 0.06 + Math.sin(t * 1.6) * 0.02 + g * 0.08;
      glowMesh.current.scale.setScalar(1 + g * 0.15);
    }
  });

  return (
    <group>
      {/* soft outer glow */}
      <mesh ref={glowMesh}>
        <sphereGeometry args={[1.35, 32, 32]} />
        <meshBasicMaterial color={ORANGE} transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* core */}
      <mesh ref={core}>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial
          ref={coreMat}
          color={CHARCOAL}
          emissive={ORANGE}
          emissiveIntensity={1.2}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>
      {/* wireframe rim */}
      <mesh ref={rim}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color={ORANGE_LIGHT} wireframe transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Connection lines from every platform into the hub                  */
/* ------------------------------------------------------------------ */
function ConnectionLines({ nodes }) {
  return (
    <group>
      {nodes.map((p, i) => (
        <Line
          key={i}
          points={[p, [0, 0, 0]]}
          color={ORANGE}
          lineWidth={1}
          transparent
          opacity={0.18}
        />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Streaming data particles (inbound) via InstancedMesh               */
/* ------------------------------------------------------------------ */
const PER_STREAM = 7;

function DataStreams({ nodes, glow }) {
  const mesh = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const total = nodes.length * PER_STREAM;

  const data = useMemo(() => {
    const arr = [];
    for (let n = 0; n < nodes.length; n++) {
      for (let p = 0; p < PER_STREAM; p++) {
        arr.push({
          node: n,
          offset: p / PER_STREAM + Math.random() * 0.05,
          speed: 0.22 + Math.random() * 0.1,
        });
      }
    }
    return arr;
  }, [nodes.length]);

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    const accel = 1 + glow.current * 0.6;
    for (let i = 0; i < total; i++) {
      const d = data[i];
      const start = nodes[d.node];
      let prog = (d.offset + t * d.speed * accel) % 1;
      // ease toward the hub
      const eased = prog * prog;
      const x = start[0] * (1 - eased);
      const y = start[1] * (1 - eased);
      const z = start[2] * (1 - eased);
      // slight arc lift
      const arc = Math.sin(prog * Math.PI) * 0.35;
      dummy.position.set(x, y + arc, z);
      const s = 0.05 + (1 - prog) * 0.05;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, total]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={ORANGE_LIGHT} toneMapped={false} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Outbound qualified lead cards                                      */
/* ------------------------------------------------------------------ */
const LEADS = [
  { name: "A. Rivera", company: "Northwind Labs", email: "a.rivera@nw.io", score: 96 },
  { name: "M. Chen", company: "Vertex Systems", email: "m.chen@vertex.co", score: 91 },
  { name: "S. Okafor", company: "Brightpath AI", email: "s.okafor@bp.ai", score: 88 },
];

function LeadCard({ lead, index }) {
  return (
    <Float speed={2} rotationIntensity={0.15} floatIntensity={0.4}>
      <group position={[4.1, 1.1 - index * 1.1, index * -0.15]}>
        <Html
          transform
          distanceFactor={6}
          occlude={false}
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              width: 176,
              background: "rgba(20,20,20,0.82)",
              border: "1px solid rgba(232,87,30,0.35)",
              borderRadius: 12,
              padding: 10,
              display: "flex",
              alignItems: "center",
              gap: 10,
              backdropFilter: "blur(8px)",
              boxShadow: "0 8px 30px rgba(232,87,30,0.15)",
              fontFamily: "var(--font-sans, system-ui, sans-serif)",
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: `linear-gradient(135deg, ${ORANGE}, ${ORANGE_LIGHT})`,
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  color: "#fff",
                  fontSize: 11,
                  fontWeight: 600,
                  lineHeight: 1.2,
                }}
              >
                {lead.name}
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.55)",
                  fontSize: 9,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {lead.company}
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.4)",
                  fontSize: 8,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {lead.email}
              </div>
            </div>
            <div
              style={{
                color: ORANGE_LIGHT,
                fontSize: 13,
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {lead.score}
            </div>
          </div>
        </Html>
      </group>
    </Float>
  );
}

function LeadPipeline() {
  return (
    <group>
      {/* exit stream line */}
      <Line
        points={[
          [0.9, 0, 0],
          [3.4, 0.4, 0],
        ]}
        color={ORANGE}
        lineWidth={1.5}
        transparent
        opacity={0.35}
      />
      {LEADS.map((lead, i) => (
        <LeadCard key={i} lead={lead} index={i} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Ambient floating particles                                         */
/* ------------------------------------------------------------------ */
function AmbientParticles() {
  const ref = useRef(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(220 * 3);
    for (let i = 0; i < 220; i++) {
      const r = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        transparent
        color={ORANGE_LIGHT}
        size={0.045}
        sizeAttenuation
        depthWrite={false}
        opacity={0.5}
      />
    </Points>
  );
}

/* ------------------------------------------------------------------ */
/*  Orbiting ring group + mouse parallax                               */
/* ------------------------------------------------------------------ */
function Scene({ hovered }) {
  const tiltGroup = useRef(null);
  const ringGroup = useRef(null);
  const glow = useRef(0);
  const { pointer } = useThree();

  const nodes = useMemo(
    () =>
      PLATFORMS.map((_, i) => {
        const a = (i / PLATFORMS.length) * Math.PI * 2;
        return [
          Math.cos(a) * RING_RADIUS,
          Math.sin(a) * RING_RADIUS * 0.62,
          Math.sin(a * 2) * 0.4,
        ];
      }),
    [],
  );

  useFrame((_, delta) => {
    // smooth glow toward hover target
    glow.current = THREE.MathUtils.lerp(glow.current, hovered ? 1 : 0, delta * 4);

    if (tiltGroup.current) {
      const tx = pointer.y * 0.28;
      const ty = pointer.x * 0.4;
      tiltGroup.current.rotation.x = THREE.MathUtils.lerp(tiltGroup.current.rotation.x, tx, delta * 4);
      tiltGroup.current.rotation.y = THREE.MathUtils.lerp(tiltGroup.current.rotation.y, ty, delta * 4);
    }
    if (ringGroup.current) {
      ringGroup.current.rotation.z += delta * 0.08;
    }
  });

  // hover scale spring
  const { scale } = useSpring({
    scale: hovered ? 1.05 : 1,
    config: { tension: 220, friction: 18 },
  });

  return (
    <animated.group scale={scale}>
      <group ref={tiltGroup}>
        <AmbientParticles />
        <ConnectionLines nodes={nodes} />
        <DataStreams nodes={nodes} glow={glow} />
        <AIHub glow={glow} />
        <group ref={ringGroup}>
          {PLATFORMS.map((def, i) => (
            <PlatformNode key={def.type} def={def} position={nodes[i]} />
          ))}
        </group>
        {/*<LeadPipeline />*/}
      </group>
    </animated.group>
  );
}

/* ------------------------------------------------------------------ */
/*  Lighting that reacts to the pointer                                */
/* ------------------------------------------------------------------ */
function DynamicLights() {
  const key = useRef(null);
  const { pointer } = useThree();
  useFrame((_, delta) => {
    if (key.current) {
      key.current.position.x = THREE.MathUtils.lerp(key.current.position.x, pointer.x * 5, delta * 3);
      key.current.position.y = THREE.MathUtils.lerp(key.current.position.y, pointer.y * 5, delta * 3);
    }
  });
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight ref={key} position={[4, 4, 5]} intensity={40} color={ORANGE_LIGHT} distance={20} decay={1.6} />
      <pointLight position={[-5, -3, 3]} intensity={15} color="#ffffff" distance={20} decay={1.8} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Public component                                                   */
/* ------------------------------------------------------------------ */
export function LeadGenerationIcon({ className }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={className}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={{ width: "100%", height: "100%" }}
    >
      <Canvas
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 11], fov: 42 }}
        style={{ background: "transparent" }}
      >
        <DynamicLights />
        <Environment preset="night" />
        <Scene hovered={hovered} />
      </Canvas>
    </div>
  );
}

export default LeadGenerationIcon;