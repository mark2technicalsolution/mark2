"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";

/* ─── Seamless Continuous 3D Infinity-X Ribbon ─── */
function CenterInfinityLogo() {
  const ref = useRef<THREE.Group>(null);

  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const samples = 128;

    // Continuous closed figure-8 / infinity curve with a gentle 3D weave at the center crossing
    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * Math.PI * 2;
      const x = 1.48 * Math.sin(t);
      const y = 1.08 * Math.sin(t) * Math.cos(t) * 1.45;
      const z = 0.28 * Math.cos(t);
      points.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
    const tube = new THREE.TubeGeometry(curve, 180, 0.145, 24, true);

    // Smooth vertex-color gradient: dark green (left loop) <-> purple (right loop) with seamless merge
    const pos = tube.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cGreen = new THREE.Color("#0B3B2E");
    const cEmerald = new THREE.Color("#1A6B54");
    const cMid = new THREE.Color("#4B4A8A");
    const cPurple = new THREE.Color("#6D3AF5");
    const cLavender = new THREE.Color("#9B78FF");
    const temp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Map horizontal position [-1.55, 1.55] -> [0, 1]
      const u = THREE.MathUtils.clamp((x + 1.55) / 3.1, 0, 1);

      if (u < 0.28) {
        temp.copy(cGreen).lerp(cEmerald, u / 0.28);
      } else if (u < 0.5) {
        temp.copy(cEmerald).lerp(cMid, (u - 0.28) / 0.22);
      } else if (u < 0.78) {
        temp.copy(cMid).lerp(cPurple, (u - 0.5) / 0.28);
      } else {
        temp.copy(cPurple).lerp(cLavender, (u - 0.78) / 0.22);
      }

      // Slight vertical tone shift for sculptural depth
      if (y > 0.2) temp.offsetHSL(0, 0.02, 0.04);

      colors[i * 3] = temp.r;
      colors[i * 3 + 1] = temp.g;
      colors[i * 3 + 2] = temp.b;
    }

    tube.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return tube;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.14;
      ref.current.rotation.z = Math.sin(performance.now() * 0.0004) * 0.08;
    }
  });

  return (
    <Float speed={1.15} rotationIntensity={0.07} floatIntensity={0.2}>
      <group ref={ref} scale={0.78} rotation={[0.16, 0, -0.18]} position={[0, 0.04, 0.1]}>
        <mesh geometry={geometry}>
          <meshStandardMaterial
            vertexColors
            roughness={0.28}
            metalness={0.18}
            transparent
            opacity={0.46}
          />
        </mesh>
      </group>
    </Float>
  );
}

/* ─── Wireframe Code Bracket ─── */
function CodeBracket({ position, rotation, scale = 1, color = "#C9A96E" }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const points: [number, number, number][] = [
    [0.4, 0.8, 0],
    [-0.4, 0, 0],
    [0.4, -0.8, 0],
  ];

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
      <group position={position} rotation={rotation} scale={scale}>
        <Line points={points} color={color} lineWidth={1.8} transparent opacity={0.65} />
      </group>
    </Float>
  );
}

/* ─── Floating Ring / Orbit ─── */
function OrbitRing({ radius = 2, color = "#D9D9D9", speed = 0.3 }: {
  radius?: number;
  color?: string;
  speed?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.z += delta * speed;
      ref.current.rotation.x += delta * speed * 0.5;
    }
  });

  return (
    <mesh ref={ref}>
      <torusGeometry args={[radius, 0.009, 16, 100]} />
      <meshBasicMaterial color={color} transparent opacity={0.22} />
    </mesh>
  );
}

/* ─── Data Node (small floating dot) ─── */
function DataNode({ position, color = "#C9A96E", size = 0.04 }: {
  position: [number, number, number];
  color?: string;
  size?: number;
}) {
  return (
    <Float speed={2} rotationIntensity={0} floatIntensity={1.2}>
      <mesh position={position}>
        <sphereGeometry args={[size, 8, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} />
      </mesh>
    </Float>
  );
}

/* ─── Wireframe Icosahedron (tech polyhedron) ─── */
function WireIcosahedron({ position, scale = 1, color = "#111111" }: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.12;
      ref.current.rotation.x += delta * 0.06;
    }
  });

  return (
    <Float speed={0.8} rotationIntensity={0.15} floatIntensity={0.3}>
      <mesh ref={ref} position={position} scale={scale}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.12} />
      </mesh>
    </Float>
  );
}

/* ─── Network Connection Lines ─── */
function ConnectionLines() {
  const nodes: [number, number, number][] = [
    [-2, 1.5, -1],
    [0.5, 2, -2],
    [2.5, 0.5, -1],
    [1, -1.5, -1.5],
    [-1.5, -1, -1],
    [-0.5, 0.5, -0.5],
  ];

  const connections = [[0,5], [5,1], [1,2], [2,3], [3,4], [4,5], [5,2]];

  return (
    <group>
      {connections.map(([a, b], i) => (
        <Line key={i} points={[nodes[a], nodes[b]]} color="#0B3B2E" lineWidth={0.6} transparent opacity={0.12} />
      ))}
    </group>
  );
}

/* ─── Main Tech Scene ─── */
function TechScene() {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.025;
    }
  });

  return (
    <group ref={group}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 5, 6]} intensity={1.2} />
      <directionalLight position={[-4, -3, 4]} intensity={0.45} color="#C4B5FD" />

      {/* Seamless continuous 3D infinity-X ribbon */}
      <CenterInfinityLogo />

      {/* Central wireframe polyhedron */}
      <WireIcosahedron position={[0, 0, 0]} scale={1.85} color="#0B3B2E" />
      
      {/* Orbit rings */}
      <OrbitRing radius={2.8} color="#6D3AF5" speed={0.12} />
      <OrbitRing radius={2} color="#0B3B2E" speed={-0.08} />
      
      {/* Code brackets positioned outside text core */}
      <CodeBracket position={[-3.3, 1.35, -0.5]} rotation={[0, 0, 0.2]} scale={0.7} color="#0B3B2E" />
      <CodeBracket position={[3.35, -1.05, -0.5]} rotation={[0, Math.PI, -0.3]} scale={0.65} color="#6D3AF5" />
      <CodeBracket position={[2.6, 1.85, -1]} rotation={[0.3, 0.5, 0]} scale={0.45} color="#0B3B2E" />
      
      {/* Network graph */}
      <ConnectionLines />
      
      {/* Floating data nodes pushed to perimeter so they never cover buttons/text */}
      <DataNode position={[-3.25, 1.65, -1]} color="#6D3AF5" size={0.055} />
      <DataNode position={[1.7, 2.2, -2]} color="#0B3B2E" size={0.045} />
      <DataNode position={[3.35, 0.85, -1]} color="#6D3AF5" size={0.06} />
      <DataNode position={[2.95, -1.7, -1.5]} color="#0B3B2E" size={0.045} />
      <DataNode position={[-3.15, -1.35, -1]} color="#6D3AF5" size={0.055} />
    </group>
  );
}

/* ─── Exported Canvas ─── */
export function Scene() {
  return (
    <div className="absolute inset-0 w-full h-full z-0 pointer-events-none" aria-hidden="true">
      <Canvas
        style={{ width: "100%", height: "100%" }}
        camera={{ position: [0, 0, 7], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
      >
        <TechScene />
      </Canvas>
    </div>
  );
}
