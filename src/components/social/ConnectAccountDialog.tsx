import { useState } from 'react';
import { Instagram, Facebook, ExternalLink } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ConnectAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnected?: () => void;
}

const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const YouTubeIcon = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const platforms = [
  {
    id: 'tiktok',
    name: 'TikTok',
    description: 'Filmy TikTok',
    icon: TikTokIcon,
    gradient: 'from-black to-gray-800',
    available: true,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    description: 'Filmy i Shorts',
    icon: YouTubeIcon,
    gradient: 'from-red-600 to-red-700',
    available: true,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    description: 'Konta Business i Creator',
    icon: Instagram,
    gradient: 'from-purple-500 to-pink-500',
    available: true,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    description: 'Strony i profile Business',
    icon: Facebook,
    gradient: 'from-blue-600 to-blue-700',
    available: true,
  },
];

export function ConnectAccountDialog({ open, onOpenChange, onConnected }: ConnectAccountDialogProps) {
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (platformId: string) => {
    setConnecting(platformId);

    try {
      // Send current origin so callback returns to the same environment
      const { data, error } = await supabase.functions.invoke('getlate-connect', {
        body: { 
          platform: platformId,
          callbackOrigin: window.location.origin,
        },
      });

      if (error) {
        console.error('Connect error:', error);
        toast({
          title: 'Błąd',
          description: 'Nie udało się rozpocząć łączenia konta.',
          variant: 'destructive',
        });
        return;
      }

      if (data?.url) {
        // Open OAuth in popup window to preserve session
        const width = 600;
        const height = 700;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        
        const popup = window.open(
          data.url, 
          'oauth_popup',
          `width=${width},height=${height},left=${left},top=${top},popup=yes`
        );
        
        // Poll for popup close to trigger refresh
        if (popup) {
          const pollTimer = setInterval(() => {
            if (popup.closed) {
              clearInterval(pollTimer);
              onConnected?.();
              toast({
                title: 'Połączenie zakończone',
                description: 'Odśwież listę kont, aby zobaczyć nowe połączenie.',
              });
            }
          }, 500);
          
          // Clear timer after 5 minutes
          setTimeout(() => clearInterval(pollTimer), 300000);
        }
        
        onOpenChange(false);
      } else {
        toast({
          title: 'Błąd',
          description: 'Nie otrzymano URL do połączenia.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Connect error:', error);
      toast({
        title: 'Błąd',
        description: 'Wystąpił nieoczekiwany błąd.',
        variant: 'destructive',
      });
    } finally {
      setConnecting(null);
    }
  };

  const handleOpenGetlateDashboard = () => {
    window.open('https://app.getlate.dev', '_blank', 'noopener,noreferrer');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Połącz konto social media</DialogTitle>
          <DialogDescription>
            Wybierz platformę do połączenia z cliply.pro
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          {platforms.map((platform) => {
            const Icon = platform.icon;
            const isConnecting = connecting === platform.id;
            const isDisabled = !platform.available || isConnecting;
            
            return (
              <div
                key={platform.id}
                className={`flex items-center gap-3 p-3 rounded-lg border border-border transition-colors ${
                  platform.available ? 'hover:bg-muted/50' : 'opacity-60'
                }`}
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${platform.gradient} flex items-center justify-center text-white shrink-0`}>
                  <Icon />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium">{platform.name}</p>
                  <p className="text-sm text-muted-foreground">{platform.description}</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleConnect(platform.id)}
                  disabled={isDisabled}
                  variant={platform.available ? 'default' : 'secondary'}
                >
                  {isConnecting ? 'Łączenie...' : platform.available ? 'Połącz' : 'Niedostępne'}
                </Button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleOpenGetlateDashboard}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Zarządzaj kontami w panelu
          </Button>
          
          <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
            <p className="font-medium mb-1">ℹ️ Jak to działa:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>TikTok i YouTube - pełne wsparcie</li>
              <li>Instagram/Facebook - wymaga Meta Business API</li>
              <li>Połączone konta synchronizują się automatycznie</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
