import { useRef, useMemo, useState, useCallback, forwardRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sphere, OrbitControls, useTexture, Html } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Briefcase, DollarSign, Mail, ExternalLink, ArrowLeft, Star } from 'lucide-react';
import { JobListing, JOB_TYPE_LABELS, JOB_CATEGORY_LABELS, JOB_CATEGORY_HEX } from '@/data/jobs';

/* ======== Helpers ======== */

function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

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
    return [
      -(r * Math.sin(phi) * Math.cos(theta)),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta),
    ] as [number, number, number];
  }, []);
}

/* ======== City Lights ======== */

const CITY_LIGHTS = [
  { name: 'New York', lat: 40.71, lng: -74.01 },
  { name: 'London', lat: 51.51, lng: -0.13 },
  { name: 'Paris', lat: 48.86, lng: 2.35 },
  { name: 'Shanghai', lat: 31.23, lng: 121.47 },
  { name: 'Mumbai', lat: 19.08, lng: 72.88 },
  { name: 'Seoul', lat: 37.57, lng: 126.98 },
  { name: 'São Paulo', lat: -23.55, lng: -46.63 },
  { name: 'Cairo', lat: 30.04, lng: 31.24 },
  { name: 'Singapore', lat: 1.35, lng: 103.82 },
  { name: 'Moscow', lat: 55.76, lng: 37.62 },
  { name: 'Melbourne', lat: -37.81, lng: 144.96 },
  { name: 'Tokyo', lat: 35.68, lng: 139.69 },
  { name: 'Lagos', lat: 6.52, lng: 3.38 },
  { name: 'Mexico City', lat: 19.43, lng: -99.13 },
  { name: 'Stockholm', lat: 59.33, lng: 18.07 },
];

const CityDot = forwardRef<THREE.Group, { position: [number, number, number]; name: string; index: number; sunDir: THREE.Vector3 }>(
  function CityDot({ position, name, index, sunDir }, _ref) {
    const meshRef = useRef<THREE.Mesh>(null);
    const groupRef = useRef<THREE.Group>(null);

    useFrame(({ clock }) => {
      const t = clock.getElapsedTime();
      if (!groupRef.current || !meshRef.current) return;
      const worldPos = new THREE.Vector3();
      groupRef.current.getWorldPosition(worldPos);
      const night = THREE.MathUtils.clamp(-worldPos.normalize().dot(sunDir) * 1.5, 0, 1);
      const flicker = 0.7 + 0.3 * Math.sin(t * 3 + index * 1.7);
      const mat = meshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = night * flicker;
      meshRef.current.scale.setScalar(night > 0.1 ? 0.8 + night * 0.5 : 0);
    });

    return (
      <group ref={groupRef} position={position}>
        <Sphere ref={meshRef} args={[0.015, 6, 6]}>
          <meshBasicMaterial color="#ffd475" transparent opacity={0} />
        </Sphere>
      </group>
    );
  }
);

const CityLightsLayer = forwardRef<THREE.Group, { sunPosition: [number, number, number] }>(
  function CityLightsLayer({ sunPosition }, _ref) {
    const groupRef = useRef<THREE.Group>(null);
    const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);
    const cities = useMemo(() => CITY_LIGHTS.map(c => ({ position: latLngToVector3(c.lat, c.lng, 2.52), name: c.name })), []);

    useFrame(({ clock }) => { if (groupRef.current) groupRef.current.rotation.y = clock.getElapsedTime() * 0.05; });

    return (
      <group ref={groupRef}>
        {cities.map((c, i) => <CityDot key={c.name} position={c.position} name={c.name} index={i} sunDir={sunDir} />)}
      </group>
    );
  }
);

/* ======== Particles ======== */

const GlobeParticles = forwardRef<THREE.Points>(
  function GlobeParticles(_props, _ref) {
    const ref = useRef<THREE.Points>(null);
    const positions = useMemo(() => {
      const arr = new Float32Array(600 * 3);
      for (let i = 0; i < 600 * 3; i++) arr[i] = (Math.random() - 0.5) * 20;
      return arr;
    }, []);
    useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.01; });
    return (
      <points ref={ref}>
        <bufferGeometry><bufferAttribute attach="attributes-position" count={600} array={positions} itemSize={3} /></bufferGeometry>
        <pointsMaterial color="#6366f1" size={0.015} transparent opacity={0.35} sizeAttenuation />
      </points>
    );
  }
);

/* ======== Job Marker ======== */

interface JobMarkerData { position: [number, number, number]; color: string; job: JobListing; }

