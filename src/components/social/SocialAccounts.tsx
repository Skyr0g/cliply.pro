import { useState, useEffect } from 'react';
import { Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SocialAccountCard } from './SocialAccountCard';
import { ConnectAccountDialog } from './ConnectAccountDialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface SocialAccount {
  id: string;
  platform: 'instagram' | 'tiktok' | 'facebook';
  platform_username: string | null;
  profile_picture_url: string | null;
  created_at: string;
}

export function SocialAccounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showConnectDialog, setShowConnectDialog] = useState(false);

  const fetchAccounts = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('social_accounts')
        .select('id, platform, platform_username, profile_picture_url, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAccounts((data as SocialAccount[]) || []);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, [user]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Połączone konta
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Połączone konta
          </CardTitle>
          <Button size="sm" onClick={() => setShowConnectDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Dodaj konto
          </Button>
        </CardHeader>
        <CardContent>
          {accounts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Brak połączonych kont</p>
              <p className="text-sm">Połącz swoje konta social media, aby publikować bezpośrednio</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setShowConnectDialog(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Połącz pierwsze konto
              </Button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {accounts.map((account) => (
                <SocialAccountCard
                  key={account.id}
                  account={account}
                  onDeleted={fetchAccounts}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConnectAccountDialog
        open={showConnectDialog}
        onOpenChange={setShowConnectDialog}
      />
    </>
  );
}
