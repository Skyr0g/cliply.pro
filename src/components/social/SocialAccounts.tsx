import { useState } from 'react';
import { Plus, Users, RefreshCw, Instagram, Facebook, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ConnectAccountDialog } from './ConnectAccountDialog';
import { useGetlateAccounts, GetlateAccount } from '@/hooks/useGetlateAccounts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const platformIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  instagram: Instagram,
  facebook: Facebook,
  tiktok: () => (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
    </svg>
  ),
  youtube: () => (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
};

const platformGradients: Record<string, string> = {
  instagram: 'from-purple-500 to-pink-500',
  facebook: 'from-blue-600 to-blue-700',
  tiktok: 'from-black to-gray-800',
  youtube: 'from-red-600 to-red-700',
  twitter: 'from-sky-400 to-sky-500',
  linkedin: 'from-blue-700 to-blue-800',
};

interface AccountCardProps {
  account: GetlateAccount;
  onDisconnect: (accountId: string) => Promise<void>;
  isDisconnecting: boolean;
}

function AccountCard({ account, onDisconnect, isDisconnecting }: AccountCardProps) {
  const Icon = platformIcons[account.platform] || Users;
  const gradient = platformGradients[account.platform] || 'from-gray-500 to-gray-600';

  return (
    <div className="flex items-center gap-3 p-4 rounded-lg border border-border bg-card">
      <Avatar className="h-12 w-12 shrink-0">
        {account.profilePictureUrl ? (
          <AvatarImage src={account.profilePictureUrl} alt={account.username} />
        ) : null}
        <AvatarFallback className={`bg-gradient-to-br ${gradient} text-white`}>
          <Icon className="h-5 w-5" />
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm leading-tight" title={account.displayName || account.username}>
          {account.displayName || account.username}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5" title={`@${account.username}`}>
          @{account.username}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Badge variant={account.isActive ? 'default' : 'secondary'} className="capitalize text-xs">
          {account.platform}
        </Badge>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              disabled={isDisconnecting}
            >
              {isDisconnecting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Odłączyć konto?</AlertDialogTitle>
              <AlertDialogDescription>
                Czy na pewno chcesz odłączyć konto @{account.username} ({account.platform})?
                Nie będziesz mógł publikować na tym koncie do momentu ponownego połączenia.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Anuluj</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDisconnect(account.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Odłącz
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

export function SocialAccounts() {
  const { accounts, loading, error, refetch } = useGetlateAccounts();
  const [showConnectDialog, setShowConnectDialog] = useState(false);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);

  const handleDisconnect = async (accountId: string) => {
    setDisconnectingId(accountId);
    try {
      const { data, error } = await supabase.functions.invoke('getlate-disconnect', {
        body: { accountId },
      });

      if (error) {
        throw error;
      }

      toast.success('Konto zostało odłączone');
      refetch();
    } catch (err) {
      console.error('Disconnect error:', err);
      toast.error('Nie udało się odłączyć konta');
    } finally {
      setDisconnectingId(null);
    }
  };
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Połączone konta
            </CardTitle>
            <CardDescription>
              Konta social media podłączone do publikacji. Połącz Instagram, Facebook, TikTok lub YouTube, aby publikować bezpośrednio z platformy.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={refetch} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Button size="sm" onClick={() => setShowConnectDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Dodaj konto
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm text-destructive">{error}</p>
              <Button variant="link" onClick={refetch} className="mt-2">
                Spróbuj ponownie
              </Button>
            </div>
          ) : accounts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Brak połączonych kont</p>
              <p className="text-sm">Połącz swoje konta social media, aby publikować bezpośrednio</p>
            </div>
          ) : (
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
              {accounts.map((account) => (
                <AccountCard 
                  key={account.id} 
                  account={account} 
                  onDisconnect={handleDisconnect}
                  isDisconnecting={disconnectingId === account.id}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConnectAccountDialog
        open={showConnectDialog}
        onOpenChange={setShowConnectDialog}
        onConnected={refetch}
      />
    </>
  );
}
