import axios from 'axios';

export interface ApiSettings {
  baseUrl: string;
  apiKey?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  command?: string;
  isLoading?: boolean;
}

export interface Chat {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

// API service class
class ApiService {
  private settings: ApiSettings;

  constructor() {
    this.settings = this.loadSettings();
  }

  private loadSettings(): ApiSettings {
    const saved = localStorage.getItem('sketchmentor-api-settings');
    // Allow environment override if provided at build time (e.g. VITE_API_BASE_URL)
    const envBase = (import.meta as any).env?.VITE_API_BASE_URL as string | undefined;
    const baseUrl = envBase || (saved ? JSON.parse(saved).baseUrl : 'http://localhost:8000/math');
    return saved ? { ...JSON.parse(saved), baseUrl } : { baseUrl, apiKey: '' };
  }

  updateSettings(settings: ApiSettings) {
    this.settings = settings;
    localStorage.setItem('sketchmentor-api-settings', JSON.stringify(settings));
  }

  getSettings(): ApiSettings {
    return { ...this.settings };
  }

  private getAxiosConfig() {
    return {
      baseURL: this.settings.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        ...(this.settings.apiKey && { 'Authorization': `Bearer ${this.settings.apiKey}` })
      },
      timeout: 30000
    };
  }

  async testConnection(): Promise<boolean> {
    try {
  const response = await axios.get('/health', this.getAxiosConfig());
      return response.status === 200;
    } catch (error) {
      // If health endpoint doesn't exist, try a simple request
      try {
        await axios.post('/general-agent', { problem: 'test' }, this.getAxiosConfig());
        return true;
      } catch {
        return false;
      }
    }
  }

  // Command parsing and routing
  parseCommand(message: string): { command: string; content: string } {
    const trimmed = message.trim();
    
    if (trimmed.startsWith('@video ')) {
      return { command: 'video', content: trimmed.substring(7) };
    } else if (trimmed.startsWith('@visual ')) {
      return { command: 'visual', content: trimmed.substring(8) };
    } else if (trimmed.startsWith('@code ')) {
      return { command: 'code', content: trimmed.substring(6) };
    } else if (trimmed.startsWith('@notes ')) {
      return { command: 'notes', content: trimmed.substring(7) };
    } else if (trimmed.startsWith('@canvas ')) {
      return { command: 'canvas', content: trimmed.substring(8) };
    } else {
      return { command: 'general', content: trimmed };
    }
  }

  async sendMessage(message: string): Promise<any> {
    const { command, content } = this.parseCommand(message);
    const config = this.getAxiosConfig();

    try {
      switch (command) {
        case 'video':
          return await axios.post('/generate-video', { problem: content }, config);
        case 'visual': {
          // Equation / implicit curve heuristic: only math symbols & vars
          const eqRegex = /^[0-9a-zA-Z_\s\^\+\-\/*=().,|<>√πθρΣΔαβγδΩ]+$/;
          const looksLikeEquation = /[=]/.test(content) || /x|y|sin|cos|tan|\^|\d/.test(content) && eqRegex.test(content) && content.length < 160;
          const endpoint = looksLikeEquation ? '/graph-agent' : '/generate-visual';
          return await axios.post(endpoint, { problem: content }, config);
        }
        case 'code':
          return await axios.post('/code-agent', { problem: content }, config);
        case 'notes':
          return await axios.post('/Notes-agent', { problem: content }, config);
        case 'canvas':
          return await axios.post('/canvas-agent', { problem: content }, config);
        case 'general':
        default:
          return await axios.post('/general-agent', { problem: content }, config);
      }
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();