import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, RoundedBox, Html, Line } from "@react-three/drei";
import { useSpring, animated } from "@react-spring/three";
import * as THREE from "three";

/* -------------------------------------------------------------------------- */
/*  Palette                                                                    */
/* -------------------------------------------------------------------------- */
const ORANGE = "#e8571e";
const ORANGE_LIGHT = "#ff7a45";
const CHARCOAL = "#101010";
const GRAY = "#9a9a9a";
const WHITE = "#f5f5f4";

/* -------------------------------------------------------------------------- */
/*  Central AI Engine — glowing icosahedron core inside a hex cage             */
/* -------------------------------------------------------------------------- */
function AIEngine({ pointer }) {
  const coreRef = useRef(null);
  const glowRef = useRef(null);
  const cageRef = useRef(null);
  const matRef = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const hover = pointer.current.hover;
    // rhythmic pulse
    const pulse = 1 + Math.sin(t * 2.2) * 0.05;
    const intensity = 1.4 + Math.sin(t * 2.2) * 0.5 + hover * 1.6;
    if (coreRef.current) coreRef.current.scale.setScalar(pulse);
    if (matRef.current) matRef.current.emissiveIntensity = intensity;
    if (glowRef.current) {
      const g = (1.35 + Math.sin(t * 2.2) * 0.06) * (1 + hover * 0.12);
      glowRef.current.scale.setScalar(g);
      glowRef.current.material.opacity = 0.12 + hover * 0.1;
    }
    if (cageRef.current) {
      cageRef.current.rotation.y = t * 0.35;
      cageRef.current.rotation.x = Math.sin(t * 0.4) * 0.2;
    }
  });

  return (
    <group>
      {/* soft glow shell */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.62, 32, 32]} />
        <meshBasicMaterial color={ORANGE} transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* emissive core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial
          ref={matRef}
          color={ORANGE}
          emissive={ORANGE}
          emissiveIntensity={1.6}
          roughness={0.25}
          metalness={0.3}
        />
      </mesh>

      {/* hex cage / wireframe authority ring */}
      <group ref={cageRef}>
        <mesh>
          <icosahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial
            color={WHITE}
            wireframe
            transparent
            opacity={0.35}
            emissive={ORANGE}
            emissiveIntensity={0.15}
          />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Orbiting keyword chips                                                      */
