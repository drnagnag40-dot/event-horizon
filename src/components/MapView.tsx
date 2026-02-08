import { useRef, useMemo, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sphere, OrbitControls, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Calendar, Users, ExternalLink, ArrowLeft } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent, CATEGORY_COLORS } from '@/data/events';
import { getEventThumbnail } from '@/data/eventThumbnails';

function useSunPosition() {
  return useMemo(() => {
    const now = new Date();
    const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
    const sunLng = (12 - utcHours) * 15;
    const dayOfYear = Math.floor(
      (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
    );
    const sunLat = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
    const phi = (90 - sunLat) * (Math.PI / 180);
    const theta = (sunLng + 180) * (Math.PI / 180);
    const r = 15;
    const x = -(r * Math.sin(phi) * Math.cos(theta));
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);
    return [x, y, z] as [number, number, number];
  }, []);
}

interface MarkerData {
  position: [number, number, number];
  color: string;
  event: DentalEvent;
}

function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius) * Math.sin(phi) * Math.cos(theta);
  const y = (radius) * Math.cos(phi);
  const z = (radius) * Math.sin(phi) * Math.sin(theta);
  return [x, y, z];
}

const MAP_CITY_LIGHT_DATA: { name: string; lat: number; lng: number }[] = [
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

function useMapEventCityMap() {
  return useMemo(() => {
    const map = new Map<string, string>();
    MOCK_EVENTS.forEach((e) => {
      map.set(e.city.toLowerCase(), CATEGORY_COLORS[e.category]);
    });
    return map;
  }, []);
}

function MapCityLightDot({
  position, name, eventColor, index, sunDir,
}: {
  position: [number, number, number]; name: string; eventColor: string | null; index: number; sunDir: THREE.Vector3;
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
      <Sphere ref={meshRef} args={[0.015, 6, 6]}>
        <meshBasicMaterial color={dotColor} transparent opacity={0} />
      </Sphere>
      {nightAmount > 0.15 && (
        <Html position={[0, 0.07, 0]} center distanceFactor={8} style={{ pointerEvents: 'none', whiteSpace: 'nowrap', userSelect: 'none' }}>
          <div style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: '7px',
            fontWeight: 600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: labelColor,
            opacity: nightAmount * 0.85,
            textShadow: eventColor ? `0 0 6px ${eventColor}60, 0 0 12px ${eventColor}30` : `0 0 4px rgba(255,212,117,0.3)`,
            transition: 'opacity 0.4s ease',
          }}>
            {name}
          </div>
        </Html>
      )}
    </group>
  );
}

function MapCityLights({ sunPosition }: { sunPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);
  const eventCityMap = useMapEventCityMap();

  const cities = useMemo(() => {
    return MAP_CITY_LIGHT_DATA.map((c) => {
      const phi = (90 - c.lat) * (Math.PI / 180);
      const theta = (c.lng + 180) * (Math.PI / 180);
      const r = 2.52;
      const x = -(r * Math.sin(phi) * Math.cos(theta));
      const y = r * Math.cos(phi);
      const z = r * Math.sin(phi) * Math.sin(theta);
      const eventColor = eventCityMap.get(c.name.toLowerCase()) || null;
      return { position: [x, y, z] as [number, number, number], name: c.name, eventColor };
    });
  }, [eventCityMap]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {cities.map((c, i) => (
        <MapCityLightDot key={c.name} position={c.position} name={c.name} eventColor={c.eventColor} index={i} sunDir={sunDir} />
      ))}
    </group>
  );
}

const MAP_STAR_COLORS = [
  [1.0, 0.3, 0.8], [0.3, 0.8, 1.0], [0.4, 1.0, 0.6], [1.0, 0.7, 0.2],
  [0.6, 0.4, 1.0], [1.0, 0.4, 0.3], [0.2, 0.6, 1.0],
];

