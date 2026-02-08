import { useRef, useMemo, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sphere, OrbitControls, useTexture, Html } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Calculate sun position based on current time.
 * The subsolar point longitude ≈ (12 - UTC_hour) * 15°
 * We also add a slight latitude tilt for realism (~23.4° seasonal).
 */
function useSunPosition() {
  return useMemo(() => {
    const now = new Date();
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
    // Sun longitude: noon UTC = 0°, each hour = 15° westward
    const sunLng = (12 - utcHours) * 15;
    // Approximate seasonal declination (simplified)
    const dayOfYear = Math.floor(
      (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
    );
    const sunLat = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));

    // Convert to 3D position (far away directional source)
    const phi = (90 - sunLat) * (Math.PI / 180);
    const theta = (sunLng + 180) * (Math.PI / 180);
    const r = 12;
    const x = -(r * Math.sin(phi) * Math.cos(theta));
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);

    return [x, y, z] as [number, number, number];
  }, []);
}

function Globe({ sunPosition }: { sunPosition: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const earthTexture = useTexture('/earth-texture.jpg');

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    }
    if (glowRef.current) {
      glowRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <group>
      <Sphere ref={meshRef} args={[2, 64, 64]}>
        <meshStandardMaterial
          map={earthTexture}
          transparent
          opacity={0.9}
          emissive="#0a0a2e"
          emissiveIntensity={0.15}
          roughness={0.8}
          metalness={0.1}
        />
      </Sphere>

      <Sphere ref={glowRef} args={[2.05, 64, 64]}>
        <meshBasicMaterial color="#4facfe" transparent opacity={0.07} side={THREE.BackSide} />
      </Sphere>

      <Sphere args={[2.3, 32, 32]}>
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.04} side={THREE.BackSide} />
      </Sphere>

      <EventMarkers sunPosition={sunPosition} />
    </group>
  );
}

function HeroMarker({
  position,
  color,
  index,
  label,
  sunDir,
}: {
  position: [number, number, number];
  color: string;
  index: number;
  label: string;
  sunDir: THREE.Vector3;
}) {
  const [hovered, setHovered] = useState(false);
  const glowRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [litAmount, setLitAmount] = useState(0.5);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const scale = 1 + Math.sin(t * 2 + index) * 0.3;
      pulseRef.current.scale.setScalar(scale);
      (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = 0.25 - Math.sin(t * 2 + index) * 0.12;
    }
    if (glowRef.current) {
      if (hovered) {
        const s = glowRef.current.scale.x;
        glowRef.current.scale.setScalar(THREE.MathUtils.lerp(s, 1, 0.1));
        (glowRef.current.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.lerp(
          (glowRef.current.material as THREE.MeshBasicMaterial).opacity, 0.25, 0.1
        );
      } else {
        const s = glowRef.current.scale.x;
        glowRef.current.scale.setScalar(THREE.MathUtils.lerp(s, 0.3, 0.08));
        (glowRef.current.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.lerp(
          (glowRef.current.material as THREE.MeshBasicMaterial).opacity, 0, 0.08
        );
      }
    }

    // Calculate how much this marker faces the sun (accounting for globe rotation)
    if (groupRef.current) {
      const worldPos = new THREE.Vector3();
      groupRef.current.getWorldPosition(worldPos);
      const markerDir = worldPos.clone().normalize();
      const dot = markerDir.dot(sunDir);
      // dot: 1 = fully lit, -1 = fully dark. Remap to 0..1
      setLitAmount(THREE.MathUtils.clamp(dot * 0.7 + 0.5, 0.08, 1));
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <Sphere ref={glowRef} args={[0.4, 24, 24]} scale={0.3}>
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </Sphere>
      <Sphere
        args={[hovered ? 0.06 : 0.04, 16, 16]}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <meshBasicMaterial color={color} />
      </Sphere>
      <Sphere ref={pulseRef} args={[0.1, 16, 16]}>
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </Sphere>

      {/* City label */}
      <Html
        position={[0, 0.15, 0]}
        center
        distanceFactor={6}
        style={{
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          userSelect: 'none',
        }}
      >
        <div
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: color,
            opacity: litAmount,
            textShadow: litAmount > 0.5
              ? `0 0 8px ${color}80, 0 0 20px ${color}40`
              : 'none',
            transition: 'opacity 0.5s ease, text-shadow 0.5s ease',
          }}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

function EventMarkers({ sunPosition }: { sunPosition: [number, number, number] }) {
  const markersRef = useRef<THREE.Group>(null);
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);

  const markers = useMemo(() => {
    const positions: { lat: number; lng: number; color: string; label: string }[] = [
      { lat: 35.67, lng: 139.65, color: '#6366f1', label: 'Tokyo' },
      { lat: 52.52, lng: 13.40, color: '#22d3ee', label: 'Berlin' },
      { lat: 25.20, lng: 55.27, color: '#ec4899', label: 'Dubai' },
      { lat: 37.77, lng: -122.42, color: '#10b981', label: 'San Francisco' },
      { lat: -33.87, lng: 151.21, color: '#f59e0b', label: 'Sydney' },
      { lat: -23.55, lng: -46.63, color: '#8b5cf6', label: 'São Paulo' },
      { lat: 48.86, lng: 2.35, color: '#6366f1', label: 'Paris' },
      { lat: 51.51, lng: -0.13, color: '#22d3ee', label: 'London' },
    ];

    return positions.map((p) => {
      const phi = (90 - p.lat) * (Math.PI / 180);
      const theta = (p.lng + 180) * (Math.PI / 180);
      const x = -(2.05) * Math.sin(phi) * Math.cos(theta);
      const y = (2.05) * Math.cos(phi);
      const z = (2.05) * Math.sin(phi) * Math.sin(theta);
      return { position: [x, y, z] as [number, number, number], color: p.color, label: p.label };
    });
  }, []);

  useFrame(({ clock }) => {
    if (markersRef.current) {
      markersRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <group ref={markersRef}>
      {markers.map((m, i) => (
        <HeroMarker key={i} position={m.position} color={m.color} index={i} label={m.label} sunDir={sunDir} />
      ))}
    </group>
  );
}

function FloatingParticles() {
  const particlesRef = useRef<THREE.Points>(null);

  const particles = useMemo(() => {
    const count = 500;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 15;
    }
    return positions;
  }, []);

  useFrame(({ clock }) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = clock.getElapsedTime() * 0.02;
      particlesRef.current.rotation.x = clock.getElapsedTime() * 0.01;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.length / 3}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#6366f1" size={0.02} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

export default function GlobeScene() {
  const sunPosition = useSunPosition();

  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        {/* Very dim ambient — night side stays dark */}
        <ambientLight intensity={0.08} color="#1a1a4e" />

        {/* Sun — directional light positioned by current UTC time */}
        <directionalLight
          position={sunPosition}
          intensity={1.8}
          color="#fffaf0"
          castShadow={false}
        />

        {/* Subtle warm fill from sun side */}
        <pointLight
          position={sunPosition}
          intensity={0.4}
          color="#ffd700"
          distance={30}
          decay={2}
        />

        {/* Faint blue rim on night side (opposite sun) */}
        <pointLight
          position={[
            -sunPosition[0] * 0.5,
            -sunPosition[1] * 0.5,
            -sunPosition[2] * 0.5,
          ]}
          intensity={0.15}
          color="#4facfe"
          distance={20}
          decay={2}
        />

        <Globe sunPosition={sunPosition} />
        <FloatingParticles />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={false}
          maxPolarAngle={Math.PI * 0.7}
          minPolarAngle={Math.PI * 0.3}
        />
      </Canvas>
    </div>
  );
}
