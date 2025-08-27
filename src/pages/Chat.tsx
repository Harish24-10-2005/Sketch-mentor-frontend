import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatInput } from '@/components/chat/ChatInput';
import { SettingsModal } from '@/components/settings/SettingsModal';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Sparkles } from 'lucide-react';
import { MathematicalBackground } from '@/components/math/MathematicalBackground';
import { FloatingMathSymbols, MathEquationAnimator } from '@/components/math/MathAnimations';
import { MathematicalBadge } from '@/components/math/MathUIElements';
import { MathParticleSystem, EquationTrail } from '@/components/math/MathParticleSystem';
import { Chat as ChatType, ChatMessage as ChatMessageType, apiService } from '@/lib/api';
import { chatStorage } from '@/lib/chat-storage';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export const Chat = () => {
  const [chats, setChats] = useState<ChatType[]>([]);
  const [currentChat, setCurrentChat] = useState<ChatType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Load chats on mount
  useEffect(() => {
    const loadedChats = chatStorage.loadChats();
    setChats(loadedChats);

    const currentChatId = chatStorage.getCurrentChatId();
    if (currentChatId) {
      const chat = loadedChats.find(c => c.id === currentChatId);
      if (chat) {
        setCurrentChat(chat);
      }
    }
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [currentChat?.messages]);

  const handleNewChat = () => {
    const newChat = chatStorage.createChat();
    setChats(prev => [newChat, ...prev]);
    setCurrentChat(newChat);
  };

  const handleSelectChat = (chatId: string) => {
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      setCurrentChat(chat);
      chatStorage.setCurrentChatId(chatId);
    }
  };

  const handleDeleteChat = (chatId: string) => {
    chatStorage.deleteChat(chatId);
    setChats(prev => prev.filter(c => c.id !== chatId));
    
    if (currentChat?.id === chatId) {
      setCurrentChat(null);
    }

    toast({
      title: "Chat deleted",
      description: "The chat has been permanently deleted.",
    });
  };

  const generateMessageId = () => {
    return `msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    // Create or ensure we have a current chat
    let chatToUse = currentChat;
    if (!chatToUse) {
      chatToUse = chatStorage.createChat();
      setChats(prev => [chatToUse!, ...prev]);
      setCurrentChat(chatToUse);
    }

    const userMessage: ChatMessageType = {
      id: generateMessageId(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
      command: apiService.parseCommand(content).command
    };

    // Add user message
    chatStorage.addMessage(chatToUse.id, userMessage);
    
    // Create loading assistant message
    const assistantMessageId = generateMessageId();
    const loadingMessage: ChatMessageType = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true
    };

    chatStorage.addMessage(chatToUse.id, loadingMessage);

    // Update local state
    const updatedChat = chatStorage.getChat(chatToUse.id);
    if (updatedChat) {
      setCurrentChat(updatedChat);
      setChats(prev => prev.map(c => c.id === chatToUse!.id ? updatedChat : c));
    }

    setIsLoading(true);

    try {
      const response = await apiService.sendMessage(content);
      const commandUsed = apiService.parseCommand(content).command;

      let responseContent = '';
      const data = response.data || {};

      switch (commandUsed) {
        case 'video':
          if (data.video_path) {
            // Preserve any extra metadata like placeholder, note
            const payload: any = {
              video_path: data.video_path,
              status: data.status
            };
            if (data.placeholder) payload.placeholder = data.placeholder;
            if (data.note) payload.note = data.note;
            responseContent = JSON.stringify(payload);
          } else {
            responseContent = JSON.stringify(data, null, 2);
          }
          break;
        case 'visual': {
          const code = (data.code || data.response || '').toString();
          // Handle Gemini image rate limiting / errors gracefully
          if (data.status === 'rate_limited' || data.status === 'rate_limited_local') {
            const secs = data.retry_after ? Number(data.retry_after) : 30;
            // Persist a local cooldown to avoid hammering the endpoint
            try {
              const until = Date.now() + secs * 1000;
              localStorage.setItem('gm_rate_limit_until', until.toString());
            } catch {/* ignore storage errors */}
            const metricsInfo = data.metrics && Array.isArray(data.metrics) && data.metrics.length
              ? `\nMetrics: ${data.metrics.map((m:string)=>m.split('.').slice(-1)[0]).join(', ')}`
              : '';
            const modelInfo = data.model ? ` (model: ${data.model})` : '';
            responseContent = `Gemini image generation is rate limited${modelInfo}. Retry in ~${secs}s.${metricsInfo}`;
            break;
          }
          if (data.status === 'error' && data.error) {
            responseContent = `Visual generation error: ${data.error}`;
            break;
          }
          if (data.image_path) {
            responseContent = JSON.stringify({ image_path: data.image_path, status: data.status || 'success' });
            break;
          }
          const fenced = code.trim().startsWith('```')
            ? code
            : `\n\n\u0060\u0060\u0060javascript\n${code}\n// Copy & paste into a p5.js editor to run.\n\u0060\u0060\u0060`;
          responseContent = fenced;
          break; }
        case 'code': {
          const code = (data.code || data.response || '').toString();
          const fenced = code.trim().startsWith('```')
            ? code
            : `\n\n\u0060\u0060\u0060text\n${code}\n\u0060\u0060\u0060`;
          responseContent = fenced;
          break; }
        case 'notes': {
          // Notes agent returns a status string
          if (data.status) {
            responseContent = `Notes Generation Result:\n${data.status}`;
            if (data.image_used) responseContent += `\n(Image: ${data.image_used})`;
          } else {
            responseContent = JSON.stringify(data, null, 2);
          }
          break; }
        case 'canvas': {
          const canvasResp = (data.code || data.response || '').toString();
          const fenced = canvasResp.trim().startsWith('```')
            ? canvasResp
            : `\n\n\u0060\u0060\u0060text\n${canvasResp}\n\u0060\u0060\u0060`;
          responseContent = `Canvas Analysis${data.image_used ? ` (Image: ${data.image_used})` : ''}:\n${fenced}`;
          break; }
        case 'graph': {
          if (data.image_path) {
            // Store as JSON so ChatMessage can later be extended to detect image_path
            responseContent = JSON.stringify({ image_path: data.image_path, status: data.status || 'success' });
          } else {
            responseContent = data.error ? `Graph generation failed: ${data.error}` : JSON.stringify(data, null, 2);
          }
          break; }
        case 'general':
        default:
          responseContent = data.response || data.code || JSON.stringify(data, null, 2) || 'Empty response';
      }

      chatStorage.updateMessage(chatToUse.id, assistantMessageId, {
        content: responseContent,
        isLoading: false,
        command: commandUsed
      });

    } catch (error: any) {
      console.error('Error sending message:', error);
      
      let errorMessage = 'Sorry, I encountered an error. Please check your API settings.';
      if (error.response?.status === 404) {
        errorMessage = 'API endpoint not found. Please check your base URL in settings.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Authentication failed. Please check your API key in settings.';
      } else if (error.code === 'ECONNREFUSED') {
        errorMessage = 'Cannot connect to the API. Please ensure the backend is running.';
      }

      chatStorage.updateMessage(chatToUse.id, assistantMessageId, {
        content: errorMessage,
        isLoading: false
      });

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      
      // Refresh current chat
      const refreshedChat = chatStorage.getChat(chatToUse.id);
      if (refreshedChat) {
        setCurrentChat(refreshedChat);
        setChats(prev => prev.map(c => c.id === chatToUse!.id ? refreshedChat : c));
      }
    }
  };

  const EmptyState = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="flex-1 flex items-center justify-center p-8"
    >
      <div className="text-center max-w-md">
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-20 h-20 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-glow"
        >
          <Sparkles className="w-10 h-10 text-white" />
        </motion.div>
        
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-bold mb-4"
        >
          <MathEquationAnimator 
            equations={[
              "Welcome to SketchMentor",
              "f(x) = AI × Math",
              "∫ Learning dx",
              "∑ Knowledge"
            ]}
            duration={3000}
            className="h-12"
          />
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-muted-foreground mb-8"
        >
          Your AI-powered assistant for mathematics, programming, and visualizations. 
          Start a conversation or use @ commands for specialized features.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-2 gap-3 text-sm"
        >
          <div className="text-left space-y-2">
            <div className="flex items-center gap-2">
              <code className="bg-muted px-2 py-1 rounded text-xs">@video</code>
              <span className="text-muted-foreground">Generate videos</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="bg-muted px-2 py-1 rounded text-xs">@visual</code>
              <span className="text-muted-foreground">Create visualizations</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="bg-muted px-2 py-1 rounded text-xs">@code</code>
              <span className="text-muted-foreground">Coding help</span>
            </div>
          </div>
          <div className="text-left space-y-2">
            <div className="flex items-center gap-2">
              <code className="bg-muted px-2 py-1 rounded text-xs">@notes</code>
              <span className="text-muted-foreground">Generate notes</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="bg-muted px-2 py-1 rounded text-xs">@canvas</code>
              <span className="text-muted-foreground">Analyze images</span>
            </div>
            <div className="text-muted-foreground text-xs">
              Or just type naturally for general questions
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8"
        >
          <Button 
            onClick={handleNewChat}
            size="lg"
            className="bg-gradient-primary hover:opacity-90 transition-all duration-200 shadow-elegant"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            Start New Chat
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <ChatSidebar
        chats={chats}
        currentChatId={currentChat?.id || null}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onOpenSettings={() => setShowSettings(true)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentChat && currentChat.messages.length > 0 ? (
          <>
            {/* Messages */}
            <ScrollArea ref={scrollAreaRef} className="flex-1 p-6">
              <div className="max-w-4xl mx-auto space-y-6">
                <AnimatePresence mode="popLayout">
                  {currentChat.messages.map((message, index) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      isLast={index === currentChat.messages.length - 1}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-6 pt-0">
              <div className="max-w-4xl mx-auto">
                <ChatInput
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col">
            <EmptyState />
            
            {/* Input for empty state */}
            <div className="p-6">
              <div className="max-w-4xl mx-auto">
                <ChatInput
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
};