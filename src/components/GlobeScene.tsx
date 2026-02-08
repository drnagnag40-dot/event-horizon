import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Sphere, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { TextureLoader } from 'three';

function Globe() {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const earthTexture = useLoader(TextureLoader, '/earth-texture.jpg');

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
      {/* Main globe with Earth texture */}
      <Sphere ref={meshRef} args={[2, 64, 64]}>
        <meshStandardMaterial
          map={earthTexture}
          transparent
          opacity={0.85}
          emissive="#1a1a4e"
          emissiveIntensity={0.1}
        />
      </Sphere>

      {/* Atmosphere glow */}
      <Sphere ref={glowRef} args={[2.05, 64, 64]}>
        <meshBasicMaterial
          color="#4facfe"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Outer glow */}
      <Sphere args={[2.3, 32, 32]}>
        <meshBasicMaterial
          color="#8b5cf6"
          transparent
          opacity={0.04}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Event markers */}
      <EventMarkers />
    </group>
  );
}

function HeroMarker({ position, color, index }: { position: [number, number, number]; color: string; index: number }) {
  const [hovered, setHovered] = useState(false);
  const glowRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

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
  });

  return (
    <group position={position}>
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
    </group>
  );
}

function EventMarkers() {
  const markersRef = useRef<THREE.Group>(null);

  const markers = useMemo(() => {
    const positions: { lat: number; lng: number; color: string }[] = [
      { lat: 35.67, lng: 139.65, color: '#6366f1' },
      { lat: 52.52, lng: 13.40, color: '#22d3ee' },
      { lat: 25.20, lng: 55.27, color: '#ec4899' },
      { lat: 37.77, lng: -122.42, color: '#10b981' },
      { lat: -33.87, lng: 151.21, color: '#f59e0b' },
      { lat: -23.55, lng: -46.63, color: '#8b5cf6' },
      { lat: 48.86, lng: 2.35, color: '#6366f1' },
      { lat: 51.51, lng: -0.13, color: '#22d3ee' },
    ];

    return positions.map((p) => {
      const phi = (90 - p.lat) * (Math.PI / 180);
      const theta = (p.lng + 180) * (Math.PI / 180);
      const x = -(2.05) * Math.sin(phi) * Math.cos(theta);
      const y = (2.05) * Math.cos(phi);
      const z = (2.05) * Math.sin(phi) * Math.sin(theta);
      return { position: [x, y, z] as [number, number, number], color: p.color };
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
        <HeroMarker key={i} position={m.position} color={m.color} index={i} />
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
  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.6} color="#6366f1" />
        <pointLight position={[-10, -10, -10]} intensity={0.3} color="#ec4899" />
        <Globe />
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
