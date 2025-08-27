import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface MathEquationAnimatorProps {
  equations: string[];
  duration?: number;
  className?: string;
}

export const MathEquationAnimator = ({ 
  equations, 
  duration = 4000, 
  className = "" 
}: MathEquationAnimatorProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % equations.length);
    }, duration);

    return () => clearInterval(interval);
  }, [equations.length, duration]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {equations.map((equation, index) => (
        <motion.div
          key={equation}
          initial={{ opacity: 0, y: 20, rotateX: 90 }}
          animate={{
            opacity: index === currentIndex ? 1 : 0,
            y: index === currentIndex ? 0 : 20,
            rotateX: index === currentIndex ? 0 : 90
          }}
          transition={{
            duration: 0.8,
            ease: "easeInOut",
            type: "spring",
            stiffness: 100
          }}
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            perspective: '1000px'
          }}
        >
          <span className="text-2xl font-mono text-primary/60 bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            {equation}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

export const FloatingMathSymbols = () => {
  const symbols = ['∫', '∑', '∂', '∇', 'π', 'φ', 'θ', 'λ', '∞', '√', '±', '≈'];
  
  return (
    <div className="fixed inset-0 pointer-events-none -z-10">
      {symbols.map((symbol, index) => (
        <motion.div
          key={`${symbol}-${index}`}
          initial={{
            x: Math.random() * window.innerWidth,
            y: window.innerHeight + 100,
            rotate: Math.random() * 360,
            opacity: 0
          }}
          animate={{
            y: -100,
            rotate: Math.random() * 360 + 360,
            opacity: [0, 0.3, 0.6, 0.3, 0]
          }}
          transition={{
            duration: 15 + Math.random() * 10,
            repeat: Infinity,
            delay: Math.random() * 20,
            ease: "linear"
          }}
          className="absolute text-primary/20 text-4xl font-bold select-none"
          style={{
            fontSize: `${20 + Math.random() * 40}px`
          }}
        >
          {symbol}
        </motion.div>
      ))}
    </div>
  );
};

export const GeometricPattern = ({ className = "" }: { className?: string }) => {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <svg 
        className="absolute inset-0 w-full h-full opacity-10" 
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern 
            id="mathematical-grid" 
            x="0" 
            y="0" 
            width="20" 
            height="20" 
            patternUnits="userSpaceOnUse"
          >
            <circle cx="10" cy="10" r="1" fill="currentColor" />
            <path 
              d="M 0 10 Q 10 0 20 10 Q 10 20 0 10" 
              stroke="currentColor" 
              strokeWidth="0.5" 
              fill="none" 
            />
          </pattern>
          
          <pattern 
            id="fibonacci-spiral" 
            x="0" 
            y="0" 
            width="40" 
            height="40" 
            patternUnits="userSpaceOnUse"
          >
            <path 
              d="M 20 20 Q 20 0 40 20 Q 20 40 0 20 Q 20 0 20 20" 
              stroke="currentColor" 
              strokeWidth="0.3" 
              fill="none" 
              opacity="0.6"
            />
          </pattern>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#mathematical-grid)" />
        <rect width="100%" height="100%" fill="url(#fibonacci-spiral)" />
        
        {/* Golden ratio rectangles */}
        <g className="text-primary">
          <rect x="10" y="10" width="34" height="21" fill="none" stroke="currentColor" strokeWidth="0.2" opacity="0.3" />
          <rect x="23" y="10" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="0.2" opacity="0.4" />
          <rect x="23" y="18" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="0.2" opacity="0.5" />
        </g>
      </svg>
    </div>
  );
};