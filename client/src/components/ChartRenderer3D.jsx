import { useState, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { aggregateClientData } from './ChartRenderer2D';

// Individual column component with animated rise and hover scaling
const Bar3D = ({ position, height, label, rawVal, color, onHover, onLeave }) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [scaleY, setScaleY] = useState(0.05);

  // Smoothly animate the column rising and scaling on hover
  useFrame(() => {
    // Rise up to full height
    if (scaleY < 1) {
      setScaleY((prev) => Math.min(1, prev + 0.05));
    }

    if (meshRef.current) {
      // Hover enlargement
      const targetScaleX = hovered ? 1.2 : 1;
      const targetScaleZ = hovered ? 1.2 : 1;
      
      meshRef.current.scale.x += (targetScaleX - meshRef.current.scale.x) * 0.15;
      meshRef.current.scale.z += (targetScaleZ - meshRef.current.scale.z) * 0.15;
      meshRef.current.scale.y += (scaleY - meshRef.current.scale.y) * 0.15;
      
      // Keep column base resting on grid floor (y position should be half of scaled height)
      meshRef.current.position.y = (height * meshRef.current.scale.y) / 2;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[position[0], 0, position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHover({ label, value: rawVal, x: e.clientX, y: e.clientY });
      }}
      onPointerOut={() => {
        setHovered(false);
        onLeave();
      }}
    >
      <boxGeometry args={[0.8, height, 0.8]} />
      <meshStandardMaterial
        color={hovered ? '#10b981' : color} // Highlights to emerald on hover
        roughness={0.2}
        metalness={0.1}
      />
    </mesh>
  );
};

const ChartRenderer3D = ({ data, xAxis, yAxis }) => {
  const [tooltip, setTooltip] = useState(null);

  // Aggregate client data
  const aggregated = useMemo(() => {
    const rawAgg = aggregateClientData(data, xAxis, yAxis);
    // Limit to top 25 records to prevent crowding in the 3D viewport
    return rawAgg.slice(0, 25);
  }, [data, xAxis, yAxis]);

  // Determine scale metrics
  const maxVal = useMemo(() => {
    const vals = aggregated.map((item) => item.value);
    return Math.max(...vals, 1);
  }, [aggregated]);

  // Map values to a max 3D height of 5
  const chartBars = useMemo(() => {
    return aggregated.map((item, idx) => {
      const height = (item.value / maxVal) * 5 || 0.1;
      // Generate standard gradient shades based on values (Emerald/Indigo mixture)
      const ratio = item.value / maxVal;
      let color = '#4f46e5'; // Default indigo
      if (ratio > 0.75) {
        color = '#10b981'; // Green for high values
      } else if (ratio > 0.4) {
        color = '#8b5cf6'; // Purple for medium
      } else if (ratio < 0.15) {
        color = '#f43f5e'; // Rose/Red for low values
      }

      // Distribute bars along the X axis
      const startX = -((aggregated.length - 1) * 1.4) / 2;
      const posX = startX + idx * 1.4;

      return {
        id: idx,
        position: [posX, 0, 0],
        height,
        rawVal: item.value,
        label: item.label,
        color,
      };
    });
  }, [aggregated, maxVal]);

  return (
    <div className="relative w-full h-[450px] bg-slate-950 border border-slate-900 rounded-2xl overflow-hidden shadow-inner">
      {/* 3D Instructions watermark */}
      <div className="absolute top-4 left-4 z-10 select-none pointer-events-none">
        <p className="text-xs font-bold text-slate-400">3D Column Chart Mode</p>
        <p className="text-2xs text-slate-600">Left-click + Drag to rotate | Right-click to pan | Scroll to zoom</p>
      </div>

      <Canvas
        camera={{ position: [0, 6, 8], fov: 50 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <color attach="background" args={['#020617']} />
        
        {/* Lights */}
        <ambientLight intensity={0.7} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-5, 8, -5]} intensity={0.8} />

        {/* Orbit Controls */}
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent camera going underground
          minDistance={3}
          maxDistance={20}
        />

        {/* Render columns */}
        {chartBars.map((bar) => (
          <Bar3D
            key={bar.id}
            position={bar.position}
            height={bar.height}
            label={bar.label}
            rawVal={bar.rawVal}
            color={bar.color}
            onHover={(info) => setTooltip(info)}
            onLeave={() => setTooltip(null)}
          />
        ))}

        {/* Ground grid helper */}
        <Grid 
          position={[0, -0.01, 0]}
          args={[20, 20]}
          cellSize={1}
          cellThickness={0.8}
          cellColor="#1e293b"
          sectionSize={5}
          sectionThickness={1.2}
          sectionColor="#334155"
          fadeDistance={18}
        />
      </Canvas>

      {/* Floating Hover HTML Tooltip */}
      {tooltip && (
        <div
          className="absolute z-20 pointer-events-none bg-slate-900/95 border border-slate-800 p-3 rounded-lg shadow-xl text-left"
          style={{
            left: `${tooltip.x - 200}px`,
            top: `${tooltip.y - 120}px`,
          }}
        >
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Group Category</p>
          <p className="text-xs font-bold text-slate-100 mb-1">{tooltip.label}</p>
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Computed Metric</p>
          <p className="text-sm font-extrabold text-emerald-400">{tooltip.value}</p>
        </div>
      )}

      {aggregated.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-slate-500 text-sm">
          Select axis mappings to render 3D bar scene.
        </div>
      )}
    </div>
  );
};

export default ChartRenderer3D;
