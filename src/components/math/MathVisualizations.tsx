import { motion } from 'framer-motion';
import { Mafs, Coordinates, Plot, Theme } from 'mafs';
import { useState, useEffect } from 'react';

interface InteractiveMathVisualizationProps {
  type: 'function' | 'parametric' | 'polar' | 'vector';
  equation?: string;
  className?: string;
}

export const InteractiveMathVisualization = ({ 
  type, 
  equation,
  className = ""
}: InteractiveMathVisualizationProps) => {
  const [time, setTime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(t => t + 0.05);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const renderVisualization = () => {
    switch (type) {
      case 'function':
        return (
          <Plot.OfX
            y={(x) => Math.sin(x + time) * Math.cos(x * 2)}
            color="#8b5cf6"
            opacity={0.8}
            weight={2}
          />
        );
      
      case 'parametric':
        return (
          <Plot.Parametric
            xy={(t) => [
              Math.cos(t + time) * (1 + 0.5 * Math.sin(5 * t)),
              Math.sin(t + time) * (1 + 0.5 * Math.sin(5 * t))
            ]}
            t={[0, 2 * Math.PI]}
            color="#a855f7"
            opacity={0.8}
            weight={2}
          />
        );
      
      case 'polar':
        return (
          <Plot.Parametric
            xy={(t) => {
              const r = 1 + 0.5 * Math.sin(6 * t + time);
              return [r * Math.cos(t), r * Math.sin(t)];
            }}
            t={[0, 2 * Math.PI]}
            color="#8b5cf6"
            opacity={0.8}
            weight={2}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <motion.div 
      className={`w-full h-64 ${className}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Mafs
        width={400}
        height={256}
        viewBox={{ x: [-3, 3], y: [-2, 2] }}
        preserveAspectRatio={false}
      >
        <Coordinates.Cartesian />
        {renderVisualization()}
      </Mafs>
      
      {equation && (
        <motion.div
          className="mt-2 text-center text-sm font-mono text-muted-foreground"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {equation}
        </motion.div>
      )}
    </motion.div>
  );
};

export const MathematicalGraph = ({ functionType }: { functionType: string }) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  const getFunctionPlot = () => {
    switch (functionType) {
      case 'quadratic':
        return <Plot.OfX y={(x) => x * x} color="#8b5cf6" weight={3} />;
      case 'sine':
        return <Plot.OfX y={(x) => Math.sin(x)} color="#a855f7" weight={3} />;
      case 'exponential':
        return <Plot.OfX y={(x) => Math.exp(x / 2)} color="#8b5cf6" weight={3} />;
      case 'logarithm':
        return <Plot.OfX y={(x) => Math.log(Math.abs(x))} color="#a855f7" weight={3} domain={[-5, 5]} />;
      default:
        return <Plot.OfX y={(x) => x} color="#8b5cf6" weight={3} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: -90 }}
      animate={{ 
        opacity: animate ? 1 : 0,
        rotateY: animate ? 0 : -90 
      }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full h-48 bg-card rounded-lg border shadow-sm overflow-hidden"
      style={{ perspective: '1000px' }}
    >
      <Mafs
        width={400}
        height={192}
        viewBox={{ x: [-5, 5], y: [-3, 3] }}
        preserveAspectRatio={false}
      >
        <Coordinates.Cartesian />
        {getFunctionPlot()}
      </Mafs>
    </motion.div>
  );
};

export const AnimatedEquation = ({ 
  equation, 
  steps 
}: { 
  equation: string;
  steps?: string[];
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (steps && steps.length > 1) {
      const interval = setInterval(() => {
        setCurrentStep(prev => (prev + 1) % steps.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [steps]);

  return (
    <div className="relative min-h-[80px] flex items-center justify-center bg-gradient-chat rounded-lg p-4">
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.9 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="text-center"
      >
        <div className="text-lg font-mono text-primary mb-2">
          {steps ? steps[currentStep] : equation}
        </div>
        {steps && (
          <div className="flex justify-center space-x-1">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                  index === currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};