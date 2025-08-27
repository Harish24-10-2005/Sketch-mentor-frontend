import { motion } from 'framer-motion';
import { User, Bot, Copy, CheckCheck, ExternalLink, Download, Link as LinkIcon, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChatMessage as ChatMessageType, apiService } from '@/lib/api';
import { MathematicalGraph, AnimatedEquation } from '@/components/math/MathVisualizations';
import { TypingIndicator } from '@/components/math/MathLoaders';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: ChatMessageType;
  isLast?: boolean;
}

export const ChatMessage = ({ message, isLast }: ChatMessageProps) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  // Compute backend origin from stored API base (strips trailing path like /math)
  const backendOrigin = (() => {
    try {
      const base = apiService.getSettings().baseUrl; // e.g. http://localhost:8000/math
      const u = new URL(base);
      return u.origin;
    } catch {
      return window.location.origin;
    }
  })();

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const detectCodeBlocks = (content: string) => {
    const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.substring(lastIndex, match.index)
        });
      }

      // Add code block
      parts.push({
        type: 'code',
        language: match[1] || 'text',
        content: match[2].trim()
      });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.substring(lastIndex)
      });
    }

    return parts.length > 0 ? parts : [{ type: 'text', content }];
  };

  const detectMathEquations = (content: string) => {
    // Detect mathematical equations for enhanced display
    const mathPatterns = [
      /f\(x\)\s*=\s*[^,\n]+/g,
      /∫[^,\n]+dx/g,
      /∑[^,\n]+/g,
      /lim[^,\n]+/g,
      /\d+x\^\d+/g,
      /sin\(|cos\(|tan\(/g,
      /log\(|ln\(/g
    ];
    
    return mathPatterns.some(pattern => pattern.test(content));
  };

  const renderContent = () => {
    if (message.isLoading) {
      return <TypingIndicator />;
    }

    // If this is a video or graph JSON payload, suppress raw JSON text (rich component rendered separately)
    let isVideoJson = false;
  let isGraphJson = false; // includes visual image responses
    try {
      const parsed = JSON.parse(message.content);
      if (parsed && parsed.video_path) {
        isVideoJson = true;
      } else if (parsed && parsed.image_path) {
        isGraphJson = true; // either @graph or visual equation auto-image
      }
    } catch {/* ignore */}

    if (isVideoJson || isGraphJson) {
      return null; // video UI handled below
    }

    const parts = detectCodeBlocks(message.content);
    const hasMath = detectMathEquations(message.content);

    return (
      <div className={hasMath ? "space-y-4" : ""}>
        {/* Math-enhanced content rendering */}
        {parts.map((part, index) => {
          if (part.type === 'code') {
            return (
              <motion.div 
                key={index} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="my-4 first:mt-0 last:mb-0"
              >
                <div className="flex items-center justify-between bg-muted px-3 py-2 rounded-t-lg border-b">
                  <Badge variant="secondary" className="text-xs bg-primary text-primary-foreground">
                    {part.language}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(part.content)}
                    className="h-6 px-2 text-xs hover:bg-primary/10"
                  >
                    {copied ? (
                      <CheckCheck className="w-3 h-3 text-green-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <SyntaxHighlighter
                    language={part.language}
                    style={isUser ? vs : vscDarkPlus}
                    customStyle={{
                      margin: 0,
                      borderRadius: '0 0 0.5rem 0.5rem',
                      fontSize: '0.875rem',
                      background: isUser ? '#f8fafc' : '#1e293b'
                    }}
                  >
                    {part.content}
                  </SyntaxHighlighter>
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div 
              key={index} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`whitespace-pre-wrap ${hasMath ? 'font-mono text-sm' : ''}`}
            >
              {part.content}
            </motion.div>
          );
        })}
        
        {/* Enhanced math visualization for specific commands */}
        {message.command === 'visual' && renderMathVisualization()}
      </div>
    );
  };

  const renderMathVisualization = () => {
    // Enhanced visualization for math-related responses
    if (message.content.includes('function') || message.content.includes('f(x)')) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4"
        >
          <MathematicalGraph functionType="sine" />
        </motion.div>
      );
    }
    
    // Detect equation steps for animated display
    const steps = message.content.match(/^[\d\w\s\+\-\*\/\^\(\)=]+$/gm);
    if (steps && steps.length > 1) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-4"
        >
          <AnimatedEquation 
            equation={steps[0]} 
            steps={steps.slice(0, 4)} // Limit to 4 steps
          />
        </motion.div>
      );
    }
    
    return null;
  };

  const renderVideoPlayer = () => {
    try {
      const parsed = JSON.parse(message.content);
      if (!parsed?.video_path) return null;

  const videoUrl: string = parsed.video_path.startsWith('http') ? parsed.video_path : `${backendOrigin}${parsed.video_path}`;
      const status: string | undefined = parsed.status;
      const placeholder: boolean = !!parsed.placeholder;
      const note: string | undefined = parsed.note;

      const handleOpen = () => window.open(videoUrl, '_blank');
      const handleCopy = async () => {
        try { await navigator.clipboard.writeText(videoUrl); setCopied(true); setTimeout(()=>setCopied(false), 2000);} catch {}
      };
      const handleDownload = () => {
        const a = document.createElement('a');
        a.href = videoUrl;
        a.download = videoUrl.split('/').pop() || 'video.mp4';
        document.body.appendChild(a);
        a.click();
        a.remove();
      };

      return (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-4 space-y-3"
        >
          <div className="relative w-full max-w-2xl rounded-xl overflow-hidden border border-border/30 bg-black shadow-elegant group/video">
            {/* 16:9 container */}
            <div className="w-full relative" style={{ aspectRatio: '16 / 9' }}>
              <video
                controls
                className="absolute inset-0 h-full w-full object-contain bg-black"
                src={videoUrl}
              />
              <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                <Badge className="bg-primary text-primary-foreground shadow">Video</Badge>
                {status && <Badge variant="secondary" className="bg-muted/70 backdrop-blur text-xs">{status}</Badge>}
                {placeholder && <Badge variant="outline" className="border-yellow-400/40 text-yellow-400 bg-yellow-400/10">Placeholder</Badge>}
              </div>
              {placeholder && (
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent,rgba(0,0,0,0.6))]" />
              )}
            </div>
            {/* Controls overlay appears on hover */}
            <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover/video:opacity-100 transition-opacity flex items-center justify-end gap-2">
              <Button size="sm" variant="secondary" onClick={handleOpen} className="h-7 px-2 text-xs gap-1"><ExternalLink className="w-3 h-3"/>Open</Button>
              <Button size="sm" variant="secondary" onClick={handleDownload} className="h-7 px-2 text-xs gap-1"><Download className="w-3 h-3"/>Save</Button>
              <Button size="sm" variant="secondary" onClick={handleCopy} className="h-7 px-2 text-xs gap-1"><LinkIcon className="w-3 h-3"/>{copied? 'Copied':'URL'}</Button>
            </div>
          </div>
          {note && (
            <div className="text-xs text-muted-foreground bg-muted/30 rounded-md px-3 py-2 border border-border/40 max-w-2xl">
              {note}
            </div>
          )}
        </motion.div>
      );
    } catch { return null; }
  };

  const renderGraphImage = () => {
    try {
      const parsed = JSON.parse(message.content);
      if (!parsed?.image_path) return null;
  const imgUrl = parsed.image_path.startsWith('http') ? parsed.image_path : `${backendOrigin}${parsed.image_path}`;
      const source = parsed.source || (parsed.image_path.includes('graphs') ? 'local' : undefined);
      const status = parsed.status;
      const modelText: string | undefined = parsed.text;
      const modelName: string | undefined = parsed.model;
      return (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-4 max-w-xl"
        >
          <div className="rounded-lg overflow-hidden border border-border/40 bg-muted/30 backdrop-blur relative">
            {source && (
              <div className="absolute top-2 left-2">
                <Badge variant="secondary" className="text-[10px] px-2 py-0.5 uppercase tracking-wide">{source}</Badge>
              </div>
            )}
            {status && status !== 'success' && (
              <div className="absolute top-2 right-2">
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-yellow-500/40 text-yellow-600 dark:text-yellow-400 bg-yellow-500/10">
                  {status.replace(/_/g,' ')}
                </Badge>
              </div>
            )}
            <img src={imgUrl} alt="Generated graph" className="w-full h-auto object-contain" />
          </div>
          {(modelText || modelName) && (
            <div className="mt-2 text-xs text-muted-foreground space-y-1">
              {modelName && <div className="font-mono uppercase tracking-wide opacity-80">Model: {modelName}</div>}
              {modelText && <div className="leading-snug whitespace-pre-wrap bg-muted/40 p-2 rounded border border-border/30">{modelText}</div>}
            </div>
          )}
        </motion.div>
      );
    } catch { return null; }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.4,
        ease: [0.23, 1, 0.32, 1], // Custom easing for smooth entry
        delay: isLast ? 0.1 : 0
      }}
      className={cn(
        "flex gap-4 group relative",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {/* Mathematical decoration for assistant messages */}
      {!isUser && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex-shrink-0 relative"
        >
          <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-glow">
            <Bot className="w-5 h-5 text-white" />
          </div>
          {/* Mathematical particles around bot icon */}
          <div className="absolute -inset-1 opacity-30">
            {['∫', '∂', 'π'].map((symbol, i) => (
              <motion.span
                key={symbol}
                className="absolute text-xs text-primary font-bold"
                style={{
                  top: `${Math.sin(i * 2) * 20 + 10}px`,
                  left: `${Math.cos(i * 2) * 20 + 10}px`
                }}
                animate={{ 
                  rotate: 360,
                  scale: [0.8, 1.2, 0.8]
                }}
                transition={{
                  rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, delay: i * 0.5 }
                }}
              >
                {symbol}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div
        className={cn(
          "max-w-[85%] min-w-[100px]",
          isUser ? "order-1" : "order-2"
        )}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      >
        <Card
          className={cn(
            "p-5 shadow-chat border-0 relative overflow-hidden",
            isUser
              ? "bg-gradient-primary text-white ml-auto shadow-glow"
              : "bg-card/80 backdrop-blur-sm text-card-foreground border border-border/20"
          )}
        >
          {/* Mathematical pattern overlay for assistant messages */}
          {!isUser && (
            <div className="absolute inset-0 opacity-5">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <pattern id="math-bg" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="10" cy="10" r="1" fill="currentColor" />
                  <path d="M 5 15 Q 10 5 15 15" stroke="currentColor" strokeWidth="0.5" fill="none" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#math-bg)" className="text-primary" />
              </svg>
            </div>
          )}

          {/* Command Badge with enhanced styling */}
          {message.command && message.command !== 'general' && (
            <motion.div
              initial={{ scale: 0, y: -10 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="absolute -top-3 -left-3"
            >
              <Badge 
                className="bg-primary text-primary-foreground shadow-md border-2 border-background px-3 py-1"
              >
                <span className="text-xs font-mono font-bold">@{message.command}</span>
              </Badge>
            </motion.div>
          )}

          <div className="prose prose-sm max-w-none relative z-10">
            {renderContent()}
            {renderVideoPlayer()}
            {renderGraphImage()}
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className={cn(
              "text-xs mt-3 opacity-0 group-hover:opacity-70 transition-opacity duration-300",
              isUser ? "text-white/70" : "text-muted-foreground"
            )}
          >
            {message.timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </motion.div>
        </Card>
      </motion.div>

      {isUser && (
        <motion.div
          initial={{ scale: 0, rotate: 180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex-shrink-0 order-2"
        >
          <div className="w-10 h-10 bg-gradient-to-br from-muted to-muted/60 rounded-xl flex items-center justify-center shadow-md">
            <User className="w-5 h-5 text-muted-foreground" />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};