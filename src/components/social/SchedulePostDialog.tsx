import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { CalendarIcon, Clock, Instagram, Facebook } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SocialAccount {
  id: string;
  platform: 'instagram' | 'tiktok' | 'facebook';
  platform_username: string | null;
}

interface SchedulePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
  thumbnailUrl?: string;
  onScheduled: () => void;
}

const platformIcons = {
  instagram: Instagram,
  tiktok: () => (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
    </svg>
  ),
  facebook: Facebook,
};

export function SchedulePostDialog({ 
  open, 
  onOpenChange, 
  projectId, 
  projectName,
  thumbnailUrl,
  onScheduled 
}: SchedulePostDialogProps) {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState('12:00');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  useEffect(() => {
    if (open && user) {
      fetchAccounts();
    }
  }, [open, user]);

  const fetchAccounts = async () => {
    try {
      const { data, error } = await supabase
        .from('social_accounts')
        .select('id, platform, platform_username')
        .eq('user_id', user!.id);

      if (error) throw error;
      setAccounts((data as SocialAccount[]) || []);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    } finally {
      setLoadingAccounts(false);
    }
  };

  const handleSchedule = async () => {
    if (!selectedAccountId || !date) {
      toast({
        title: 'Uzupełnij dane',
        description: 'Wybierz konto i datę publikacji',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const [hours, minutes] = time.split(':').map(Number);
      const scheduledAt = new Date(date);
      scheduledAt.setHours(hours, minutes, 0, 0);

      if (scheduledAt <= new Date()) {
        toast({
          title: 'Nieprawidłowa data',
          description: 'Data publikacji musi być w przyszłości',
          variant: 'destructive',
        });
        setIsSubmitting(false);
        return;
      }

      const { error } = await supabase
        .from('scheduled_posts')
        .insert({
          user_id: user!.id,
          project_id: projectId,
          social_account_id: selectedAccountId,
          caption,
          scheduled_at: scheduledAt.toISOString(),
          status: 'scheduled',
        });

      if (error) throw error;

      toast({
        title: 'Zaplanowano!',
        description: `Post zostanie opublikowany ${format(scheduledAt, 'PPp', { locale: pl })}`,
      });
      onScheduled();
      onOpenChange(false);
      
      // Reset form
      setSelectedAccountId('');
      setCaption('');
      setDate(undefined);
      setTime('12:00');
    } catch (error) {
      console.error('Error scheduling post:', error);
      toast({
        title: 'Błąd',
        description: 'Nie udało się zaplanować posta',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedAccount = accounts.find(a => a.id === selectedAccountId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Zaplanuj publikację</DialogTitle>
          <DialogDescription>
            Zaplanuj automatyczne opublikowanie "{projectName}" na social media
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Preview */}
          {thumbnailUrl && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              <img 
                src={thumbnailUrl} 
                alt={projectName}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Account selection */}
          <div className="space-y-2">
            <Label>Konto</Label>
            {loadingAccounts ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                Ładowanie...
              </div>
            ) : accounts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Brak połączonych kont. Połącz konto w zakładce Social.
              </p>
            ) : (
              <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz konto" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => {
                    const Icon = platformIcons[account.platform];
                    return (
                      <SelectItem key={account.id} value={account.id}>
                        <div className="flex items-center gap-2">
                          <Icon />
                          <span>{account.platform_username || account.platform}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Caption */}
          <div className="space-y-2">
            <Label>Opis (opcjonalny)</Label>
            <Textarea
              placeholder="Dodaj opis do posta..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
            />
          </div>

          {/* Date and time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, 'PP', { locale: pl }) : 'Wybierz datę'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Godzina</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 pl-10 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Anuluj
          </Button>
          <Button 
            onClick={handleSchedule} 
            disabled={isSubmitting || !selectedAccountId || !date}
          >
            {isSubmitting ? 'Planowanie...' : 'Zaplanuj'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
