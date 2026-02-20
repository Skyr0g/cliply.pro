import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export const UserMenu = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'U';

  const openSettings = async () => {
    setSettingsOpen(true);
    if (!profileLoaded) {
      const { data } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('user_id', user?.id ?? '')
        .single();
      if (data?.display_name) setDisplayName(data.display_name);
      setProfileLoaded(true);
    }
  };

  const handleSave = async () => {
    if (newPassword && newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword && newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setSaving(true);
    try {
      // Update display name
      if (displayName) {
        const { error } = await supabase
          .from('profiles')
          .update({ display_name: displayName })
          .eq('user_id', user?.id ?? '');
        if (error) throw error;
      }

      // Update password
      if (newPassword) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
      }

      toast.success('Settings saved successfully');
      setNewPassword('');
      setConfirmPassword('');
      setSettingsOpen(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save settings');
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
            {/* Avatar circle */}
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-xs font-bold text-primary-foreground select-none">
              {initials}
            </div>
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
            Credits & Usage
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => navigate('/studio')} className="gap-2 cursor-pointer">
            <Wand2 className="h-4 w-4 text-accent" />
            Studio
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => navigate('/subscription')} className="gap-2 cursor-pointer">
            <CreditCard className="h-4 w-4 text-secondary" />
            Subscription
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={openSettings} className="gap-2 cursor-pointer">
            <Settings className="h-4 w-4" />
            Account Settings
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleSignOut}
            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Account Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Account Settings
            </DialogTitle>
            <DialogDescription>
              Update your display name or change your password
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 pt-2">
            {/* Email — read-only */}
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={user?.email ?? ''} readOnly className="opacity-60 cursor-default" />
              <p className="text-xs text-muted-foreground">Email cannot be changed here</p>
            </div>

            {/* Display Name */}
            <div className="space-y-1.5">
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                placeholder="Your name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            <div className="border-t border-border/50 pt-4 space-y-1.5">
              <p className="text-sm font-medium">Change Password</p>
              <p className="text-xs text-muted-foreground mb-3">Leave blank to keep current password</p>

              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="New password (min. 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setSettingsOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