function MapShootingStars({ sunPosition }: { sunPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);
  const COUNT = 7;
  const TRAIL_SEGMENTS = 12;
  const stars = useMemo(() => Array.from({ length: COUNT }, (_, i) => ({
    speed: 0.6 + Math.random() * 1.4,
    phase: (i / COUNT) * Math.PI * 2 + Math.random() * 2,
    tilt: (Math.random() - 0.5) * 1.4,
    radius: 2.56 + Math.random() * 0.08,
    trailLength: 0.4 + Math.random() * 0.3,
    color: MAP_STAR_COLORS[i % MAP_STAR_COLORS.length],
  })), []);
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
        for (let j = 0; j <= TRAIL_SEGMENTS; j++) {
          const t = j / TRAIL_SEGMENTS;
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
      let hx = 0, hy = 0, hz = 0;
      for (let j = 0; j <= TRAIL_SEGMENTS; j++) {
        const segT = j / TRAIL_SEGMENTS;
        const theta = cycle - star.trailLength * (1 - segT);
        const x = -(r * Math.sin(phi) * Math.cos(theta));
        const y = r * Math.cos(phi);
        const z = r * Math.sin(phi) * Math.sin(theta);
        positions.setXYZ(j, x, y, z);
        if (j === TRAIL_SEGMENTS) { hx = x; hy = y; hz = z; }
      }
      positions.needsUpdate = true;
      const dot = new THREE.Vector3(hx, hy, hz).normalize().dot(sunDir);
      const night = THREE.MathUtils.clamp(-dot * 2, 0, 1);
      const fadeIn = Math.sin(cycle) * 0.5 + 0.5;
      (line.material as THREE.LineBasicMaterial).opacity = night * fadeIn * 1.0;
    });
  });

  return <group ref={groupRef} />;
}

