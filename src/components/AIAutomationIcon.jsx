import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Line, RoundedBox } from '@react-three/drei';
import { useSpring, animated } from '@react-spring/three';
import * as THREE from 'three';

const ORANGE = '#e8571e';
const CHARCOAL = '#101010';
const SOFT_GRAY = '#c7c7c7';

const PIPE_START = -2.5;
const PIPE_END = 2.5;
const PIPE_LEN = PIPE_END - PIPE_START;

/* ---------------------------------- Cards --------------------------------- */

function TaskCard({ offset, lane }) {
  const group = useRef(null);
  const mat = useRef(null);
  const ghost = useRef(null);

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const t = ((clock.elapsedTime * 0.16 + offset) % 1 + 1) % 1;
    const x = PIPE_START + t * PIPE_LEN;
    // progress through the AI core (x=0): 0 = manual, 1 = automated
    const k = THREE.MathUtils.smoothstep(x, -0.5, 0.5);

    // manual side: slow wobble, lane scatter — automated side: clean single lane
    const scatterY = Math.sin(offset * 40 + clock.elapsedTime * 1.4) * 0.16 + lane * 0.28;
    g.position.set(x, THREE.MathUtils.lerp(scatterY, 0, k) + 0.42, 0);
    g.rotation.z = THREE.MathUtils.lerp(Math.sin(offset * 30 + clock.elapsedTime) * 0.18, 0, k);
    g.rotation.y = THREE.MathUtils.lerp(Math.sin(offset * 20) * 0.35, 0, k);

    // fade near the ends of the pipeline
    const edgeFade = Math.min(1, (t * PIPE_LEN) / 0.6, ((1 - t) * PIPE_LEN) / 0.6);
    const scale = 0.9 * edgeFade + 0.1;
    g.scale.setScalar(scale * (x > 0 ? 1 : 0.92));

    if (mat.current) {
      mat.current.color.lerpColors(new THREE.Color(SOFT_GRAY), new THREE.Color('#ffffff'), k);
      mat.current.emissive.set(ORANGE);
      mat.current.emissiveIntensity = k * 0.35;
      mat.current.opacity = edgeFade;
    }
    // duplicate "manual" ghost card merges into the main card as it approaches the core
    if (ghost.current) {
      ghost.current.position.set(0, (1 - k) * 0.3, (1 - k) * 0.22);
      ghost.current.scale.setScalar(Math.max(0.001, (1 - k) * 0.85));
      ghost.current.visible = k < 0.95;
    }
  });

  return (
    <group ref={group}>
      <RoundedBox args={[0.5, 0.34, 0.04]} radius={0.05} smoothness={4}>
        <meshStandardMaterial ref={mat} color={SOFT_GRAY} roughness={0.25} metalness={0.1} transparent />
      </RoundedBox>
      {/* document lines */}
      <mesh position={[0, 0.06, 0.025]}>
        <boxGeometry args={[0.32, 0.028, 0.005]} />
        <meshBasicMaterial color={CHARCOAL} />
      </mesh>
      <mesh position={[-0.05, -0.02, 0.025]}>
        <boxGeometry args={[0.22, 0.028, 0.005]} />
        <meshBasicMaterial color={CHARCOAL} />
      </mesh>
      <group ref={ghost}>
        <RoundedBox args={[0.5, 0.34, 0.04]} radius={0.05} smoothness={4}>
          <meshStandardMaterial color={SOFT_GRAY} roughness={0.4} transparent opacity={0.45} />
        </RoundedBox>
      </group>
    </group>
  );
}

/* --------------------------------- AI core -------------------------------- */

