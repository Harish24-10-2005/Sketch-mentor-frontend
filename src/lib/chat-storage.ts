import { Chat, ChatMessage } from './api';

class ChatStorageService {
  private readonly STORAGE_KEY = 'sketchmentor-chats';
  private readonly CURRENT_CHAT_KEY = 'sketchmentor-current-chat';

  // Generate unique IDs
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  // Load all chats from localStorage
  loadChats(): Chat[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return [];
      
      const chats = JSON.parse(stored);
      return chats.map((chat: any) => ({
        ...chat,
        createdAt: new Date(chat.createdAt),
        updatedAt: new Date(chat.updatedAt),
        messages: chat.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }));
    } catch (error) {
      console.error('Error loading chats:', error);
      return [];
    }
  }

  // Save all chats to localStorage
  saveChats(chats: Chat[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(chats));
    } catch (error) {
      console.error('Error saving chats:', error);
    }
  }

  // Get current chat ID
  getCurrentChatId(): string | null {
    return localStorage.getItem(this.CURRENT_CHAT_KEY);
  }

  // Set current chat ID
  setCurrentChatId(chatId: string): void {
    localStorage.setItem(this.CURRENT_CHAT_KEY, chatId);
  }

  // Create a new chat
  createChat(title?: string): Chat {
    const chat: Chat = {
      id: this.generateId(),
      title: title || 'New Chat',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const chats = this.loadChats();
    chats.unshift(chat); // Add to beginning
    this.saveChats(chats);
    this.setCurrentChatId(chat.id);

    return chat;
  }

  // Update an existing chat
  updateChat(updatedChat: Chat): void {
    const chats = this.loadChats();
    const index = chats.findIndex(chat => chat.id === updatedChat.id);
    
    if (index !== -1) {
      updatedChat.updatedAt = new Date();
      chats[index] = updatedChat;
      this.saveChats(chats);
    }
  }

  // Delete a chat
  deleteChat(chatId: string): void {
    const chats = this.loadChats();
    const filtered = chats.filter(chat => chat.id !== chatId);
    this.saveChats(filtered);

    // If we deleted the current chat, clear the current chat ID
    if (this.getCurrentChatId() === chatId) {
      localStorage.removeItem(this.CURRENT_CHAT_KEY);
    }
  }

  // Add a message to a chat
  addMessage(chatId: string, message: ChatMessage): void {
    const chats = this.loadChats();
    const chat = chats.find(c => c.id === chatId);
    
    if (chat) {
      chat.messages.push(message);
      
      // Update chat title if it's the first user message
      if (message.role === 'user' && chat.messages.filter(m => m.role === 'user').length === 1) {
        chat.title = this.generateChatTitle(message.content);
      }
      
      this.updateChat(chat);
    }
  }

  // Update a specific message
  updateMessage(chatId: string, messageId: string, updates: Partial<ChatMessage>): void {
    const chats = this.loadChats();
    const chat = chats.find(c => c.id === chatId);
    
    if (chat) {
      const messageIndex = chat.messages.findIndex(m => m.id === messageId);
      if (messageIndex !== -1) {
        chat.messages[messageIndex] = { ...chat.messages[messageIndex], ...updates };
        this.updateChat(chat);
      }
    }
  }

  // Generate a chat title from the first message
  private generateChatTitle(content: string): string {
    // Remove command prefixes
    const cleaned = content.replace(/^@\w+\s+/, '');
    
    // Truncate to reasonable length
    if (cleaned.length <= 50) {
      return cleaned;
    }
    
    return cleaned.substring(0, 50).trim() + '...';
  }

  // Get a specific chat
  getChat(chatId: string): Chat | null {
    const chats = this.loadChats();
    return chats.find(chat => chat.id === chatId) || null;
  }

  // Clear all chats (for testing/reset)
  clearAllChats(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.CURRENT_CHAT_KEY);
  }
}

export const chatStorage = new ChatStorageService();