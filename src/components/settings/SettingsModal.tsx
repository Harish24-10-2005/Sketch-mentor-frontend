import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, AlertCircle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiService, ApiSettings } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
  const [settings, setSettings] = useState<ApiSettings>({ baseUrl: '', apiKey: '' });
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setSettings(apiService.getSettings());
      setConnectionStatus('idle');
    }
  }, [isOpen]);

  const handleSave = () => {
    try {
      apiService.updateSettings(settings);
      toast({
        title: "Settings saved",
        description: "API settings have been updated successfully.",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    setConnectionStatus('idle');

    try {
      // Temporarily update the service with current settings for testing
      const currentSettings = apiService.getSettings();
      apiService.updateSettings(settings);
      
      const success = await apiService.testConnection();
      
      if (success) {
        setConnectionStatus('success');
        toast({
          title: "Connection successful",
          description: "Successfully connected to the SketchMentor API.",
        });
      } else {
        setConnectionStatus('error');
        toast({
          title: "Connection failed",
          description: "Could not connect to the API. Please check your settings.",
          variant: "destructive",
        });
      }
      
      // Restore original settings if test failed
      if (!success) {
        apiService.updateSettings(currentSettings);
      }
    } catch (error) {
      setConnectionStatus('error');
      toast({
        title: "Connection error",
        description: "An error occurred while testing the connection.",
        variant: "destructive",
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  const getStatusIndicator = () => {
    switch (connectionStatus) {
      case 'success':
        return <Check className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            API Settings
            <Badge variant="secondary" className="text-xs">
              SketchMentor
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {/* API Base URL */}
          <div className="space-y-2">
            <Label htmlFor="baseUrl" className="text-sm font-medium">
              API Base URL
            </Label>
            <Input
              id="baseUrl"
              type="url"
              value={settings.baseUrl}
              onChange={(e) => setSettings(prev => ({ ...prev, baseUrl: e.target.value }))}
              placeholder="http://localhost:8000/math"
              className="bg-background"
            />
            <p className="text-xs text-muted-foreground">
              The base URL for the SketchMentor backend API
            </p>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <Label htmlFor="apiKey" className="text-sm font-medium">
              API Key (Optional)
            </Label>
            <Input
              id="apiKey"
              type="password"
              value={settings.apiKey}
              onChange={(e) => setSettings(prev => ({ ...prev, apiKey: e.target.value }))}
              placeholder="Enter your API key if required"
              className="bg-background"
            />
            <p className="text-xs text-muted-foreground">
              Leave empty if your API doesn't require authentication
            </p>
          </div>

          {/* Connection Test */}
          <Card className="p-4 bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Connection Status</span>
                {getStatusIndicator()}
              </div>
              
              <Button
                onClick={handleTestConnection}
                disabled={isTestingConnection || !settings.baseUrl}
                variant="outline"
                size="sm"
              >
                {isTestingConnection ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing...
                  </>
                ) : (
                  'Test Connection'
                )}
              </Button>
            </div>

            <AnimatePresence mode="wait">
              {connectionStatus !== 'idle' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 pt-3 border-t border-border"
                >
                  <p className={`text-xs ${
                    connectionStatus === 'success' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {connectionStatus === 'success' 
                      ? 'Successfully connected to the SketchMentor API'
                      : 'Failed to connect. Please check your settings and try again.'
                    }
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Command Reference */}
          <Card className="p-4 bg-gradient-chat">
            <h3 className="font-medium text-sm mb-3">Available Commands</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><code className="bg-muted px-1 rounded">@video</code> - Generate videos</div>
              <div><code className="bg-muted px-1 rounded">@visual</code> - Create visualizations</div>
              <div><code className="bg-muted px-1 rounded">@code</code> - Coding assistance</div>
              <div><code className="bg-muted px-1 rounded">@notes</code> - Generate notes</div>
              <div><code className="bg-muted px-1 rounded">@canvas</code> - Analyze images</div>
              <div className="col-span-2"><em>No prefix</em> - General questions</div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-gradient-primary hover:opacity-90"
            >
              Save Settings
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};