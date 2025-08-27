import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusCircle, 
  MessageSquare, 
  Settings, 
  Trash2, 
  MoreVertical,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Chat } from '@/lib/api';
import { cn } from '@/lib/utils';

interface ChatSidebarProps {
  chats: Chat[];
  currentChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onOpenSettings: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const ChatSidebar = ({
  chats,
  currentChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onOpenSettings,
  isCollapsed,
  onToggleCollapse
}: ChatSidebarProps) => {
  const [hoveredChatId, setHoveredChatId] = useState<string | null>(null);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 80 : 320 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="bg-sidebar border-r border-sidebar-border flex flex-col h-full"
    >
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2"
              >
                <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-white" />
                </div>
                <h1 className="font-bold text-lg text-sidebar-foreground">
                  SketchMentor
                </h1>
              </motion.div>
            )}
          </AnimatePresence>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {isCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <Button
          onClick={onNewChat}
          variant="default"
          size={isCollapsed ? "sm" : "default"}
          className={cn(
            "bg-gradient-primary hover:opacity-90 transition-all duration-200",
            isCollapsed ? "w-12 h-12 p-0" : "w-full"
          )}
        >
          <PlusCircle className={cn("w-4 h-4", !isCollapsed && "mr-2")} />
          {!isCollapsed && "New Chat"}
        </Button>
      </div>

      {/* Chat List */}
      <ScrollArea className="flex-1 px-2">
        <div className="space-y-2">
          <AnimatePresence>
            {chats.map((chat) => (
              <motion.div
                key={chat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                whileHover={{ scale: 1.02 }}
                onHoverStart={() => setHoveredChatId(chat.id)}
                onHoverEnd={() => setHoveredChatId(null)}
              >
                <Card
                  className={cn(
                    "p-3 cursor-pointer transition-all duration-200 border-0",
                    currentChatId === chat.id
                      ? "bg-sidebar-accent border-sidebar-primary/20 shadow-md"
                      : "bg-sidebar hover:bg-sidebar-accent/50",
                    isCollapsed && "aspect-square flex items-center justify-center"
                  )}
                  onClick={() => onSelectChat(chat.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className={cn("flex-1 min-w-0", isCollapsed && "hidden")}>
                      <h3 className="font-medium text-sidebar-foreground truncate text-sm">
                        {chat.title}
                      </h3>
                      <p className="text-xs text-sidebar-foreground/60 mt-1">
                        {formatTime(chat.updatedAt)}
                      </p>
                    </div>
                    
                    {isCollapsed ? (
                      <MessageSquare className="w-4 h-4 text-sidebar-foreground" />
                    ) : (
                      <AnimatePresence>
                        {(hoveredChatId === chat.id || currentChatId === chat.id) && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.1 }}
                          >
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 text-sidebar-foreground/60 hover:text-sidebar-foreground"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <MoreVertical className="w-3 h-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteChat(chat.id);
                                  }}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Settings Button */}
      <div className="p-4 border-t border-sidebar-border">
        <Button
          onClick={onOpenSettings}
          variant="ghost"
          size={isCollapsed ? "sm" : "default"}
          className={cn(
            "text-sidebar-foreground hover:bg-sidebar-accent",
            isCollapsed ? "w-12 h-12 p-0" : "w-full justify-start"
          )}
        >
          <Settings className={cn("w-4 h-4", !isCollapsed && "mr-2")} />
          {!isCollapsed && "Settings"}
        </Button>
      </div>
    </motion.div>
  );
};