const JobMarker = forwardRef<THREE.Group, { marker: JobMarkerData; index: number; onClick: () => void; sunDir: THREE.Vector3 }>(
  function JobMarker({ marker, index, onClick, sunDir }, _ref) {
    const [hovered, setHovered] = useState(false);
    const ringRef = useRef<THREE.Mesh>(null);
    const groupRef = useRef<THREE.Group>(null);

    useFrame(({ clock }) => {
      const t = clock.getElapsedTime();
      if (ringRef.current) {
        const scale = 1 + Math.sin(t * 2 + index) * 0.3;
        ringRef.current.scale.setScalar(scale);
        (ringRef.current.material as THREE.MeshBasicMaterial).opacity = 0.3 - Math.sin(t * 2 + index) * 0.15;
      }
    });

    return (
      <group ref={groupRef} position={marker.position}>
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

        {/* City label */}
        <Html position={[0, 0.2, 0]} center distanceFactor={8} style={{ pointerEvents: 'none', whiteSpace: 'nowrap', userSelect: 'none' }}>
          <div style={{
            fontFamily: "'Syne', sans-serif", fontSize: '10px', fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase' as const,
            color: marker.color,
            textShadow: `0 0 8px ${marker.color}80, 0 0 20px ${marker.color}40`,
          }}>
            {marker.job.location.split(',')[0]}
          </div>
        </Html>

        {/* Hover tooltip */}
        {hovered && (
          <Html distanceFactor={8} center style={{ pointerEvents: 'none' }}>
            <div className="glass rounded-xl overflow-hidden text-center whitespace-nowrap" style={{ transform: 'translateY(-50px)', width: 180 }}>
              <div className="px-3 py-2.5">
                <p className="text-[10px] font-bold text-foreground truncate">{marker.job.title}</p>
                <p className="text-[9px] text-muted-foreground">{marker.job.company}</p>
                <p className="text-[9px] mt-1" style={{ color: marker.color }}>{JOB_CATEGORY_LABELS[marker.job.category]}</p>
              </div>
            </div>
          </Html>
        )}
      </group>
    );
  }
);

/* ======== Markers Group ======== */

const JobMarkers = forwardRef<THREE.Group, { jobs: JobListing[]; onMarkerClick: (job: JobListing, screenPos: { x: number; y: number }) => void; sunPosition: [number, number, number] }>(
  function JobMarkers({ jobs, onMarkerClick, sunPosition }, _ref) {
    const groupRef = useRef<THREE.Group>(null);
    const { camera, gl } = useThree();
    const sunDir = useMemo(() => new THREE.Vector3(...sunPosition).normalize(), [sunPosition]);

    const markers: JobMarkerData[] = useMemo(() =>
      jobs.filter(j => j.lat != null && j.lng != null && (j.lat !== 0 || j.lng !== 0)).map(job => ({
        position: latLngToVector3(job.lat, job.lng, 2.55),
        color: JOB_CATEGORY_HEX[job.category] || '#4a8fe7',
        job,
      })),
    [jobs]);

    useFrame(({ clock }) => { if (groupRef.current) groupRef.current.rotation.y = clock.getElapsedTime() * 0.05; });

    const handleClick = useCallback((marker: JobMarkerData) => {
      const vec = new THREE.Vector3(...marker.position);
      if (groupRef.current) vec.applyMatrix4(groupRef.current.matrixWorld);
      vec.project(camera);
      const rect = gl.domElement.getBoundingClientRect();
      onMarkerClick(marker.job, {
        x: ((vec.x + 1) / 2) * rect.width,
        y: ((-vec.y + 1) / 2) * rect.height,
      });
    }, [camera, gl, onMarkerClick]);

    return (
      <group ref={groupRef}>
        {markers.map((m, i) => <JobMarker key={m.job.id} marker={m} index={i} onClick={() => handleClick(m)} sunDir={sunDir} />)}
      </group>
    );
  }
);

/* ======== Globe ======== */

const JobGlobe = forwardRef<THREE.Group, { jobs: JobListing[]; onMarkerClick: (job: JobListing, screenPos: { x: number; y: number }) => void; sunPosition: [number, number, number] }>(
  function JobGlobe({ jobs, onMarkerClick, sunPosition }, _ref) {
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
        <CityLightsLayer sunPosition={sunPosition} />
        <JobMarkers jobs={jobs} onMarkerClick={onMarkerClick} sunPosition={sunPosition} />
      </group>
    );
  }
);

/* ======== Flyout Card ======== */

