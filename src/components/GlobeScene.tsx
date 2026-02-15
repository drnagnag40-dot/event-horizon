import { useRef, useMemo, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sphere, OrbitControls, useTexture, Html } from '@react-three/drei';
import * as THREE from 'three';
import { MOCK_EVENTS, CATEGORY_COLORS } from '@/data/events';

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

/** City coordinates with names — non-event cities */
const CITY_LIGHT_DATA: { name: string; lat: number; lng: number }[] = [
  { name: 'New York', lat: 40.71, lng: -74.01 },
  { name: 'Los Angeles', lat: 34.05, lng: -118.24 },
  { name: 'Chicago', lat: 41.88, lng: -87.63 },
  { name: 'Houston', lat: 29.76, lng: -95.37 },
  { name: 'London', lat: 51.51, lng: -0.13 },
  { name: 'Paris', lat: 48.86, lng: 2.35 },
  { name: 'Madrid', lat: 40.42, lng: -3.70 },
  { name: 'Rome', lat: 41.90, lng: 12.50 },
  { name: 'Moscow', lat: 55.76, lng: 37.62 },
  { name: 'Kyiv', lat: 50.45, lng: 30.52 },
  { name: 'Shanghai', lat: 31.23, lng: 121.47 },
  { name: 'Beijing', lat: 39.90, lng: 116.40 },
  { name: 'Hong Kong', lat: 22.32, lng: 114.17 },
  { name: 'Seoul', lat: 37.57, lng: 126.98 },
  { name: 'Mumbai', lat: 19.08, lng: 72.88 },
  { name: 'Delhi', lat: 28.61, lng: 77.21 },
  { name: 'Chennai', lat: 13.08, lng: 80.27 },
  { name: 'Abu Dhabi', lat: 24.47, lng: 54.37 },
  { name: 'Jeddah', lat: 21.42, lng: 39.83 },
  { name: 'Melbourne', lat: -37.81, lng: 144.96 },
  { name: 'Rio de Janeiro', lat: -22.91, lng: -43.17 },
  { name: 'Bogotá', lat: 4.71, lng: -74.07 },
  { name: 'Buenos Aires', lat: -34.60, lng: -58.38 },
  { name: 'Mexico City', lat: 19.43, lng: -99.13 },
  { name: 'Cairo', lat: 30.04, lng: 31.24 },
  { name: 'Nairobi', lat: -1.29, lng: 36.82 },
  { name: 'Lagos', lat: 6.52, lng: 3.38 },
  { name: 'Cape Town', lat: -33.93, lng: 18.42 },
  { name: 'Singapore', lat: 1.35, lng: 103.82 },
  { name: 'Bangkok', lat: 13.76, lng: 100.50 },
  { name: 'Jakarta', lat: -6.21, lng: 106.85 },
  { name: 'Stockholm', lat: 59.33, lng: 18.07 },
  { name: 'Helsinki', lat: 60.17, lng: 24.94 },
  { name: 'Oslo', lat: 59.91, lng: 10.75 },
  { name: 'Toronto', lat: 43.65, lng: -79.38 },
  { name: 'Montréal', lat: 45.50, lng: -73.57 },
  { name: 'Vancouver', lat: 49.28, lng: -123.12 },
];

/** Build a set of event city names + their category colors */
function useEventCityMap() {
  return useMemo(() => {
    const map = new Map<string, string>();
    MOCK_EVENTS.forEach((e) => {
      map.set(e.city.toLowerCase(), CATEGORY_COLORS[e.category]);
    });
    return map;
  }, []);
}

function CityLightDot({
  position,
  name,
  eventColor,
  index,
  sunDir,
}: {
  position: [number, number, number];
  name: string;
  eventColor: string | null;
  index: number;
  sunDir: THREE.Vector3;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [nightAmount, setNightAmount] = useState(0);

  const dotColor = eventColor || '#ffd475';
  const labelColor = eventColor || '#8899bb';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!groupRef.current || !meshRef.current) return;
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const dot = worldPos.clone().normalize().dot(sunDir);
    const night = THREE.MathUtils.clamp(-dot * 1.5, 0, 1);
    setNightAmount(night);
    const flicker = 0.7 + 0.3 * Math.sin(t * 3 + index * 1.7);
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = night * flicker;
    meshRef.current.scale.setScalar(night > 0.1 ? 0.8 + night * 0.5 : 0);
  });

  return (
    <group ref={groupRef} position={position}>
      <Sphere ref={meshRef} args={[0.012, 6, 6]}>
        <meshBasicMaterial color={dotColor} transparent opacity={0} />
      </Sphere>
      {/* City name label — only on night side */}
      {nightAmount > 0.15 && (
        <Html
          position={[0, 0.06, 0]}
          center
          distanceFactor={6}
          style={{ pointerEvents: 'none', whiteSpace: 'nowrap', userSelect: 'none' }}
        >
          <div
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: '7px',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: labelColor,
              opacity: nightAmount * 0.85,
              textShadow: eventColor
                ? `0 0 6px ${eventColor}60, 0 0 12px ${eventColor}30`
                : `0 0 4px rgba(255,212,117,0.3)`,
              transition: 'opacity 0.4s ease',
            }}
          >
            {name}
          </div>
        </Html>
      )}
    </group>
  );
}