/* -------------------------------------------------------------------------- */
function KeywordChips({ pointer }) {
  const groupRef = useRef(null);
  const keywords = useMemo(
    () => ["rank", "keywords", "traffic", "authority", "content", "schema"],
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speed = 0.4 + pointer.current.hover * 0.5;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * speed;
      groupRef.current.rotation.x = 0.35;
      groupRef.current.children.forEach((child, i) => {
        // counter-rotate each chip so text faces out and floats
        child.rotation.y = -t * speed;
        child.position.y = Math.sin(t * 1.5 + i) * 0.05;
      });
    }
  });

  const radius = 1.15;
  return (
    <group ref={groupRef}>
      {keywords.map((kw, i) => {
        const angle = (i / keywords.length) * Math.PI * 2;
        return (
          <group key={kw} position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}>
            <Html center distanceFactor={6} zIndexRange={[10, 0]}>
              <div
                style={{
                  padding: "3px 10px",
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.02em",
                  whiteSpace: "nowrap",
                  color: WHITE,
                  background: "rgba(16,16,16,0.85)",
                  border: `1px solid ${ORANGE}`,
                  boxShadow: `0 0 12px rgba(232,87,30,0.5)`,
                  fontFamily: "var(--font-sans, system-ui)",
                  userSelect: "none",
                }}
              >
                {kw}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Website panel floating beneath the engine                                   */
/* -------------------------------------------------------------------------- */
function WebsitePanel() {
  const ref = useRef(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.z = Math.sin(t * 0.5) * 0.04;
      ref.current.rotation.x = -0.35 + Math.sin(t * 0.4) * 0.03;
    }
  });
  return (
    <group ref={ref} position={[0, -1.35, 0]} rotation={[-0.35, 0, 0]}>
      <RoundedBox args={[1.5, 1.05, 0.08]} radius={0.06} smoothness={4}>
        <meshStandardMaterial color={CHARCOAL} roughness={0.4} metalness={0.35} />
      </RoundedBox>
      {/* header bar */}
      <mesh position={[0, 0.38, 0.05]}>
        <planeGeometry args={[1.3, 0.14]} />
        <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={0.5} />
      </mesh>
      {/* content lines */}
      {[0.12, -0.05, -0.22].map((y, i) => (
        <mesh key={i} position={[-0.15, y, 0.05]}>
          <planeGeometry args={[0.9 - i * 0.12, 0.06]} />
          <meshStandardMaterial color={GRAY} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Ascending ranking bars                                                      */
/* -------------------------------------------------------------------------- */
function RankingBars() {
  const heights = [0.4, 0.65, 0.95, 1.3];
  const refs = useRef([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const target = heights[i];
      const grow = (Math.sin(t * 0.8 - i * 0.5) * 0.5 + 0.5) * 0.3 + 0.7;
      const h = target * grow;
      m.scale.y = h;
      m.position.y = -1.0 + h / 2;
    });
  });
  return (
    <group position={[1.45, 0, 0]}>
      {heights.map((h, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[i * 0.26, -1 + h / 2, 0]}
        >
          <boxGeometry args={[0.18, 1, 0.18]} />
          <meshStandardMaterial
            color={i === heights.length - 1 ? ORANGE : WHITE}
            emissive={i === heights.length - 1 ? ORANGE : "#000000"}
            emissiveIntensity={i === heights.length - 1 ? 0.6 : 0}
            roughness={0.35}
            metalness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Authority / backlink nodes forming a network                                */
/* -------------------------------------------------------------------------- */
function AuthorityNetwork({ pointer }) {
  const nodes = useMemo(() => {
    const arr = [];
    const count = 6;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      arr.push(new THREE.Vector3(Math.cos(a) * 1.7, Math.sin(a * 1.3) * 0.9 - 0.2, Math.sin(a) * 1.7));
    }
    return arr;
  }, []);
  const refs = useRef([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const boost = pointer.current.hover;
    refs.current.forEach((m, i) => {
      if (!m) return;
      // illuminate one after another
      const lit = (Math.sin(t * 1.2 - i * 0.9) * 0.5 + 0.5);
      const mat = m.material;
      mat.emissiveIntensity = 0.2 + lit * (1.2 + boost);
      m.scale.setScalar(0.7 + lit * 0.4);
    });
  });

  return (
    <group>
      {nodes.map((p, i) => (
        <group key={i}>
          <mesh
            ref={(el) => {
              refs.current[i] = el;
            }}
            position={p}
          >
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial color={ORANGE_LIGHT} emissive={ORANGE} emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
          <Line points={[[0, 0, 0], [p.x, p.y, p.z]]} color={ORANGE} lineWidth={1} transparent opacity={0.25} />
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Search result card at the top (the goal)                                    */
/* -------------------------------------------------------------------------- */
function SearchResultCard() {
  return (
    <Float speed={2} rotationIntensity={0.15} floatIntensity={0.4}>
      <group position={[0, 2.1, 0]}>
        <Html center distanceFactor={5} zIndexRange={[20, 0]}>
          <div
            style={{
              width: 210,
              padding: "10px 12px",
              borderRadius: 12,
              background: "rgba(245,245,244,0.97)",
              border: `1px solid rgba(232,87,30,0.4)`,
              boxShadow: "0 8px 30px rgba(232,87,30,0.35)",
              fontFamily: "var(--font-sans, system-ui)",
              userSelect: "none",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  background: ORANGE,
                  boxShadow: `0 0 8px ${ORANGE}`,
                }}
              />
              <div style={{ fontSize: 9, color: "#666", fontWeight: 600 }}>#1 · yoursite.com</div>
              <div
                style={{
                  marginLeft: "auto",
                  fontSize: 9,
                  fontWeight: 700,
                  color: ORANGE,
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                ▲ 98
              </div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#101010", lineHeight: 1.3 }}>
              Organic Authority Engine
            </div>
            <div style={{ fontSize: 9.5, color: "#5a5a5a", marginTop: 3, lineHeight: 1.4 }}>
              AI-optimized content ranking at the top of search results.
            </div>
          </div>
        </Html>
      </group>
    </Float>
  );
}

/* -------------------------------------------------------------------------- */
/*  Flowing particles along the upward growth path                              */
/* -------------------------------------------------------------------------- */
function GrowthParticles({ pointer }) {
  const count = 40;
  const ref = useRef(null);
  const seeds = useMemo(() => {
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) s[i] = Math.random();
    return s;
  }, []);
  const positions = useMemo(() => new Float32Array(count * 3), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speed = 0.25 + pointer.current.hover * 0.35;
    if (!ref.current) return;
    const arr = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const prog = (seeds[i] + t * speed) % 1;
      const y = -1.35 + prog * 3.6;
      const wobble = Math.sin(prog * Math.PI * 4 + i) * 0.25 * (1 - prog * 0.5);
      arr[i * 3] = wobble;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.cos(prog * Math.PI * 3 + i) * 0.2 * (1 - prog * 0.5);
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color={ORANGE_LIGHT} size={0.06} transparent opacity={0.9} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* -------------------------------------------------------------------------- */
/*  The full scene, with parallax tilt + hover spring                           */
/* -------------------------------------------------------------------------- */
function Scene({ pointer }) {
  const groupRef = useRef(null);
  const keyLight = useRef(null);

  const [{ scale }] = useSpring(() => ({
    scale: 1,
    config: { mass: 1, tension: 220, friction: 18 },
  }));

  useFrame((state, delta) => {
    const target = pointer.current.hover > 0.5 ? 1.05 : 1;
    scale.start(target);
    if (groupRef.current) {
      // parallax tilt toward mouse
      const tx = pointer.current.y * 0.35;
      const ty = pointer.current.x * 0.5;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, tx, delta * 4);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, ty, delta * 4);
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.06;
    }
    // dynamic light shift
    if (keyLight.current) {
      keyLight.current.position.x = 3 + pointer.current.x * 3;
      keyLight.current.position.y = 3 + pointer.current.y * 2;
      keyLight.current.intensity = 2.2 + pointer.current.hover * 1.5;
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight ref={keyLight} position={[3, 3, 4]} intensity={2.2} color={ORANGE_LIGHT} />
      <pointLight position={[-4, -2, -3]} intensity={0.8} color="#4a6cff" />
      <directionalLight position={[0, 5, 2]} intensity={0.6} color={WHITE} />

      {/*<animated.group ref={groupRef} scale={scale}>
        <group position={[0, -0.35, 0]}>
        <AIEngine pointer={pointer} />
        <KeywordChips pointer={pointer} />
        <WebsitePanel />
        <RankingBars />
        <AuthorityNetwork pointer={pointer} />
        <SearchResultCard />
        <GrowthParticles pointer={pointer} />
      </animated.group>*/}
      <animated.group ref={groupRef} scale={scale}>
  <group position={[-0.3, -0.5, 0]}>
    <AIEngine pointer={pointer} />
    <KeywordChips pointer={pointer} />
    <WebsitePanel />
    <RankingBars />
    <AuthorityNetwork pointer={pointer} />
    <GrowthParticles pointer={pointer} />
  </group>

  {/*<SearchResultCard />*/}
</animated.group>

      <Environment preset="city" environmentIntensity={0.5} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Public component                                                            */
/* -------------------------------------------------------------------------- */
export function SeoAuthorityIcon({ className }) {
  const pointer = useRef({ x: 0, y: 0, hover: 0 });
  const [hovered, setHovered] = useState(false);

  function handlePointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  }

  return (
    <div
      className={className}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        setHovered(true);
        pointer.current.hover = 1;
      }}
      onPointerLeave={() => {
        setHovered(false);
        pointer.current.hover = 0;
        pointer.current.x = 0;
        pointer.current.y = 0;
      }}
      style={{ width: "100%", height: "100%", cursor: hovered ? "pointer" : "default" }}
    >
      <Canvas
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 6], fov: 42 }}
        dpr={[1, 2]}
        style={{ background: "transparent" }}
      >
        <Scene pointer={pointer} />
      </Canvas>
    </div>
  );
}

export default SeoAuthorityIcon;