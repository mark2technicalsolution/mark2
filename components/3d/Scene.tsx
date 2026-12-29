"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";

/* ─── Helper: build a sharp polygon extruded geometry with normalized bounding-box UVs ─── */
function createSharpRibbon(
  pts: Array<[number, number]>,
  depth: number,
  colorFn: (u: number, v: number) => THREE.Color
) {
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => {
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false, // Razor-sharp architectural corners
  });

  // Compute vertex colors across shape bounding box for seamless gradients
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const dx = Math.max(bb.max.x - bb.min.x, 0.0001);
  const dy = Math.max(bb.max.y - bb.min.y, 0.0001);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - bb.min.x) / dx;
    const v = (pos.getY(i) - bb.min.y) / dy;
    const c = colorFn(u, v);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

/* ─── Razor-Sharp Folded Ribbon Monogram matching Nexmool mark ─── */
function CenterSharpMonogram() {
  const ref = useRef<THREE.Group>(null);

  const { leftLeg, innerTri, diagBridge, rightMark } = useMemo(() => {
    const cDeepGreen = new THREE.Color("#0B3B2E");
    const cMidGreen = new THREE.Color("#145946");
    const cSoftGreen = new THREE.Color("#2D7A63");
    const cDarkShadow = new THREE.Color("#072920");
    const cBridgeMid = new THREE.Color("#4C4A88");
    const cPurple = new THREE.Color("#6D3AF5");
    const cLavender = new THREE.Color("#8B5CF6");
    const temp = new THREE.Color();

    // Left slanted leg: meets diagonal bridge sharply at top peak (-0.70, 0.82)
    const leftLeg = createSharpRibbon(
      [
        [-1.36, -0.82],
        [-0.86, -0.82],
        [-0.42, 0.42],
        [-0.70, 0.82],
      ],
      0.06,
      (u, v) => {
        const t = THREE.MathUtils.clamp(v * 0.85 + u * 0.15, 0, 1);
        return t < 0.55
          ? temp.copy(cSoftGreen).lerp(cMidGreen, t / 0.55).clone()
          : temp.copy(cMidGreen).lerp(cDeepGreen, (t - 0.55) / 0.45).clone();
      }
    );

    // Inner tucked dark-green triangle
    const innerTri = createSharpRibbon(
      [
        [-0.80, -0.82],
        [-0.16, -0.14],
        [-0.48, 0.24],
      ],
      0.04,
      () => cDarkShadow.clone()
    );

    // Main diagonal bridge: sharp mitered top and bottom, seamless dark-green -> purple fade
    const diagBridge = createSharpRibbon(
      [
        [-0.70, 0.82],
        [-0.22, 0.82],
        [0.96, -0.82],
        [0.48, -0.82],
      ],
      0.065,
      (u, v) => {
        const t = THREE.MathUtils.clamp(u * 0.55 + (1 - v) * 0.45, 0, 1);
        if (t < 0.35) return temp.copy(cDeepGreen).lerp(cMidGreen, t / 0.35).clone();
        if (t < 0.62) return temp.copy(cMidGreen).lerp(cBridgeMid, (t - 0.35) / 0.27).clone();
        if (t < 0.85) return temp.copy(cBridgeMid).lerp(cPurple, (t - 0.62) / 0.23).clone();
        return temp.copy(cPurple).lerp(cLavender, (t - 0.85) / 0.15).clone();
      }
    );

    // Single crisp sharp-cornered right chevron + vertical stem
    const rightMark = createSharpRibbon(
      [
        [0.14, 0.22],
        [0.74, 0.82],
        [1.24, 0.82],
        [1.24, -0.82],
        [0.86, -0.82],
        [0.86, 0.38],
        [0.40, -0.06],
      ],
      0.06,
      (_u, v) => temp.copy(cMidGreen).lerp(cDeepGreen, v).clone()
    );

    return { leftLeg, innerTri, diagBridge, rightMark };
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <Float speed={1.05} rotationIntensity={0.05} floatIntensity={0.16}>
      <group ref={ref} scale={0.82} position={[0.04, 0.04, 0.1]}>
        <mesh geometry={innerTri} position={[0, 0, -0.045]}>
          <meshStandardMaterial vertexColors roughness={0.35} metalness={0.05} transparent opacity={0.42} />
        </mesh>
        <mesh geometry={leftLeg} position={[0, 0, -0.03]}>
          <meshStandardMaterial vertexColors roughness={0.28} metalness={0.08} transparent opacity={0.48} />
        </mesh>
        <mesh geometry={rightMark} position={[0, 0, -0.03]}>
          <meshStandardMaterial vertexColors roughness={0.28} metalness={0.08} transparent opacity={0.48} />
        </mesh>
        <mesh geometry={diagBridge} position={[0, 0, -0.02]}>
          <meshStandardMaterial vertexColors roughness={0.24} metalness={0.12} transparent opacity={0.56} />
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

      {/* Razor-sharp folded ribbon monogram */}
      <CenterSharpMonogram />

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
