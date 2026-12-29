"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";

/* ─── Create smooth linear gradient texture for 3D logo ribbons ─── */
function createGradientTexture(stops: Array<[number, string]>, vertical = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const grad = vertical
    ? ctx.createLinearGradient(0, 0, 0, 256)
    : ctx.createLinearGradient(0, 0, 256, 256);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/* ─── Helper to build a 2D polygon shape ─── */
function polygonShape(pts: Array<[number, number]>) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => {
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  });
  s.closePath();
  return s;
}

/* ─── 3D Center NM Monogram ─── */
function CenterMonogram() {
  const ref = useRef<THREE.Group>(null);

  const { leftLeg, innerTriangle, diagBridge, rightChevron, diagTex, legTex } =
    useMemo(() => {
      // Normalized monogram coordinates centered around (0, 0)
      const leftLeg = polygonShape([
        [-1.35, -0.82],
        [-0.86, -0.82],
        [-0.36, 0.82],
        [-0.78, 0.82],
      ]);

      const innerTriangle = polygonShape([
        [-0.78, -0.82],
        [-0.14, -0.18],
        [-0.46, 0.14],
      ]);

      const diagBridge = polygonShape([
        [-0.78, 0.82],
        [-0.32, 0.82],
        [0.98, -0.82],
        [0.52, -0.82],
      ]);

      const rightChevron = polygonShape([
        [0.16, 0.18],
        [0.72, 0.82],
        [1.18, 0.82],
        [1.18, -0.82],
        [0.84, -0.82],
        [0.84, 0.36],
        [0.42, -0.08],
      ]);

      const diagTex = createGradientTexture([
        [0.0, "#0B3B2E"],
        [0.35, "#155947"],
        [0.6, "#4D4A8C"],
        [0.85, "#6D3AF5"],
        [1.0, "#8B5CF6"],
      ]);

      const legTex = createGradientTexture(
        [
          [0.0, "#0B3B2E"],
          [0.55, "#16604B"],
          [1.0, "#2E7D65"],
        ],
        true
      );

      return { leftLeg, innerTriangle, diagBridge, rightChevron, diagTex, legTex };
    }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.14;
    }
  });

  const extrudeSettings = {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
  };

  return (
    <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.18}>
      <group ref={ref} scale={0.78} position={[0, 0.05, 0.1]}>
        {/* Left slanted leg */}
        <mesh position={[0, 0, -0.08]}>
          <extrudeGeometry args={[leftLeg, extrudeSettings]} />
          <meshStandardMaterial
            map={legTex}
            color="#ffffff"
            roughness={0.32}
            metalness={0.08}
            transparent
            opacity={0.42}
          />
        </mesh>

        {/* Inner dark green shadow triangle */}
        <mesh position={[0, 0, -0.13]}>
          <extrudeGeometry args={[innerTriangle, { ...extrudeSettings, depth: 0.07 }]} />
          <meshStandardMaterial
            color="#0B3B2E"
            roughness={0.45}
            metalness={0.05}
            transparent
            opacity={0.34}
          />
        </mesh>

        {/* Right chevron + vertical stem (single clean silhouette, no overlap seam) */}
        <mesh position={[0, 0, -0.08]}>
          <extrudeGeometry args={[rightChevron, extrudeSettings]} />
          <meshStandardMaterial
            map={legTex}
            color="#ffffff"
            roughness={0.32}
            metalness={0.08}
            transparent
            opacity={0.42}
          />
        </mesh>

        {/* Main diagonal bridge fading dark green -> purple */}
        <mesh position={[0, 0, -0.03]}>
          <extrudeGeometry args={[diagBridge, extrudeSettings]} />
          <meshStandardMaterial
            map={diagTex}
            color="#ffffff"
            roughness={0.28}
            metalness={0.12}
            transparent
            opacity={0.5}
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

      {/* Center 3D NM monogram */}
      <CenterMonogram />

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
      <DataNode position={[-3.1, 1.6, -1]} color="#6D3AF5" size={0.055} />
      <DataNode position={[1.4, 2.15, -2]} color="#0B3B2E" size={0.045} />
      <DataNode position={[3.2, 0.75, -1]} color="#6D3AF5" size={0.06} />
      <DataNode position={[2.75, -1.65, -1.5]} color="#0B3B2E" size={0.045} />
      <DataNode position={[-2.95, -1.25, -1]} color="#6D3AF5" size={0.055} />
      <DataNode position={[-2.2, 0.35, -1.2]} color="#0B3B2E" size={0.04} />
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
