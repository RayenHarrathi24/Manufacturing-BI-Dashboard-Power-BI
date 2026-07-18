import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid, Float } from '@react-three/drei';
import * as THREE from 'three';

/** A single toothed gear built from a torus rim + radial teeth blocks. */
function Gear({
  radius,
  teeth,
  thickness,
  color,
  emissiveIntensity = 1,
}: {
  radius: number;
  teeth: number;
  thickness: number;
  color: string;
  emissiveIntensity?: number;
}) {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, thickness, 12, 48]} />
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.25}
          emissive={color}
          emissiveIntensity={emissiveIntensity * 0.4}
        />
      </mesh>
      {[...Array(teeth)].map((_, i) => {
        const angle = (i / teeth) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[thickness * 2.2, thickness * 2.2, thickness * 1.4]} />
            <meshStandardMaterial
              color={color}
              metalness={0.9}
              roughness={0.25}
              emissive={color}
              emissiveIntensity={emissiveIntensity}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function GearWorks() {
  const bigGear = useRef<THREE.Group>(null);
  const smallGearA = useRef<THREE.Group>(null);
  const smallGearB = useRef<THREE.Group>(null);
  const rig = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    target.current.x = state.pointer.x * 0.4;
    target.current.y = state.pointer.y * 0.25;

    if (bigGear.current) bigGear.current.rotation.y += delta * 0.35;
    if (smallGearA.current) smallGearA.current.rotation.y -= delta * 0.35 * (14 / 9);
    if (smallGearB.current) smallGearB.current.rotation.y -= delta * 0.35 * (14 / 7);

    if (rig.current) {
      rig.current.rotation.x = THREE.MathUtils.lerp(rig.current.rotation.x, target.current.y * 0.4, 0.05);
      rig.current.rotation.y = THREE.MathUtils.lerp(rig.current.rotation.y, target.current.x * 0.4, 0.05);
    }
  });

  return (
    <group ref={rig}>
      {/* Large central gear */}
      <group ref={bigGear}>
        <Gear radius={1.5} teeth={14} thickness={0.11} color="#10b981" emissiveIntensity={0.9} />
      </group>

      {/* Meshing smaller gear, upper right */}
      <group ref={smallGearA} position={[2.55, 0.85, 0]}>
        <Gear radius={0.95} teeth={9} thickness={0.09} color="#94a3b8" emissiveIntensity={0.7} />
      </group>

      {/* Meshing smaller gear, lower left */}
      <group ref={smallGearB} position={[-2.15, -1.05, 0.4]}>
        <Gear radius={0.75} teeth={7} thickness={0.08} color="#34d399" emissiveIntensity={0.8} />
      </group>

      {/* Drifting rivets/bolts */}
      {[...Array(7)].map((_, i) => {
        const angle = (i / 7) * Math.PI * 2;
        const r = 3.6;
        return (
          <Float key={i} speed={1.1} rotationIntensity={0.5} floatIntensity={0.7}>
            <mesh position={[Math.cos(angle) * r, Math.sin(angle * 1.6) * 0.8, Math.sin(angle) * r]}>
              <octahedronGeometry args={[0.09, 0]} />
              <meshStandardMaterial
                color="#5eead4"
                emissive="#5eead4"
                emissiveIntensity={0.9}
                toneMapped={false}
              />
            </mesh>
          </Float>
        );
      })}
    </group>
  );
}

export function SplashScene() {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0.7, 7.2], fov: 42 }}
      gl={{ antialias: true }}
      dpr={[1, 1.75]}
    >
      <color attach="background" args={['#0d1310']} />
      <fog attach="fog" args={['#0d1310', 8, 17]} />
      <ambientLight intensity={0.32} />
      <pointLight position={[4, 4, 4]} intensity={70} color="#10b981" />
      <pointLight position={[-4, -2, -3]} intensity={45} color="#94a3b8" />
      <directionalLight position={[2, 5, 2]} intensity={0.55} color="#d1fae5" />

      <GearWorks />

      <Grid
        position={[0, -2.6, 0]}
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#1f2e27"
        sectionSize={2.5}
        sectionThickness={1}
        sectionColor="#10b981"
        fadeDistance={14}
        fadeStrength={1.5}
        infiniteGrid
      />
    </Canvas>
  );
}
