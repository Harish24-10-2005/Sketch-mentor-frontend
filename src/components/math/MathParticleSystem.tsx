import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  symbol: string;
  color: string;
  size: number;
  opacity: number;
}

export const MathParticleSystem = () => {
  const [particles, setParticles] = useState<Particle[]>([]);

  const mathSymbols = ['∫', '∑', '∂', '∇', '∞', 'π', 'e', 'φ', '√', '±', '≈', '≠', '≤', '≥', '∈', '∉', '∪', '∩', '⊂', '⊃'];
  const colors = ['rgb(99 102 241)', 'rgb(168 85 247)', 'rgb(6 182 212)', 'rgb(245 158 11)', 'rgb(16 185 129)', 'rgb(244 63 94)'];

  useEffect(() => {
    const createParticle = (id: number): Particle => ({
      id,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      symbol: mathSymbols[Math.floor(Math.random() * mathSymbols.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 20 + 10,
      opacity: Math.random() * 0.3 + 0.1
    });

    const initialParticles = Array.from({ length: 30 }, (_, i) => createParticle(i));
    setParticles(initialParticles);

    const animationFrame = () => {
      setParticles(prev => 
        prev.map(particle => ({
          ...particle,
          x: (particle.x + particle.vx + window.innerWidth) % window.innerWidth,
          y: (particle.y + particle.vy + window.innerHeight) % window.innerHeight,
        }))
      );
    };

    const interval = setInterval(animationFrame, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map(particle => (
        <motion.div
          key={particle.id}
          className="absolute font-bold select-none math-symbol"
          style={{
            left: particle.x,
            top: particle.y,
            color: particle.color,
            fontSize: particle.size,
            opacity: particle.opacity,
          }}
          animate={{
            rotate: [0, 360],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            rotate: { duration: 20 + Math.random() * 10, repeat: Infinity, ease: "linear" },
            scale: { duration: 3 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" }
          }}
        >
          {particle.symbol}
        </motion.div>
      ))}
    </div>
  );
};

export const MathematicalGrid = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-20">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <pattern 
            id="math-grid" 
            x="0" 
            y="0" 
            width="10" 
            height="10" 
            patternUnits="userSpaceOnUse"
          >
            <path 
              d="M 10 0 L 0 0 0 10" 
              fill="none" 
              stroke="rgb(99 102 241)" 
              strokeWidth="0.5"
              opacity="0.3"
            />
          </pattern>
          <pattern 
            id="math-dots" 
            x="0" 
            y="0" 
            width="5" 
            height="5" 
            patternUnits="userSpaceOnUse"
          >
            <circle 
              cx="2.5" 
              cy="2.5" 
              r="0.5" 
              fill="rgb(168 85 247)" 
              opacity="0.2"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#math-grid)" />
        <rect width="100%" height="100%" fill="url(#math-dots)" />
      </svg>
    </div>
  );
};

export const EquationTrail = () => {
  const [trails, setTrails] = useState<Array<{id: number, x: number, y: number, equation: string}>>([]);

  const equations = [
    'E = mc²',
    'F = ma', 
    'a² + b² = c²',
    '∫f(x)dx',
    'lim(x→0)',
    'Σn=1∞',
    '∂f/∂x',
    '∇·F = 0'
  ];

  useEffect(() => {
    const createTrail = () => {
      const newTrail = {
        id: Date.now(),
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        equation: equations[Math.floor(Math.random() * equations.length)]
      };
      
      setTrails(prev => [...prev.slice(-5), newTrail]);
    };

    const interval = setInterval(createTrail, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {trails.map(trail => (
        <motion.div
          key={trail.id}
          className="absolute text-sm font-mono text-primary/30 select-none math-formula"
          style={{ left: trail.x, top: trail.y }}
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ 
            opacity: [0, 0.6, 0], 
            scale: [0.5, 1, 0.8],
            y: [20, 0, -40]
          }}
          transition={{ duration: 4, ease: "easeOut" }}
        >
          {trail.equation}
        </motion.div>
      ))}
    </div>
  );
};