function MapAurora({ sunPosition }: { sunPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);
  const SEGMENTS = 40;
  const ribbons = useMemo(() => [
    { baseLat: 65, color: '#00ff88', phase: 0 },
    { baseLat: 70, color: '#44ffaa', phase: 1.5 },
    { baseLat: -65, color: '#8844ff', phase: 3 },
    { baseLat: -70, color: '#aa66ff', phase: 4.5 },
  ], []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) groupRef.current.rotation.y = t * 0.05;
    ribbons.forEach((ribbon, ri) => {
      const mesh = meshRefs.current[ri];
      if (!mesh) return;
      const positions = mesh.geometry.attributes.position;
      for (let j = 0; j <= SEGMENTS; j++) {
        const lng = (j / SEGMENTS) * 360 - 180;
        const wave = Math.sin(t * 0.8 + j * 0.3 + ribbon.phase) * 3;
        const lat = ribbon.baseLat + wave;
        const height = 2.56 + Math.sin(t * 1.2 + j * 0.5 + ribbon.phase) * 0.05;
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lng + 180) * (Math.PI / 180);
        const bx = -(2.51 * Math.sin(phi) * Math.cos(theta));
        const by = 2.51 * Math.cos(phi);
        const bz = 2.51 * Math.sin(phi) * Math.sin(theta);
        const x = -(height * Math.sin(phi) * Math.cos(theta));
        const y = height * Math.cos(phi);
        const z = height * Math.sin(phi) * Math.sin(theta);
        positions.setXYZ(j * 2, bx, by, bz);
        positions.setXYZ(j * 2 + 1, x, y, z);
      }
      positions.needsUpdate = true;
      const si = Math.floor(SEGMENTS / 2);
      const sv = new THREE.Vector3(positions.getX(si * 2), positions.getY(si * 2), positions.getZ(si * 2)).normalize();
      const night = THREE.MathUtils.clamp(-sv.dot(sunDir) * 2, 0, 1);
      (mesh.material as THREE.MeshBasicMaterial).opacity = night * (0.5 + 0.5 * Math.sin(t * 0.6 + ribbon.phase)) * 0.15;
    });
  });

  return (
    <group ref={groupRef}>
      {ribbons.map((ribbon, ri) => {
        const vertCount = (SEGMENTS + 1) * 2;
        const indices: number[] = [];
        for (let j = 0; j < SEGMENTS; j++) {
          const a = j * 2, b = j * 2 + 1, c = (j + 1) * 2, d = (j + 1) * 2 + 1;
          indices.push(a, b, c, b, d, c);
        }
        return (
          <mesh key={ri} ref={(el) => { meshRefs.current[ri] = el as THREE.Mesh | null; }}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" count={vertCount} array={new Float32Array(vertCount * 3)} itemSize={3} />
              <bufferAttribute attach="index" count={indices.length} array={new Uint16Array(indices)} itemSize={1} />
            </bufferGeometry>
            <meshBasicMaterial color={ribbon.color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}

function MapGlobe({ onMarkerClick, sunPosition }: { onMarkerClick: (event: DentalEvent, screenPos: { x: number; y: number }) => void; sunPosition: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const earthTexture = useTexture('/earth-texture.jpg');

  useFrame(({ clock }) => {
    if (meshRef.current) meshRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    if (glowRef.current) glowRef.current.rotation.y = clock.getElapsedTime() * 0.05;
  });

  return (
    <group>
      <Sphere ref={meshRef} args={[2.5, 64, 64]}>
        <meshStandardMaterial map={earthTexture} transparent opacity={0.9} emissive="#2a2a6e" emissiveIntensity={0.5} roughness={0.65} metalness={0.05} />
      </Sphere>
      <Sphere ref={glowRef} args={[2.56, 64, 64]}>
        <meshBasicMaterial color="#4facfe" transparent opacity={0.07} side={THREE.BackSide} />
      </Sphere>
      <Sphere args={[2.85, 32, 32]}>
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.04} side={THREE.BackSide} />
      </Sphere>
      <MapCityLights sunPosition={sunPosition} />
      <MapShootingStars sunPosition={sunPosition} />
      <MapAurora sunPosition={sunPosition} />
      <MapMarkers onMarkerClick={onMarkerClick} sunPosition={sunPosition} />
      <ConnectionLines />
    </group>
  );
}

function MapMarkers({ onMarkerClick, sunPosition }: { onMarkerClick: (event: DentalEvent, screenPos: { x: number; y: number }) => void; sunPosition: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();
  const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);

  const markers: MarkerData[] = useMemo(() => {
    return MOCK_EVENTS.map((event) => ({
      position: latLngToVector3(event.lat, event.lng, 2.55),
      color: CATEGORY_COLORS[event.category],
      event,
    }));
  }, []);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
  });

  const handleClick = useCallback((marker: MarkerData) => {
    const vec = new THREE.Vector3(...marker.position);
    if (groupRef.current) {
      vec.applyMatrix4(groupRef.current.matrixWorld);
    }
    vec.project(camera);
    const rect = gl.domElement.getBoundingClientRect();
    const x = ((vec.x + 1) / 2) * rect.width;
    const y = ((-vec.y + 1) / 2) * rect.height;
    onMarkerClick(marker.event, { x, y });
  }, [camera, gl, onMarkerClick]);

  return (
    <group ref={groupRef}>
      {markers.map((m, i) => (
        <InteractiveMarker key={m.event.id} marker={m} index={i} onClick={() => handleClick(m)} sunDir={sunDir} />
      ))}
    </group>
  );
}

function InteractiveMarker({ marker, index, onClick, sunDir }: { marker: MarkerData; index: number; onClick: () => void; sunDir: THREE.Vector3 }) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [litAmount, setLitAmount] = useState(0.5);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const scale = 1 + Math.sin(t * 2 + index) * 0.3;
      ringRef.current.scale.setScalar(scale);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = 0.3 - Math.sin(t * 2 + index) * 0.15;
    }
    if (glowRef.current) {
      if (hovered) {
        const s = glowRef.current.scale.x;
        glowRef.current.scale.setScalar(THREE.MathUtils.lerp(s, 1, 0.1));
        (glowRef.current.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.lerp(
          (glowRef.current.material as THREE.MeshBasicMaterial).opacity, 0.3, 0.1
        );
      } else {
        const s = glowRef.current.scale.x;
        glowRef.current.scale.setScalar(THREE.MathUtils.lerp(s, 0.3, 0.08));
        (glowRef.current.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.lerp(
          (glowRef.current.material as THREE.MeshBasicMaterial).opacity, 0, 0.08
        );
      }
    }
    // Day/night calculation
    if (groupRef.current) {
      const worldPos = new THREE.Vector3();
      groupRef.current.getWorldPosition(worldPos);
      const dir = worldPos.clone().normalize();
      const dot = dir.dot(sunDir);
      setLitAmount(THREE.MathUtils.clamp(dot * 0.7 + 0.5, 0.08, 1));
    }
  });

  return (
    <group ref={groupRef} position={marker.position}>
      <Sphere ref={glowRef} args={[0.5, 24, 24]} scale={0.3}>
        <meshBasicMaterial color={marker.color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </Sphere>
      <Sphere
        args={[hovered ? 0.07 : 0.05, 16, 16]}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <meshBasicMaterial color={marker.color} />
      </Sphere>
      <Sphere ref={ringRef} args={[0.12, 16, 16]}>
        <meshBasicMaterial color={marker.color} transparent opacity={0.2} />
      </Sphere>
      <Sphere args={[0.18, 16, 16]}>
        <meshBasicMaterial color={marker.color} transparent opacity={0.05} />
      </Sphere>

      {/* City label — always visible, brightness based on sun */}
      <Html
        position={[0, 0.2, 0]}
        center
        distanceFactor={8}
        style={{ pointerEvents: 'none', whiteSpace: 'nowrap', userSelect: 'none' }}
      >
        <div
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: marker.color,
            opacity: litAmount,
            textShadow: litAmount > 0.5
              ? `0 0 8px ${marker.color}80, 0 0 20px ${marker.color}40`
              : 'none',
            transition: 'opacity 0.5s ease, text-shadow 0.5s ease',
          }}
        >
          {marker.event.city}
        </div>
      </Html>

      {/* Hover tooltip with thumbnail */}
      {hovered && (
        <Html distanceFactor={8} center style={{ pointerEvents: 'none' }}>
          <div className="glass rounded-xl overflow-hidden text-center whitespace-nowrap" style={{ transform: 'translateY(-55px)', width: 160 }}>
            <div className="w-full h-16 relative">
              <img src={getEventThumbnail(marker.event.id)} alt={marker.event.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
            <div className="px-2.5 py-1.5">
              <p className="text-[10px] font-bold text-foreground truncate">{marker.event.title}</p>
              <p className="text-[9px] text-muted-foreground">{marker.event.city}, {marker.event.country}</p>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

function ConnectionLines() {
  const linesRef = useRef<THREE.Group>(null);

  const connections = useMemo(() => {
    const pairs = [
      [MOCK_EVENTS[0], MOCK_EVENTS[3]],
      [MOCK_EVENTS[1], MOCK_EVENTS[2]],
      [MOCK_EVENTS[3], MOCK_EVENTS[5]],
    ];

    return pairs.map(([a, b]) => {
      const start = new THREE.Vector3(...latLngToVector3(a.lat, a.lng, 2.55));
      const end = new THREE.Vector3(...latLngToVector3(b.lat, b.lng, 2.55));
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(3.5);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      return curve.getPoints(50);
    });
  }, []);

  useFrame(({ clock }) => {
    if (linesRef.current) {
      linesRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group ref={linesRef}>
      {connections.map((points, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={points.length}
              array={new Float32Array(points.flatMap((p) => [p.x, p.y, p.z]))}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#6366f1" transparent opacity={0.15} />
        </line>
      ))}
    </group>
  );
}

function MapParticles() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(800 * 3);
    for (let i = 0; i < 800 * 3; i++) arr[i] = (Math.random() - 0.5) * 20;
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.01;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={800} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#6366f1" size={0.015} transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}

function EventFlyout({ event, screenPos, onClose, onViewDetails }: { event: DentalEvent; screenPos: { x: number; y: number }; onClose: () => void; onViewDetails: () => void }) {
  const categoryColor = CATEGORY_COLORS[event.category];

  return (
    <motion.div
      className="fixed z-50 w-80"
      style={{ left: Math.min(screenPos.x, window.innerWidth - 340), top: Math.min(screenPos.y, window.innerHeight - 400) }}
      initial={{ opacity: 0, scale: 0.5, x: -160, y: -40 }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="glass-heavy rounded-2xl overflow-hidden border border-primary/20 shadow-[0_20px_60px_-10px] shadow-primary/30">
        {/* Thumbnail header */}
        <div className="h-28 relative overflow-hidden">
          <img src={getEventThumbnail(event.id)} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-background/50 hover:bg-background/80 transition-colors backdrop-blur-sm"
          >
            <X className="w-3.5 h-3.5 text-foreground" />
          </button>
          <div className="absolute bottom-3 left-4">
            <span
              className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full backdrop-blur-sm"
              style={{ background: `${categoryColor}30`, color: categoryColor }}
            >
              {event.category}
            </span>
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-display text-base font-bold text-foreground mb-2">{event.title}</h3>
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{event.description}</p>

          <div className="space-y-1.5 mb-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3 text-primary" />
              {new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3 text-glow-accent" />
              {event.location}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Users className="w-3 h-3 text-glow-cyan" />
              {event.attendees.toLocaleString()} / {event.maxAttendees.toLocaleString()} attending
            </div>
          </div>

          <div className="flex flex-wrap gap-1 mb-4">
            {event.tags.map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{tag}</span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="font-display font-bold text-foreground">{event.price}</span>
            <button onClick={onViewDetails} className="flex items-center gap-1 text-xs text-primary hover:text-glow-secondary transition-colors">
              View Details <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ========= Main Map View ========= */
export default function MapView({ onClose, onEventClick }: { onClose: () => void; onEventClick?: (event: DentalEvent) => void }) {
  const [selectedEvent, setSelectedEvent] = useState<{ event: DentalEvent; pos: { x: number; y: number } } | null>(null);
  const sunPosition = useSunPosition();

  const handleMarkerClick = useCallback((event: DentalEvent, screenPos: { x: number; y: number }) => {
    setSelectedEvent({ event, pos: screenPos });
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-30 bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, hsl(245 80% 67% / 0.1) 0%, transparent 70%)',
        }}
      />

      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        {/* Ambient — visible night side */}
        <ambientLight intensity={0.4} color="#8090c0" />

        {/* Sun directional light based on real time */}
        <directionalLight position={sunPosition} intensity={2.2} color="#fffaf0" />
        <pointLight position={sunPosition} intensity={0.6} color="#ffd700" distance={30} decay={2} />

        {/* Blue fill on night side for visibility */}
        <pointLight
          position={[-sunPosition[0] * 0.6, -sunPosition[1] * 0.6, -sunPosition[2] * 0.6]}
          intensity={0.7}
          color="#6cacfe"
          distance={25}
          decay={2}
        />

        <MapGlobe onMarkerClick={handleMarkerClick} sunPosition={sunPosition} />
        <MapParticles />
        <OrbitControls
          enableZoom
          enablePan={false}
          minDistance={4}
          maxDistance={10}
          autoRotate
          autoRotateSpeed={0.3}
          maxPolarAngle={Math.PI * 0.8}
          minPolarAngle={Math.PI * 0.2}
        />
      </Canvas>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-40 p-6 flex items-center justify-between">
        <motion.button
          onClick={onClose}
          className="glass flex items-center gap-2 px-4 py-2.5 rounded-full text-sm text-foreground hover:bg-muted/30 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </motion.button>

        <motion.div
          className="glass px-5 py-2.5 rounded-full"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <span className="text-sm font-display font-bold gradient-text">Global Event Map</span>
        </motion.div>

        <motion.div
          className="glass px-4 py-2.5 rounded-full text-sm text-muted-foreground"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          {MOCK_EVENTS.length} events · {new Set(MOCK_EVENTS.map((e) => e.country)).size} countries
        </motion.div>
      </div>

      {/* Legend */}
      <motion.div
        className="absolute bottom-6 left-6 z-40 glass rounded-xl p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <p className="text-[10px] text-muted-foreground tracking-widest uppercase mb-2">Categories</p>
        <div className="space-y-1.5">
          {Object.entries(CATEGORY_COLORS).slice(0, 6).map(([cat, color]) => (
            <div key={cat} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: color }} />
              <span className="text-xs text-muted-foreground">{cat}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Instructions */}
      <motion.div
        className="absolute bottom-6 right-6 z-40 glass rounded-xl px-4 py-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <p className="text-xs text-muted-foreground">
          🖱️ Click markers to explore · Scroll to zoom · Drag to rotate
        </p>
      </motion.div>

      {/* Event flyout */}
      <AnimatePresence>
        {selectedEvent && (
          <EventFlyout
            event={selectedEvent.event}
            screenPos={selectedEvent.pos}
            onClose={() => setSelectedEvent(null)}
            onViewDetails={() => {
              const evt = selectedEvent.event;
              setSelectedEvent(null);
              onEventClick?.(evt);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
