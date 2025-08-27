import { motion } from 'framer-motion';
import { Calculator, Brain, Zap, ArrowRight, Sparkles, FunctionSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { MathematicalBackground } from '@/components/math/MathematicalBackground';
import { FloatingMathSymbols } from '@/components/math/MathAnimations';
import { MathIcon } from '@/components/math/MathUIElements';

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <MathIcon type="calculator" size="lg" animated className="text-math-gold" />,
      title: "Solve Complex Problems",
      description: "AI-powered mathematics solving with step-by-step solutions",
      gradient: "from-math-gold/20 to-math-gold/5"
    },
    {
      icon: <MathIcon type="function" size="lg" animated className="text-math-cyan" />,
      title: "Interactive Visualizations", 
      description: "Dynamic graphs and mathematical visualizations",
      gradient: "from-math-cyan/20 to-math-cyan/5"
    },
    {
      icon: <MathIcon type="ai" size="lg" animated className="text-math-emerald" />,
      title: "AI-Powered Learning",
      description: "Personalized mathematical assistance and tutoring",
      gradient: "from-math-emerald/20 to-math-emerald/5"
    }
  ];

  const mathematicalConstants = [
    { symbol: "π", value: "3.14159...", name: "Pi" },
    { symbol: "e", value: "2.71828...", name: "Euler's Number" },
    { symbol: "φ", value: "1.61803...", name: "Golden Ratio" },
    { symbol: "∞", value: "infinity", name: "Infinity" }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      {/* Mathematical Background */}
      <MathematicalBackground />
      <FloatingMathSymbols />
      
      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Logo and Brand */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mb-8"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-math rounded-full blur-3xl opacity-20 scale-150" />
              <div className="relative bg-gradient-primary p-6 rounded-3xl shadow-elegant inline-block">
                <FunctionSquare className="w-16 h-16 text-white" />
              </div>
            </div>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-6xl md:text-7xl font-bold mb-4 bg-gradient-math bg-clip-text text-transparent leading-tight"
          >
            SketchMentor
          </motion.h1>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mb-6"
          >
            <span className="text-2xl md:text-3xl font-semibold text-foreground mb-2 block">
              AI-Powered Mathematical Assistant
            </span>
            <div className="flex items-center justify-center gap-2 text-lg text-muted-foreground">
              <Sparkles className="w-5 h-5 text-math-gold" />
              <span className="font-mono math-formula">∫ f(x)dx = Intelligence</span>
              <Sparkles className="w-5 h-5 text-math-gold" />
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
          >
            Solve complex mathematical problems, generate interactive visualizations, 
            and learn with AI-powered step-by-step guidance.
          </motion.p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="mb-16"
          >
            <Button
              onClick={() => navigate('/chat')}
              size="lg"
              className="bg-gradient-primary hover:shadow-glow text-white px-8 py-6 text-lg rounded-2xl font-semibold group transition-all duration-300 hover:scale-105"
            >
              Start Solving
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + index * 0.1, duration: 0.5 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className="group"
            >
              <Card className={`p-6 glass-math border-0 bg-gradient-to-br ${feature.gradient} hover:shadow-formula transition-all duration-300`}>
                <div className="text-center">
                  <div className="mb-4 flex justify-center">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 group-hover:from-primary/20 group-hover:to-accent/20 transition-colors duration-300">
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Mathematical Constants Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <h2 className="text-2xl font-semibold text-center mb-8 text-foreground">
            Explore Mathematical Constants
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {mathematicalConstants.map((constant, index) => (
              <motion.div
                key={constant.symbol}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.3 + index * 0.1, duration: 0.4 }}
                whileHover={{ scale: 1.05, y: -2 }}
                className="group"
              >
                <Card className="p-4 text-center glass-math border-0 bg-gradient-formula hover:shadow-elegant transition-all duration-300">
                  <div className="text-3xl font-bold text-primary mb-2 math-symbol group-hover:scale-110 transition-transform duration-300">
                    {constant.symbol}
                  </div>
                  <div className="text-sm font-mono text-muted-foreground mb-1">
                    {constant.value}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {constant.name}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        className="absolute bottom-0 left-0 right-0 p-6 text-center text-muted-foreground z-10"
      >
        <div className="flex items-center justify-center gap-2 text-sm">
          <span>Powered by</span>
          <span className="font-semibold text-primary">Advanced AI</span>
          <span>•</span>
          <span className="font-mono math-formula">lim(knowledge → ∞)</span>
        </div>
      </motion.footer>
    </div>
  );
};

export default Index;