const JobFlyout = forwardRef<HTMLDivElement, { job: JobListing; screenPos: { x: number; y: number }; onClose: () => void; onViewDetails: () => void }>(function JobFlyout({ job, screenPos, onClose, onViewDetails }, ref) {
  const color = JOB_CATEGORY_HEX[job.category];

  return (
    <motion.div
      ref={ref}
      className="fixed z-50 w-80"
      style={{ left: Math.min(screenPos.x, window.innerWidth - 340), top: Math.min(screenPos.y, window.innerHeight - 350) }}
      initial={{ opacity: 0, scale: 0.5, x: -160, y: -40 }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="glass-heavy rounded-2xl overflow-hidden border border-primary/20 shadow-[0_20px_60px_-10px] shadow-primary/30">
        {/* Color bar */}
        <div className="h-2" style={{ background: color }} />

        <div className="p-4">
          <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-full bg-background/50 hover:bg-background/80 transition-colors backdrop-blur-sm">
            <X className="w-3.5 h-3.5 text-foreground" />
          </button>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full" style={{ background: `${color}30`, color }}>
              {JOB_CATEGORY_LABELS[job.category]}
            </span>
            {job.isFeatured && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary/20 text-secondary border border-secondary/30">
                <Star className="w-2.5 h-2.5 inline" /> Featured
              </span>
            )}
          </div>

          <h3 className="font-display text-base font-bold text-foreground mt-2 mb-1">{job.title}</h3>
          <p className="text-xs text-muted-foreground mb-3">{job.company}</p>

          <div className="space-y-1.5 mb-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" style={{ color }} /> {job.location}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Briefcase className="w-3 h-3" style={{ color }} /> {JOB_TYPE_LABELS[job.type]}
            </div>
            {job.salary && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <DollarSign className="w-3 h-3" style={{ color }} /> {job.salary}
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{job.description}</p>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <a
              href={`mailto:${job.contactEmail}?subject=Application: ${encodeURIComponent(job.title)}`}
              className="flex items-center gap-1 text-xs font-medium transition-colors hover:opacity-80"
              style={{ color }}
            >
              <Mail className="w-3 h-3" /> Apply
            </a>
            <button onClick={onViewDetails} className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors">
              View Details <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

/* ======== Main Export ======== */

const JobsGlobeView = forwardRef<HTMLDivElement, { jobs: JobListing[]; onClose: () => void; onJobSelect?: (job: JobListing) => void }>(function JobsGlobeView({ jobs, onClose, onJobSelect }, ref) {
  const [selectedJob, setSelectedJob] = useState<{ job: JobListing; pos: { x: number; y: number } } | null>(null);
  const sunPosition = useSunPosition();

  const handleMarkerClick = useCallback((job: JobListing, screenPos: { x: number; y: number }) => {
    setSelectedJob({ job, pos: screenPos });
  }, []);

  const uniqueCountries = useMemo(() => new Set(jobs.map(j => j.country)).size, [jobs]);

  return (
    <motion.div
      ref={ref}
      className="fixed inset-0 z-30 bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(ellipse at 50% 50%, hsl(168 90% 42% / 0.1) 0%, transparent 70%)' }} />

      <Canvas camera={{ position: [0, 0, 6], fov: 50 }} gl={{ antialias: true, alpha: true }} style={{ background: 'transparent' }}>
        <ambientLight intensity={0.4} color="#8090c0" />
        <directionalLight position={sunPosition} intensity={2.2} color="#fffaf0" />
        <pointLight position={sunPosition} intensity={0.6} color="#ffd700" distance={30} decay={2} />
        <pointLight
          position={[-sunPosition[0] * 0.6, -sunPosition[1] * 0.6, -sunPosition[2] * 0.6]}
          intensity={0.7} color="#6cacfe" distance={25} decay={2}
        />
        <JobGlobe jobs={jobs} onMarkerClick={handleMarkerClick} sunPosition={sunPosition} />
        <GlobeParticles />
        <OrbitControls enableZoom enablePan={false} minDistance={4} maxDistance={10} autoRotate autoRotateSpeed={0.3} maxPolarAngle={Math.PI * 0.8} minPolarAngle={Math.PI * 0.2} />
      </Canvas>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-40 p-6 flex items-center justify-between">
        <motion.button onClick={onClose} className="glass flex items-center gap-2 px-4 py-2.5 rounded-full text-sm text-foreground hover:bg-muted/30 transition-colors" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <ArrowLeft className="w-4 h-4" /> Back
        </motion.button>
        <motion.div className="glass px-5 py-2.5 rounded-full" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <span className="text-sm font-display font-bold gradient-text">Global Job Map</span>
        </motion.div>
        <motion.div className="glass px-4 py-2.5 rounded-full text-sm text-muted-foreground" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
          {jobs.length} jobs · {uniqueCountries} countries
        </motion.div>
      </div>

      {/* Legend */}
      <motion.div className="absolute bottom-6 left-6 z-40 glass rounded-xl p-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <p className="text-[10px] text-muted-foreground tracking-widest uppercase mb-2">Categories</p>
        <div className="space-y-1.5">
          {Object.entries(JOB_CATEGORY_HEX).map(([cat, color]) => (
            <div key={cat} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: color }} />
              <span className="text-xs text-muted-foreground capitalize">{JOB_CATEGORY_LABELS[cat as keyof typeof JOB_CATEGORY_LABELS]}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Instructions */}
      <motion.div className="absolute bottom-6 right-6 z-40 glass rounded-xl px-4 py-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
        <p className="text-xs text-muted-foreground">🖱️ Click markers to explore jobs · Scroll to zoom · Drag to rotate</p>
      </motion.div>

      {/* Flyout */}
      <AnimatePresence>
        {selectedJob && (
          <JobFlyout
            job={selectedJob.job}
            screenPos={selectedJob.pos}
            onClose={() => setSelectedJob(null)}
            onViewDetails={() => {
              const j = selectedJob.job;
              setSelectedJob(null);
              onJobSelect?.(j);
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
});

export default JobsGlobeView;
