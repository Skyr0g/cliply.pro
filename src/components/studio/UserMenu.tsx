import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Menu, LogOut, Zap, Wand2, CreditCard, Settings, User } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/ui/user-avatar';
import { AvatarPicker } from '@/components/studio/AvatarPicker';
import { LanguageSelector } from '@/components/LanguageSelector';

export const UserMenu = () => {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);

  const openSettings = async () => {
    setSettingsOpen(true);
    if (!profileLoaded) {
      const { data } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('user_id', user?.id ?? '')
        .single();
      if (data?.display_name) setDisplayName(data.display_name);
      if (data?.avatar_url) setAvatarUrl(data.avatar_url);
      setProfileLoaded(true);
    }
  };

  const handleSave = async () => {
    if (newPassword && newPassword !== confirmPassword) {
      toast.error(t('settings.passwordsMismatch'));
      return;
    }
    if (newPassword && newPassword.length < 6) {
      toast.error(t('settings.passwordTooShort'));
      return;
    }

    setSaving(true);
    try {
      const updates: Record<string, any> = {};
      if (displayName) updates.display_name = displayName;
      updates.avatar_url = avatarUrl || null;

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user?.id ?? '');
      if (error) throw error;

      if (newPassword) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
      }

      toast.success(t('settings.savedSuccess'));
      setNewPassword('');
      setConfirmPassword('');
      setSettingsOpen(false);
    } catch (err: any) {
      toast.error(err.message || t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-xl border border-border/50 bg-card/50 px-3 py-2 hover:bg-card/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <UserAvatar avatarUrl={avatarUrl} displayName={displayName} email={user?.email} size="sm" />
            <Menu className="h-4 w-4 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => navigate('/usage')} className="gap-2 cursor-pointer">
            <Zap className="h-4 w-4 text-primary" />
            {t('settings.creditsUsage')}
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => navigate('/studio')} className="gap-2 cursor-pointer">
            <Wand2 className="h-4 w-4 text-accent" />
            {t('settings.studio')}
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => navigate('/subscription')} className="gap-2 cursor-pointer">
            <CreditCard className="h-4 w-4 text-secondary" />
            {t('settings.subscription')}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={openSettings} className="gap-2 cursor-pointer">
            <Settings className="h-4 w-4" />
            {t('settings.accountSettings')}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleSignOut}
            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            {t('settings.signOut')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Account Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {t('settings.accountSettingsTitle')}
            </DialogTitle>
            <DialogDescription>{t('settings.accountSettingsDesc')}</DialogDescription>
          </DialogHeader>

          <div className="space-y-5 pt-2">
            {/* Avatar Picker */}
            <AvatarPicker currentAvatar={avatarUrl} displayName={displayName} onAvatarChange={setAvatarUrl} />

            <div className="border-t border-border/50 pt-4" />

            {/* Language */}
            <div className="space-y-1.5">
              <Label>{t('settings.language')}</Label>
              <LanguageSelector variant="settings" />
            </div>

            <div className="border-t border-border/50 pt-4" />

            {/* Email */}
            <div className="space-y-1.5">
              <Label>{t('settings.emailLabel')}</Label>
              <Input value={user?.email ?? ''} readOnly className="opacity-60 cursor-default" />
              <p className="text-xs text-muted-foreground">{t('settings.emailReadOnly')}</p>
            </div>

            {/* Display Name */}
            <div className="space-y-1.5">
              <Label htmlFor="displayName">{t('settings.displayName')}</Label>
              <Input
                id="displayName"
                placeholder={t('settings.yourName')}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            <div className="border-t border-border/50 pt-4 space-y-1.5">
              <p className="text-sm font-medium">{t('settings.changePassword')}</p>
              <p className="text-xs text-muted-foreground mb-3">{t('settings.keepCurrentPassword')}</p>

              <Label htmlFor="newPassword">{t('settings.newPassword')}</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder={t('settings.newPasswordPlaceholder')}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">{t('settings.confirmNewPassword')}</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder={t('settings.repeatPassword')}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setSettingsOpen(false)} disabled={saving}>
                {t('settings.cancel')}
              </Button>
              <Button className="flex-1" onClick={handleSave} disabled={saving}>
                {saving ? t('settings.saving') : t('settings.saveChanges')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
