import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export const MathematicalLoader = () => {
  const equations = [
    "f(x) = ∫ e^x dx",
    "∑(n=1→∞) 1/n²",
    "∇²φ = 0",
    "e^(iπ) + 1 = 0",
    "∂u/∂t = ∇²u"
  ];

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      {/* Animated geometric loader */}
      <div className="relative w-16 h-16">
        {/* Outer ring - representing infinity */}
        <motion.div
          className="absolute inset-0 border-2 border-primary/30 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Inner geometric shapes */}
        <motion.div
          className="absolute inset-2 border-2 border-primary/60"
          style={{ 
            clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' 
          }}
          animate={{ rotate: -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
        
        <motion.div
          className="absolute inset-4 bg-primary/40 rounded-full"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.4, 0.8, 0.4]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>

      {/* Mathematical equation cycling */}
      <div className="h-8 flex items-center">
        <motion.div
          key={Math.random()}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-mono text-primary"
        >
          Computing mathematical solution...
        </motion.div>
      </div>

      {/* Progress visualization */}
      <div className="w-32 h-1 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-primary rounded-full"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>
    </div>
  );
};

export const TypingIndicator = () => {
  return (
    <div className="flex items-center space-x-2 text-muted-foreground">
      <div className="relative">
        {/* Mathematical thinking animation */}
        <motion.div
          className="w-8 h-8 border-2 border-primary/30 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
        
        <motion.div
          className="absolute inset-1 bg-primary/20 rounded-full"
          animate={{ 
            scale: [1, 0.8, 1],
            opacity: [0.2, 0.6, 0.2]
          }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>
      
      <div className="flex space-x-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-primary rounded-full"
            animate={{ 
              y: [0, -8, 0],
              opacity: [0.3, 1, 0.3]
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
      
      <span className="text-sm">AI is thinking...</span>
    </div>
  );
};

export const MathematicalProgress = ({ progress }: { progress: number }) => {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-24 h-24">
      {/* Background circle */}
      <svg className="absolute inset-0 transform -rotate-90 w-24 h-24">
        <circle
          cx="48"
          cy="48"
          r="45"
          stroke="rgb(var(--muted))"
          strokeWidth="3"
          fill="none"
        />
        
        {/* Progress circle */}
        <motion.circle
          cx="48"
          cy="48"
          r="45"
          stroke="url(#gradient)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
        
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            className="text-lg font-bold text-primary"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {Math.round(progress)}%
          </motion.div>
          <div className="text-xs text-muted-foreground">solving</div>
        </div>
      </div>
    </div>
  );
};