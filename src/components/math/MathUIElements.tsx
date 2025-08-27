import { motion } from 'framer-motion';
import { Calculator, FunctionSquare, Zap, Brain, BookOpen, PieChart } from 'lucide-react';

interface MathIconProps {
  type: 'calculator' | 'function' | 'analysis' | 'ai' | 'theory' | 'statistics';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

export const MathIcon = ({ 
  type, 
  size = 'md', 
  animated = false,
  className = ""
}: MathIconProps) => {
  const icons = {
    calculator: Calculator,
    function: FunctionSquare,
    analysis: Zap,
    ai: Brain,
    theory: BookOpen,
    statistics: PieChart
  };

  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const Icon = icons[type];

  const iconElement = (
    <Icon className={`${sizes[size]} ${className}`} />
  );

  if (!animated) return iconElement;

  return (
    <motion.div
      whileHover={{ 
        scale: 1.1,
        rotate: [0, -5, 5, 0],
        transition: { duration: 0.3 }
      }}
      whileTap={{ scale: 0.95 }}
      className="inline-block cursor-pointer"
    >
      {iconElement}
    </motion.div>
  );
};

export const MathematicalBadge = ({ 
  command, 
  description,
  icon 
}: { 
  command: string;
  description: string;
  icon: React.ReactNode;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ 
        scale: 1.05,
        y: -2,
        transition: { duration: 0.2 }
      }}
      className="group relative"
    >
      <div className="absolute inset-0 bg-gradient-primary rounded-lg blur-sm opacity-0 group-hover:opacity-30 transition-opacity duration-300" />
      
      <div className="relative bg-card border border-border rounded-lg p-4 shadow-chat hover:shadow-elegant transition-all duration-300">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0 w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center shadow-sm">
            {icon}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <code className="text-sm font-mono font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                {command}
              </code>
              <motion.div
                className="w-2 h-2 bg-primary rounded-full opacity-0 group-hover:opacity-100"
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {description}
            </p>
          </div>
        </div>
        
        {/* Mathematical decoration */}
        <div className="absolute top-2 right-2 opacity-10 text-primary text-xs font-mono">
          ∫∂∇
        </div>
      </div>
    </motion.div>
  );
};

export const MathematicalCard = ({ 
  title,
  content,
  equation,
  children 
}: {
  title: string;
  content?: string;
  equation?: string;
  children?: React.ReactNode;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: -15 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ 
        duration: 0.6,
        ease: "easeOut",
        type: "spring",
        stiffness: 100
      }}
      whileHover={{ 
        y: -5,
        rotateX: 5,
        transition: { duration: 0.2 }
      }}
      className="group relative"
      style={{ 
        transformStyle: 'preserve-3d',
        perspective: '1000px'
      }}
    >
      {/* Glow effect */}
      <div className="absolute -inset-1 bg-gradient-primary rounded-xl blur-sm opacity-0 group-hover:opacity-30 transition-all duration-500" />
      
      {/* Main card */}
      <div className="relative bg-card border border-border rounded-xl p-6 shadow-chat hover:shadow-elegant transition-all duration-300 backdrop-blur-sm">
        {/* Mathematical pattern overlay */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="math-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="10" cy="10" r="1" fill="currentColor" />
                <path d="M 5 5 Q 10 0 15 5 Q 10 10 5 5" stroke="currentColor" strokeWidth="0.5" fill="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#math-pattern)" className="text-primary" />
          </svg>
        </div>
        
        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <motion.div
              className="text-primary/40 text-sm font-mono"
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              ƒ(x)
            </motion.div>
          </div>
          
          {equation && (
            <motion.div
              className="mb-4 p-3 bg-gradient-chat rounded-lg border"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <code className="text-sm font-mono text-primary">
                {equation}
              </code>
            </motion.div>
          )}
          
          {content && (
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              {content}
            </p>
          )}
          
          {children}
        </div>
        
        {/* Corner decoration */}
        <div className="absolute bottom-3 right-3 text-primary/20 text-xs">
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="inline-block"
          >
            ⟲
          </motion.span>
        </div>
      </div>
    </motion.div>
  );
};