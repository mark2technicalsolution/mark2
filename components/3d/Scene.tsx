"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line } from "@react-three/drei";
import * as THREE from "three";

/* ─── Single Continuous Closed 4-Corner Infinity-X Ribbon (left slanted, right vertical) ─── */
function buildAngularInfinityRibbon(ribbonWidth = 0.42, thickness = 0.095) {
  // Exact 4 outer corners: left edge slanted like the logo, right edge straight vertical
  const spine: Array<[number, number, number]> = [
    [-0.92, 0.80, 0.0],    // 1. Top-left (slanted inward)
    [0.08, 0.0, 0.09],     // Center crossing (front pass \)
    [1.32, -0.80, 0.0],    // 2. Bottom-right (straight vertical edge)
    [1.32, 0.80, 0.0],     // 3. Top-right (straight vertical edge)
    [0.08, 0.0, -0.09],    // Center crossing (back pass /)
    [-1.52, -0.80, 0.0],   // 4. Bottom-left (slanted outward)
  ];

  const n = spine.length;
  const halfW = ribbonWidth / 2;
  const halfT = thickness / 2;

  // Compute sharp mitered 2D perpendicular offset for each vertex in the closed loop
  const innerXY: Array<[number, number]> = [];
  const outerXY: Array<[number, number]> = [];

  for (let i = 0; i < n; i++) {
    const prev = spine[(i - 1 + n) % n];
    const curr = spine[i];
    const next = spine[(i + 1) % n];

    const d1x = curr[0] - prev[0];
    const d1y = curr[1] - prev[1];
    const l1 = Math.hypot(d1x, d1y);
    const t1x = d1x / l1;
    const t1y = d1y / l1;

    const d2x = next[0] - curr[0];
    const d2y = next[1] - curr[1];
    const l2 = Math.hypot(d2x, d2y);
    const t2x = d2x / l2;
    const t2y = d2y / l2;

    // Left normals of incoming and outgoing segments
    const n1x = -t1y;
    const n1y = t1x;
    const n2x = -t2y;
    const n2y = t2x;

    // Miter direction
    let mx = n1x + n2x;
    let my = n1y + n2y;
    const ml = Math.hypot(mx, my);
    if (ml < 0.0001) {
      mx = n1x;
      my = n1y;
    } else {
      mx /= ml;
      my /= ml;
    }

    const denom = Math.max(mx * n1x + my * n1y, 0.35);
    const scale = Math.min(halfW / denom, halfW * 2.2);

    outerXY.push([curr[0] + mx * scale, curr[1] + my * scale]);
    innerXY.push([curr[0] - mx * scale, curr[1] - my * scale]);
  }

  // Build crisp flat-shaded quad strip (front, back, outer edge, inner edge)
  const positions: number[] = [];
  const colors: number[] = [];

  const cGreen = new THREE.Color("#0B3B2E");
  const cMidGreen = new THREE.Color("#2D6B58");
  const cCream = new THREE.Color("#EFE3CB");
  const cSoftPurple = new THREE.Color("#B799F7");
  const cPurple = new THREE.Color("#6D3AF5");
  const temp = new THREE.Color();

  function pushVertex(x: number, y: number, z: number) {
    positions.push(x, y, z);
    // Reference palette: deep green top-left fold -> warm cream center/right -> purple bottom-right
    const u = THREE.MathUtils.clamp((x + 1.65) / 3.2, 0, 1);
    const v = THREE.MathUtils.clamp((y + 0.9) / 1.8, 0, 1);

    if (u < 0.28 && v > 0.35) {
      temp.copy(cGreen).lerp(cMidGreen, u / 0.28).lerp(cCream, (1 - v) * 0.75);
    } else if (u < 0.52) {
      temp.copy(cMidGreen).lerp(cCream, Math.min((u - 0.12) / 0.35, 1));
    } else if (v < 0.48 && u > 0.5) {
      const p = THREE.MathUtils.clamp((0.5 - v) * 1.6 + (u - 0.5) * 0.9, 0, 1);
      temp.copy(cCream).lerp(cSoftPurple, Math.min(p * 1.2, 1)).lerp(cPurple, p * p);
    } else {
      temp.copy(cCream);
    }
    colors.push(temp.r, temp.g, temp.b);
  }

  function pushQuad(
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number]
  ) {
    pushVertex(a[0], a[1], a[2]);
    pushVertex(b[0], b[1], b[2]);
    pushVertex(c[0], c[1], c[2]);
    pushVertex(a[0], a[1], a[2]);
    pushVertex(c[0], c[1], c[2]);
    pushVertex(d[0], d[1], d[2]);
  }

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const z1 = spine[i][2];
    const z2 = spine[j][2];

    const o1f: [number, number, number] = [outerXY[i][0], outerXY[i][1], z1 + halfT];
    const i1f: [number, number, number] = [innerXY[i][0], innerXY[i][1], z1 + halfT];
    const o2f: [number, number, number] = [outerXY[j][0], outerXY[j][1], z2 + halfT];
    const i2f: [number, number, number] = [innerXY[j][0], innerXY[j][1], z2 + halfT];

    const o1b: [number, number, number] = [outerXY[i][0], outerXY[i][1], z1 - halfT];
    const i1b: [number, number, number] = [innerXY[i][0], innerXY[i][1], z1 - halfT];
    const o2b: [number, number, number] = [outerXY[j][0], outerXY[j][1], z2 - halfT];
    const i2b: [number, number, number] = [innerXY[j][0], innerXY[j][1], z2 - halfT];

    pushQuad(i1f, o1f, o2f, i2f); // Front face
    pushQuad(o1b, i1b, i2b, o2b); // Back face
    pushQuad(o1f, o1b, o2b, o2f); // Outer rim
    pushQuad(i1b, i1f, i2f, i2b); // Inner rim
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/* ─── Razor-Sharp Continuous Angular Infinity-X Monogram ─── */
function CenterSharpMonogram() {
  const ref = useRef<THREE.Group>(null);
  const geometry = useMemo(() => buildAngularInfinityRibbon(0.42, 0.095), []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <Float speed={1.05} rotationIntensity={0.05} floatIntensity={0.16}>
      <group ref={ref} scale={0.86} position={[0, 0.04, 0.08]}>
        <mesh geometry={geometry}>
          <meshStandardMaterial
            vertexColors
            roughness={0.28}
            metalness={0.14}
            side={THREE.DoubleSide}
            transparent
            opacity={0.72}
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

  const connections = [[0, 5], [5, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]];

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
