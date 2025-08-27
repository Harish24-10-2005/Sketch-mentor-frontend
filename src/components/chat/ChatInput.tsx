import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Command } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const COMMANDS = [
  { name: '@video', description: 'Generate a video visualization' },
  { name: '@visual', description: 'Create interactive p5.js visualization' },
  { name: '@code', description: 'Get coding assistance' },
  { name: '@notes', description: 'Generate notes from image' },
  { name: '@canvas', description: 'Analyze image content' }
];

export const ChatInput = ({ onSendMessage, isLoading, disabled }: ChatInputProps) => {
  const [input, setInput] = useState('');
  const [showCommands, setShowCommands] = useState(false);
  const [selectedCommand, setSelectedCommand] = useState(-1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const filteredCommands = COMMANDS.filter(cmd =>
    cmd.name.toLowerCase().includes(input.toLowerCase()) && input.startsWith('@')
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showCommands && filteredCommands.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedCommand(prev => 
            prev < filteredCommands.length - 1 ? prev + 1 : 0
          );
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedCommand(prev => 
            prev > 0 ? prev - 1 : filteredCommands.length - 1
          );
        } else if (e.key === 'Tab' || e.key === 'Enter') {
          if (selectedCommand >= 0) {
            e.preventDefault();
            const command = filteredCommands[selectedCommand];
            setInput(command.name + ' ');
            setShowCommands(false);
            setSelectedCommand(-1);
            textareaRef.current?.focus();
          }
        } else if (e.key === 'Escape') {
          setShowCommands(false);
          setSelectedCommand(-1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCommands, filteredCommands, selectedCommand]);

  const handleInputChange = (value: string) => {
    setInput(value);
    
    if (value.startsWith('@') && !value.includes(' ')) {
      setShowCommands(true);
      setSelectedCommand(0);
    } else {
      setShowCommands(false);
      setSelectedCommand(-1);
    }
  };

  const handleSubmit = () => {
    if (!input.trim() || isLoading || disabled) return;
    
    onSendMessage(input.trim());
    setInput('');
    setShowCommands(false);
    setSelectedCommand(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!showCommands) {
        handleSubmit();
      }
    }
  };

  const detectCommand = (text: string) => {
    if (text.startsWith('@video ')) return 'video';
    if (text.startsWith('@visual ')) return 'visual';
    if (text.startsWith('@code ')) return 'code';
    if (text.startsWith('@notes ')) return 'notes';
    if (text.startsWith('@canvas ')) return 'canvas';
    return null;
  };

  const currentCommand = detectCommand(input);

  return (
    <div className="relative">
      {/* Command Suggestions */}
      <AnimatePresence>
        {showCommands && filteredCommands.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-2 left-0 right-0"
          >
            <Card className="p-2 bg-popover border shadow-lg">
              <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                <Command className="w-3 h-3" />
                Commands
              </div>
              <div className="space-y-1">
                {filteredCommands.map((command, index) => (
                  <motion.div
                    key={command.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={cn(
                      "flex items-center justify-between p-2 rounded cursor-pointer transition-colors",
                      selectedCommand === index
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-muted"
                    )}
                    onClick={() => {
                      setInput(command.name + ' ');
                      setShowCommands(false);
                      textareaRef.current?.focus();
                    }}
                  >
                    <div>
                      <div className="font-medium text-sm">{command.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {command.description}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <Card className="p-4 bg-chat-input border-chat-input-border shadow-chat">
        {/* Current Command Badge */}
        <AnimatePresence>
          {currentCommand && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{ duration: 0.2 }}
              className="mb-3"
            >
              <Badge variant="secondary" className="bg-primary text-primary-foreground">
                Active: @{currentCommand}
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-3">
          <div className="flex-1">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything or use @ commands..."
              className="border-0 resize-none focus-visible:ring-0 bg-transparent text-foreground placeholder:text-muted-foreground"
              rows={1}
              style={{ minHeight: '44px', maxHeight: '120px' }}
              disabled={disabled}
            />
          </div>
          
          <Button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading || disabled}
            size="sm"
            className={cn(
              "px-4 bg-gradient-primary hover:opacity-90 transition-all duration-200",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Help Text */}
        <div className="mt-2 text-xs text-muted-foreground">
          Type @ to see commands • Enter to send • Shift+Enter for new line
        </div>
      </Card>
    </div>
  );
};