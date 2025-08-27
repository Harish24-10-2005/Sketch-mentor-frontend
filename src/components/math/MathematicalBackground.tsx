import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Mathematical particle system for background
function MathematicalParticles() {
  const ref = useRef<THREE.Points>(null);
  
  const particlesPosition = useMemo(() => {
    const positions = new Float32Array(5000 * 3);
    
    for (let i = 0; i < 5000; i++) {
      // Create mathematical patterns - Fibonacci spiral, golden ratio, etc.
      const phi = (1 + Math.sqrt(5)) / 2; // Golden ratio
      const theta = i * 2 * Math.PI / phi;
      const r = Math.sqrt(i) * 0.1;
      
      positions[i * 3] = r * Math.cos(theta) * 3;
      positions[i * 3 + 1] = r * Math.sin(theta) * 3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    
    return positions;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
      ref.current.rotation.y = state.clock.elapsedTime * 0.05;
      
      // Animate particles based on sine waves
      const positions = ref.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 2] = Math.sin(state.clock.elapsedTime * 0.5 + i * 0.01) * 2;
      }
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <Points ref={ref} positions={particlesPosition} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#8b5cf6"
        size={0.05}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.6}
      />
    </Points>
  );
}

// Geometric shapes following mathematical formulas
function GeometricShapes() {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.x = state.clock.elapsedTime * 0.1;
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  // Create icosahedron and other mathematical shapes
  const shapes = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const angle = (i / 20) * Math.PI * 2;
      const radius = 4 + Math.sin(angle * 3) * 1;
      
      return {
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle * 2) * 2,
          Math.sin(angle) * radius
        ] as [number, number, number],
        scale: 0.2 + Math.sin(angle * 5) * 0.1,
        delay: i * 0.1
      };
    });
  }, []);

  return (
    <group ref={groupRef}>
      {shapes.map((shape, index) => (
        <mesh key={index} position={shape.position} scale={shape.scale}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial 
            color="#a855f7" 
            wireframe 
            transparent 
            opacity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

export const MathematicalBackground = () => {
  return (
    <div className="fixed inset-0 -z-10 opacity-20">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={0.8} color="#8b5cf6" />
        <pointLight position={[-10, -10, -10]} intensity={0.6} color="#a855f7" />
        
        <MathematicalParticles />
        <GeometricShapes />
      </Canvas>
    </div>
  );
};