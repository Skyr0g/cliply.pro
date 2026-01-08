import { useState } from 'react';
import { Instagram, Facebook } from 'lucide-react';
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
}

const platforms = [
  {
    id: 'instagram',
    name: 'Instagram',
    description: 'Posty, Stories, Reels',
    icon: Instagram,
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    description: 'Wideo TikTok (wkrótce)',
    icon: () => (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
      </svg>
    ),
    gradient: 'from-black to-gray-800',
    disabled: true,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    description: 'Posty i Reels',
    icon: Facebook,
    gradient: 'from-blue-600 to-blue-700',
  },
];

export function ConnectAccountDialog({ open, onOpenChange }: ConnectAccountDialogProps) {
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (platformId: string) => {
    if (platformId === 'tiktok') {
      toast({
        title: 'Wkrótce dostępne',
        description: 'Integracja z TikTok będzie dostępna wkrótce.',
      });
      return;
    }

    setConnecting(platformId);

    try {
      const { data, error } = await supabase.functions.invoke('meta-oauth-start', {
        body: { platform: platformId },
      });

      if (error) {
        console.error('OAuth start error:', error);
        toast({
          title: 'Błąd',
          description: 'Nie udało się rozpocząć procesu łączenia konta.',
          variant: 'destructive',
        });
        return;
      }

      if (data?.url) {
        // Redirect to Meta OAuth
        window.location.href = data.url;
      } else {
        toast({
          title: 'Błąd',
          description: 'Nie otrzymano URL autoryzacji.',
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Połącz konto social media</DialogTitle>
          <DialogDescription>
            Wybierz platformę, którą chcesz połączyć z Reely.ai
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          {platforms.map((platform) => {
            const Icon = platform.icon;
            const isDisabled = platform.disabled || connecting === platform.id;
            
            return (
              <div
                key={platform.id}
                className={`flex items-center gap-3 p-3 rounded-lg border border-border transition-colors ${
                  platform.disabled ? 'opacity-50' : 'hover:bg-muted/50'
                }`}
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${platform.gradient} flex items-center justify-center text-white`}>
                  <Icon />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{platform.name}</p>
                  <p className="text-sm text-muted-foreground">{platform.description}</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleConnect(platform.id)}
                  disabled={isDisabled}
                >
                  {connecting === platform.id ? 'Łączenie...' : 'Połącz'}
                </Button>
              </div>
            );
          })}
        </div>

        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
          <p className="font-medium mb-1">ℹ️ Wymagania:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Konto Instagram Business lub Creator</li>
            <li>Połączona strona Facebook</li>
            <li>Uprawnienia do publikowania treści</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
