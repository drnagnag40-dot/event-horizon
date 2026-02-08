import { useRef, useMemo, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import { Sphere, OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { TextureLoader } from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Calendar, Users, ExternalLink, ArrowLeft } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent, CATEGORY_COLORS } from '@/data/events';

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

function MapGlobe({ onMarkerClick }: { onMarkerClick: (event: DentalEvent, screenPos: { x: number; y: number }) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const earthTexture = useLoader(TextureLoader, '/earth-texture.jpg');

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
    if (glowRef.current) {
      glowRef.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group>
      {/* Earth with real texture */}
      <Sphere ref={meshRef} args={[2.5, 64, 64]}>
        <meshStandardMaterial
          map={earthTexture}
          transparent
          opacity={0.9}
          emissive="#1a1a4e"
          emissiveIntensity={0.15}
        />
      </Sphere>
      {/* Atmosphere glow */}
      <Sphere ref={glowRef} args={[2.56, 64, 64]}>
        <meshBasicMaterial color="#4facfe" transparent opacity={0.07} side={THREE.BackSide} />
      </Sphere>
      <Sphere args={[2.85, 32, 32]}>
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.04} side={THREE.BackSide} />
      </Sphere>
      <MapMarkers onMarkerClick={onMarkerClick} />
      <ConnectionLines />
    </group>
  );
}

function MapMarkers({ onMarkerClick }: { onMarkerClick: (event: DentalEvent, screenPos: { x: number; y: number }) => void }) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();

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
    // Apply group rotation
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
        <InteractiveMarker key={m.event.id} marker={m} index={i} onClick={() => handleClick(m)} />
      ))}
    </group>
  );
}

function InteractiveMarker({ marker, index, onClick }: { marker: MarkerData; index: number; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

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
  });

  return (
    <group position={marker.position}>
      {/* Region glow spotlight */}
      <Sphere ref={glowRef} args={[0.5, 24, 24]} scale={0.3}>
        <meshBasicMaterial color={marker.color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </Sphere>

      {/* Core dot */}
      <Sphere
        args={[hovered ? 0.07 : 0.05, 16, 16]}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <meshBasicMaterial color={marker.color} />
      </Sphere>

      {/* Pulsing ring */}
      <Sphere ref={ringRef} args={[0.12, 16, 16]}>
        <meshBasicMaterial color={marker.color} transparent opacity={0.2} />
      </Sphere>

      {/* Outer radar ring */}
      <Sphere args={[0.18, 16, 16]}>
        <meshBasicMaterial color={marker.color} transparent opacity={0.05} />
      </Sphere>

      {/* Label on hover */}
      {hovered && (
        <Html distanceFactor={8} center style={{ pointerEvents: 'none' }}>
          <div className="glass px-3 py-1.5 rounded-lg text-center whitespace-nowrap" style={{ transform: 'translateY(-30px)' }}>
            <p className="text-xs font-medium text-foreground">{marker.event.city}</p>
            <p className="text-[10px] text-muted-foreground">{marker.event.title}</p>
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
      [MOCK_EVENTS[0], MOCK_EVENTS[3]], // Tokyo - SF
      [MOCK_EVENTS[1], MOCK_EVENTS[2]], // Berlin - Dubai
      [MOCK_EVENTS[3], MOCK_EVENTS[5]], // SF - São Paulo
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

/* ========= Event flyout card ========= */
function EventFlyout({ event, screenPos, onClose }: { event: DentalEvent; screenPos: { x: number; y: number }; onClose: () => void }) {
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
        {/* Header gradient */}
        <div className="h-24 relative" style={{ background: `linear-gradient(135deg, ${categoryColor}40, ${categoryColor}10)` }}>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-background/50 hover:bg-background/80 transition-colors"
          >
            <X className="w-3.5 h-3.5 text-foreground" />
          </button>
          <div className="absolute bottom-3 left-4">
            <span
              className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full"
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
            <button className="flex items-center gap-1 text-xs text-primary hover:text-glow-secondary transition-colors">
              View Details <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ========= Main Map View ========= */
export default function MapView({ onClose }: { onClose: () => void }) {
  const [selectedEvent, setSelectedEvent] = useState<{ event: DentalEvent; pos: { x: number; y: number } } | null>(null);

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
      {/* Background ambient */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, hsl(245 80% 67% / 0.1) 0%, transparent 70%)',
        }}
      />

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#6366f1" />
        <pointLight position={[-10, -5, -10]} intensity={0.3} color="#ec4899" />
        <pointLight position={[0, -10, 5]} intensity={0.2} color="#22d3ee" />
        <MapGlobe onMarkerClick={handleMarkerClick} />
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
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
