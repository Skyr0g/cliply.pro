import { useState } from 'react';
import { Plus, Palette, Trash2, Users, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { useSocialProfiles, SocialProfile } from '@/hooks/useSocialProfiles';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', 
  '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6',
];

export function ProfileManager() {
  const { profiles, loading, createProfile, updateProfile, deleteProfile, syncProfiles, refetch } = useSocialProfiles();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileDescription, setNewProfileDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleCreateProfile = async () => {
    if (!newProfileName.trim()) {
      toast({ title: 'Błąd', description: 'Nazwa profilu jest wymagana', variant: 'destructive' });
      return;
    }

    setIsCreating(true);
    try {
      await createProfile(newProfileName, {
        description: newProfileDescription,
        color: selectedColor,
      });
      toast({ title: 'Sukces', description: 'Profil został utworzony' });
      setShowCreateDialog(false);
      setNewProfileName('');
      setNewProfileDescription('');
      setSelectedColor(COLORS[0]);
    } catch (err) {
      toast({ title: 'Błąd', description: 'Nie udało się utworzyć profilu', variant: 'destructive' });
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (profileId: string) => {
    try {
      await deleteProfile(profileId);
      toast({ title: 'Profil usunięty' });
    } catch (err) {
      toast({ title: 'Błąd', description: 'Nie udało się usunąć profilu', variant: 'destructive' });
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const synced = await syncProfiles();
      toast({ title: 'Zsynchronizowano', description: `${synced} profili zsynchronizowanych` });
    } catch (err) {
      toast({ title: 'Błąd', description: 'Nie udało się zsynchronizować profili', variant: 'destructive' });
    } finally {
      setIsSyncing(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Profile marek
            </CardTitle>
            <CardDescription>
              Organizuj konta według marki lub projektu. Idealne dla agencji obsługujących wielu klientów – każda marka ma osobne konta i statystyki.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleSync} disabled={isSyncing}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
              Synchronizuj
            </Button>
            <Button size="sm" onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nowy profil
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {profiles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Palette className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Brak profili</p>
              <p className="text-sm">Utwórz profil, aby organizować swoje konta social media</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {profiles.map(profile => (
                <div
                  key={profile.id}
                  className="p-4 rounded-lg border border-border"
                  style={{ borderLeftColor: profile.color, borderLeftWidth: 4 }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{profile.name}</p>
                      {profile.description && (
                        <p className="text-sm text-muted-foreground mt-1">{profile.description}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(profile.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {profile.social_accounts && profile.social_accounts.length > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {profile.social_accounts.slice(0, 4).map(account => (
                          <Avatar key={account.id} className="w-6 h-6 border-2 border-background">
                            <AvatarImage src={account.profile_picture_url || undefined} />
                            <AvatarFallback className="text-xs">
                              {account.platform[0].toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {profile.social_accounts.length} kont
                      </span>
                    </div>
                  )}

                  {profile.getlate_profile_id && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      Zsynchronizowany
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Utwórz profil marki</DialogTitle>
            <DialogDescription>
              Organizuj swoje konta social media według marki lub projektu
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nazwa profilu</Label>
              <Input
                placeholder="np. Główna marka, Projekt poboczny"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Opis (opcjonalnie)</Label>
              <Input
                placeholder="Krótki opis"
                value={newProfileDescription}
                onChange={(e) => setNewProfileDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Kolor</Label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(color => (
                  <button
                    key={color}
                    className={`w-8 h-8 rounded-full transition-transform ${
                      selectedColor === color ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedColor(color)}
                  />
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Anuluj
            </Button>
            <Button onClick={handleCreateProfile} disabled={isCreating}>
              {isCreating ? 'Tworzenie...' : 'Utwórz profil'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