function CityLights({ sunPosition }: { sunPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);
  const eventCityMap = useEventCityMap();

  const cities = useMemo(() => {
    return CITY_LIGHT_DATA.map((c) => {
      const phi = (90 - c.lat) * (Math.PI / 180);
      const theta = (c.lng + 180) * (Math.PI / 180);
      const r = 2.02;
      const x = -(r * Math.sin(phi) * Math.cos(theta));
      const y = r * Math.cos(phi);
      const z = r * Math.sin(phi) * Math.sin(theta);
      const eventColor = eventCityMap.get(c.name.toLowerCase()) || null;
      return { position: [x, y, z] as [number, number, number], name: c.name, eventColor };
    });
  }, [eventCityMap]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {cities.map((c, i) => (
        <CityLightDot
          key={c.name}
          position={c.position}
          name={c.name}
          eventColor={c.eventColor}
          index={i}
          sunDir={sunDir}
        />
      ))}
    </group>
  );
}

/** Shooting stars with colorful gradient trails on the night side */
const STAR_COLORS = [
  [1.0, 0.3, 0.8],  // pink
  [0.3, 0.8, 1.0],  // cyan
  [0.4, 1.0, 0.6],  // green
  [1.0, 0.7, 0.2],  // gold
  [0.6, 0.4, 1.0],  // purple
  [1.0, 0.4, 0.3],  // coral
  [0.2, 0.6, 1.0],  // blue
  [1.0, 1.0, 0.4],  // yellow
];

function ShootingStars({ sunPosition }: { sunPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);

  const COUNT = 8;
  const TRAIL_SEGMENTS = 12;
  const stars = useMemo(() => {
    return Array.from({ length: COUNT }, (_, i) => ({
      speed: 0.6 + Math.random() * 1.4,
      phase: (i / COUNT) * Math.PI * 2 + Math.random() * 2,
      tilt: (Math.random() - 0.5) * 1.4,
      radius: 2.06 + Math.random() * 0.08,
      trailLength: 0.4 + Math.random() * 0.3,
      color: STAR_COLORS[i % STAR_COLORS.length],
    }));
  }, []);

  const linesRef = useRef<THREE.Line[]>([]);
  const initRef = useRef(false);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    if (!initRef.current) {
      initRef.current = true;
      stars.forEach((star) => {
        const vertCount = TRAIL_SEGMENTS + 1;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(vertCount * 3), 3));
        const colors = new Float32Array(vertCount * 3);
        // Gradient: head is white, tail fades to star color
        for (let j = 0; j <= TRAIL_SEGMENTS; j++) {
          const t = j / TRAIL_SEGMENTS; // 0=tail, 1=head
          colors[j * 3] = THREE.MathUtils.lerp(star.color[0] * 0.3, 1, t);
          colors[j * 3 + 1] = THREE.MathUtils.lerp(star.color[1] * 0.3, 1, t);
          colors[j * 3 + 2] = THREE.MathUtils.lerp(star.color[2] * 0.3, 1, t);
        }
        geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0 });
        const line = new THREE.Line(geo, mat);
        linesRef.current.push(line);
        groupRef.current!.add(line);
      });
    }

    const t = clock.getElapsedTime();
    stars.forEach((star, i) => {
      const line = linesRef.current[i];
      if (!line) return;

      const cycle = (t * star.speed + star.phase) % (Math.PI * 2);
      const phi = Math.PI / 2 + star.tilt * Math.sin(t * 0.25 + i);
      const r = star.radius;
      const positions = line.geometry.attributes.position as THREE.BufferAttribute;

      // Build trail from tail (j=0) to head (j=TRAIL_SEGMENTS)
      let headX = 0, headY = 0, headZ = 0;
      for (let j = 0; j <= TRAIL_SEGMENTS; j++) {
        const segT = j / TRAIL_SEGMENTS;
        const theta = cycle - star.trailLength * (1 - segT);
        const x = -(r * Math.sin(phi) * Math.cos(theta));
        const y = r * Math.cos(phi);
        const z = r * Math.sin(phi) * Math.sin(theta);
        positions.setXYZ(j, x, y, z);
        if (j === TRAIL_SEGMENTS) { headX = x; headY = y; headZ = z; }
      }
      positions.needsUpdate = true;

      // Night check on head position
      const dot = new THREE.Vector3(headX, headY, headZ).normalize().dot(sunDir);
      const nightFactor = THREE.MathUtils.clamp(-dot * 2, 0, 1);
      const fadeIn = Math.sin(cycle) * 0.5 + 0.5;
      (line.material as THREE.LineBasicMaterial).opacity = nightFactor * fadeIn * 1.0;
    });
  });

  return <group ref={groupRef} />;
}