function AICore({ hovered }) {
  const core = useRef(null);
  const halo = useRef(null);
  const ring = useRef(null);
  const light = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 2.2) * 0.05;
    core.current?.scale.setScalar(pulse);
    if (core.current) {
      core.current.rotation.y = t * 0.4;
      core.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    }
    if (ring.current) {
      ring.current.rotation.z = t * 0.6;
      ring.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.5) * 0.1;
    }
    if (halo.current) {
      const m = halo.current.material;
      m.opacity = THREE.MathUtils.lerp(m.opacity, (hovered ? 0.35 : 0.18) + Math.sin(t * 2.2) * 0.04, 0.1);
      halo.current.scale.setScalar(pulse * (hovered ? 1.25 : 1.1));
    }
    if (light.current) {
      light.current.intensity = THREE.MathUtils.lerp(
        light.current.intensity,
        (hovered ? 14 : 8) + Math.sin(t * 2.2) * 1.5,
        0.1
      );
    }
  });

  return (
    <group position={[0, 0.42, 0]}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.42, 2]} />
        <meshStandardMaterial
          color={ORANGE}
          emissive={ORANGE}
          emissiveIntensity={1.4}
          roughness={0.15}
          metalness={0.4}
          flatShading
        />
      </mesh>
      <mesh ref={halo}>
        <sphereGeometry args={[0.58, 32, 32]} />
        <meshBasicMaterial color={ORANGE} transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <mesh ref={ring}>
        <torusGeometry args={[0.68, 0.012, 12, 64]} />
        <meshStandardMaterial color="#ffffff" emissive={ORANGE} emissiveIntensity={0.6} roughness={0.2} />
      </mesh>
      <pointLight ref={light} color={ORANGE} intensity={8} distance={6} decay={2} />
    </group>
  );
}

/* ------------------------- Nodes + energy trails -------------------------- */

function AutomationNode({ position, delay }) {
  const pulse = useRef(null);
  const nodeMat = useRef(null);
  const corePos = useMemo(() => new THREE.Vector3(0, 0.42, 0), []);
  const nodePos = useMemo(() => new THREE.Vector3(...position), [position]);
  const mid = useMemo(
    () => nodePos.clone().lerp(corePos, 0.5).add(new THREE.Vector3(0, 0.25, 0.15)),
    [nodePos, corePos]
  );
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(nodePos, mid, corePos), [nodePos, mid, corePos]);
  const points = useMemo(() => curve.getPoints(24), [curve]);

  useFrame(({ clock }) => {
    const t = ((clock.elapsedTime * 0.45 + delay) % 1 + 1) % 1;
    if (pulse.current) {
      pulse.current.position.copy(curve.getPoint(t));
      const s = Math.sin(t * Math.PI);
      pulse.current.scale.setScalar(0.5 + s * 0.6);
    }
    if (nodeMat.current) {
      nodeMat.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 2 + delay * 10) * 0.3;
    }
  });

  return (
    <group>
      <Float speed={2} rotationIntensity={0} floatIntensity={0.4}>
        <mesh position={position}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial ref={nodeMat} color="#ffffff" emissive={ORANGE} emissiveIntensity={0.6} roughness={0.2} />
        </mesh>
      </Float>
      <Line points={points} color={ORANGE} transparent opacity={0.28} lineWidth={1} />
      <mesh ref={pulse}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color="#ffb188" transparent opacity={0.95} />
      </mesh>
    </group>
  );
}

/* ----------------------------------- Gear --------------------------------- */

function Gear({ position, scale = 1, speed }) {
  const group = useRef(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    // gears spin, then wind down and stop as automation "activates", looping every 8s
    const cycle = (clock.elapsedTime % 8) / 8;
    const spin = cycle < 0.5 ? 1 : Math.max(0, 1 - (cycle - 0.5) * 4);
    group.current.rotation.z += 0.02 * speed * spin;
  });
  const teeth = useMemo(() => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2), []);
  return (
    <Float speed={1.6} rotationIntensity={0.1} floatIntensity={0.5}>
      <group ref={group} position={position} scale={scale}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.16, 0.05, 24]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.35} metalness={0.7} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.055, 0.055, 0.06, 16]} />
          <meshStandardMaterial color={SOFT_GRAY} roughness={0.3} metalness={0.6} />
        </mesh>
        {teeth.map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.06, 0.05, 0.06]} />
            <meshStandardMaterial color="#3a3a3a" roughness={0.35} metalness={0.7} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

/* -------------------------------- Particles ------------------------------- */

function Particles({ hovered }) {
  const points = useRef(null);
  const count = 90;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 6;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 3.4 + 0.4;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
    }
    return arr;
  }, []);
  const speeds = useMemo(() => Array.from({ length: count }, () => 0.2 + Math.random() * 0.6), []);

  useFrame(({ clock }, delta) => {
    const p = points.current;
    if (!p) return;
    const pos = p.geometry.attributes.position;
    const mult = hovered ? 2.2 : 1;
    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) + speeds[i] * delta * 0.3 * mult;
      if (y > 2.2) y = -1.4;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(clock.elapsedTime * speeds[i] + i) * delta * 0.05 * mult);
    }
    pos.needsUpdate = true;
    const m = p.material;
    m.opacity = THREE.MathUtils.lerp(m.opacity, hovered ? 0.85 : 0.5, 0.08);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color={ORANGE} transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* -------------------------------- Pipeline -------------------------------- */

function Pipeline() {
  return (
    <group>
      <RoundedBox args={[PIPE_LEN, 0.1, 0.7]} radius={0.05} smoothness={4} position={[0, 0, 0]}>
        <meshStandardMaterial color={CHARCOAL} roughness={0.3} metalness={0.6} />
      </RoundedBox>
      {/* glowing center line */}
      <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PIPE_LEN - 0.3, 0.05]} />
        <meshBasicMaterial color={ORANGE} transparent opacity={0.6} />
      </mesh>
      {/* input / output ports */}
      {[PIPE_START + 0.15, PIPE_END - 0.15].map((x, i) => (
        <mesh key={i} position={[x, 0.06, 0]}>
          <boxGeometry args={[0.08, 0.04, 0.5]} />
          <meshStandardMaterial color={SOFT_GRAY} emissive={ORANGE} emissiveIntensity={0.3} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/* --------------------------------- Scene ---------------------------------- */

function Scene({ hovered }) {
  const rig = useRef(null);

  const { scale } = useSpring({
    scale: hovered ? 1.05 : 1,
    config: { mass: 1, tension: 170, friction: 18 },
  });

  useFrame(({ pointer }) => {
    const g = rig.current;
    if (!g) return;
    // parallax tilt + hover micro-rotation (2–5°)
    const targetY = pointer.x * 0.28 + (hovered ? 0.05 : 0);
    const targetX = -pointer.y * 0.18 + 0.12;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetY, 0.06);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetX, 0.06);
  });

  const cards = useMemo(
    () => Array.from({ length: 7 }, (_, i) => ({ offset: i / 7, lane: (i % 3) - 1 })),
    []
  );

  return (
    <animated.group scale={scale.to((s) => s * 0.68)}>
      <group ref={rig} position={[0, -0.1, 0]}>
        <Pipeline />
        {cards.map((c, i) => (
          <TaskCard key={i} offset={c.offset} lane={c.lane} />
        ))}
        <AICore hovered={hovered} />
        <AutomationNode position={[-1.6, 1.5, -0.4]} delay={0} />
        <AutomationNode position={[1.7, 1.3, -0.5]} delay={0.33} />
        <AutomationNode position={[0.2, 1.9, -0.7]} delay={0.66} />
        <Gear position={[-2.4, 1.2, -0.3]} scale={0.9} speed={1} />
        <Gear position={[-1.9, 0.75, -0.5]} scale={0.6} speed={-1.4} />
        <Particles hovered={hovered} />
      </group>
    </animated.group>
  );
}

/* ------------------------------- Component -------------------------------- */

export function AIAutomationIcon({ className }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className={className ?? 'h-full w-full'}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      role="img"
      aria-label="Animated 3D icon showing AI automation streamlining a manual workflow"
    >
      <Canvas
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 2]}
        camera={{ position: [0, 1.1, 7.2], fov: 48 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 4]} intensity={1.2} color="#ffffff" />
        <directionalLight position={[-5, 3, -2]} intensity={0.4} color="#ffd9c4" />
        <Environment preset="studio" environmentIntensity={0.35} />
        <Scene hovered={hovered} />
      </Canvas>
    </div>
  );
}

export default AIAutomationIcon;