/** Aurora borealis ribbons near the poles on the night side */
function AuroraBorealis({ sunPosition }: { sunPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);

  const RIBBON_COUNT = 4;
  const SEGMENTS = 40;

  const ribbons = useMemo(() => {
    return Array.from({ length: RIBBON_COUNT }, (_, i) => {
      const isNorth = i < 2;
      const baseLat = isNorth ? 65 + i * 5 : -(65 + (i - 2) * 5);
      const color = isNorth
        ? (i === 0 ? '#00ff88' : '#44ffaa')
        : (i === 2 ? '#8844ff' : '#aa66ff');
      return { baseLat, color, phase: i * 1.5 };
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.1;
    }

    ribbons.forEach((ribbon, ri) => {
      const mesh = meshRefs.current[ri];
      if (!mesh) return;

      const positions = mesh.geometry.attributes.position;
      let anyVisible = false;

      for (let j = 0; j <= SEGMENTS; j++) {
        const lng = (j / SEGMENTS) * 360 - 180;
        const wave = Math.sin(t * 0.8 + j * 0.3 + ribbon.phase) * 3;
        const lat = ribbon.baseLat + wave;
        const height = 2.06 + Math.sin(t * 1.2 + j * 0.5 + ribbon.phase) * 0.04;

        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lng + 180) * (Math.PI / 180);
        const x = -(height * Math.sin(phi) * Math.cos(theta));
        const y = height * Math.cos(phi);
        const z = height * Math.sin(phi) * Math.sin(theta);

        // Bottom vertex (on surface)
        const bx = -(2.01 * Math.sin(phi) * Math.cos(theta));
        const by = 2.01 * Math.cos(phi);
        const bz = 2.01 * Math.sin(phi) * Math.sin(theta);

        positions.setXYZ(j * 2, bx, by, bz);
        positions.setXYZ(j * 2 + 1, x, y, z);
      }
      positions.needsUpdate = true;

      // Check average night-side visibility
      const sampleIdx = Math.floor(SEGMENTS / 2);
      const sx = positions.getX(sampleIdx * 2);
      const sy = positions.getY(sampleIdx * 2);
      const sz = positions.getZ(sampleIdx * 2);
      const sampleDir = new THREE.Vector3(sx, sy, sz).normalize();
      const dot = sampleDir.dot(sunDir);
      const nightFactor = THREE.MathUtils.clamp(-dot * 2, 0, 1);

      const mat = mesh.material as THREE.MeshBasicMaterial;
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.6 + ribbon.phase);
      mat.opacity = nightFactor * pulse * 0.15;
    });
  });

  return (
    <group ref={groupRef}>
      {ribbons.map((ribbon, ri) => {
        const vertCount = (SEGMENTS + 1) * 2;
        const indices: number[] = [];
        for (let j = 0; j < SEGMENTS; j++) {
          const a = j * 2;
          const b = j * 2 + 1;
          const c = (j + 1) * 2;
          const d = (j + 1) * 2 + 1;
          indices.push(a, b, c, b, d, c);
        }
        return (
          <mesh
            key={ri}
            ref={(el) => { meshRefs.current[ri] = el as THREE.Mesh | null; }}
          >
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={vertCount}
                array={new Float32Array(vertCount * 3)}
                itemSize={3}
              />
              <bufferAttribute
                attach="index"
                count={indices.length}
                array={new Uint16Array(indices)}
                itemSize={1}
              />
            </bufferGeometry>
            <meshBasicMaterial
              color={ribbon.color}
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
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
      <Sphere ref={meshRef} args={[2, 48, 48]}>
        <meshStandardMaterial
          map={earthTexture}
          transparent
          opacity={0.9}
          emissive="#2a2a6e"
          emissiveIntensity={0.5}
          roughness={0.65}
          metalness={0.05}
        />
      </Sphere>

      <Sphere ref={glowRef} args={[2.05, 32, 32]}>
        <meshBasicMaterial color="#4facfe" transparent opacity={0.07} side={THREE.BackSide} />
      </Sphere>

      <Sphere args={[2.3, 32, 32]}>
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.04} side={THREE.BackSide} />
      </Sphere>

      <CityLights sunPosition={sunPosition} />
      <ShootingStars sunPosition={sunPosition} />
      <AuroraBorealis sunPosition={sunPosition} />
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
    const count = 300;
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
        {/* Ambient — visible night side */}
        <ambientLight intensity={0.4} color="#8090c0" />

        {/* Sun — directional light positioned by current UTC time */}
        <directionalLight
          position={sunPosition}
          intensity={2.2}
          color="#fffaf0"
          castShadow={false}
        />

        {/* Subtle warm fill from sun side */}
        <pointLight
          position={sunPosition}
          intensity={0.6}
          color="#ffd700"
          distance={30}
          decay={2}
        />

        {/* Blue fill on night side for visibility */}
        <pointLight
          position={[
            -sunPosition[0] * 0.6,
            -sunPosition[1] * 0.6,
            -sunPosition[2] * 0.6,
          ]}
          intensity={0.7}
          color="#6cacfe"
          distance={25}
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
