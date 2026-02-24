import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { CalendarIcon, Clock, Instagram, Facebook, Check } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useGetlateAccounts, GetlateAccount } from '@/hooks/useGetlateAccounts';

interface SchedulePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
  thumbnailUrl?: string;
  mediaUrl?: string;
  onScheduled: () => void;
  /** Pre-select accounts matching this platform */
  defaultPlatform?: string;
}

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className || "w-4 h-4"} fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const YouTubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className || "w-4 h-4"} fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const platformIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  instagram: Instagram,
  facebook: Facebook,
  tiktok: TikTokIcon,
  youtube: YouTubeIcon,
};

export function SchedulePostDialog({ 
  open, 
  onOpenChange, 
  projectId, 
  projectName,
  thumbnailUrl,
  mediaUrl,
  onScheduled,
  defaultPlatform,
}: SchedulePostDialogProps) {
  const { user } = useAuth();
  const { accounts, loading: loadingAccounts } = useGetlateAccounts();
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState<Date>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishNow, setPublishNow] = useState(false);

  // Get default time as current time + 1 hour, rounded to nearest 15 minutes
  const getDefaultTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    const minutes = Math.ceil(now.getMinutes() / 15) * 15;
    now.setMinutes(minutes % 60);
    if (minutes >= 60) now.setHours(now.getHours() + 1);
    const hours = now.getHours().toString().padStart(2, '0');
    const mins = now.getMinutes().toString().padStart(2, '0');
    return `${hours}:${mins}`;
  };

  const [time, setTime] = useState(getDefaultTime);

  useEffect(() => {
    if (!open) {
      setSelectedAccountIds([]);
      setCaption('');
      setDate(undefined);
      setTime(getDefaultTime());
      setPublishNow(false);
    } else if (defaultPlatform && accounts.length > 0) {
      // Map social format to platform name
      const platformName = defaultPlatform.startsWith('instagram') ? 'instagram'
        : defaultPlatform === 'tiktok' ? 'tiktok'
        : null;
      if (platformName) {
        const matching = accounts.filter(a => a.platform === platformName).map(a => a.id);
        setSelectedAccountIds(matching);
      }
    }
  }, [open, defaultPlatform, accounts]);

  const toggleAccount = (accountId: string) => {
    setSelectedAccountIds(prev => 
      prev.includes(accountId) 
        ? prev.filter(id => id !== accountId)
        : [...prev, accountId]
    );
  };

  const handlePublish = async () => {
    if (selectedAccountIds.length === 0) {
      toast({
        title: 'No accounts selected',
        description: 'Select at least one account to publish to',
        variant: 'destructive',
      });
      return;
    }

    // Check if caption is empty - most platforms require content
    if (!caption.trim()) {
      toast({
        title: 'Caption is required',
        description: 'Add a caption to your post',
        variant: 'destructive',
      });
      return;
    }

    // Check if YouTube is selected with non-video content
    const selectedAccounts = accounts.filter(a => selectedAccountIds.includes(a.id));
    const hasYouTube = selectedAccounts.some(a => a.platform === 'youtube');
    
    if (hasYouTube && mediaUrl) {
      const lowerUrl = mediaUrl.toLowerCase();
      const isVideo = lowerUrl.includes('.mp4') || lowerUrl.includes('.mov') || 
                      lowerUrl.includes('.webm') || lowerUrl.includes('.avi');
      
      if (!isVideo) {
        toast({
          title: 'YouTube requires video',
          description: 'YouTube only supports video files, not images. Uncheck YouTube or select different media.',
          variant: 'destructive',
        });
        return;
      }
    }

    if (!publishNow && !date) {
      toast({
        title: 'No date selected',
        description: 'Select a publication date or publish now',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      let scheduledAt: Date | null = null;
      
      if (!publishNow && date) {
        const [hours, minutes] = time.split(':').map(Number);
        scheduledAt = new Date(date);
        scheduledAt.setHours(hours, minutes, 0, 0);

        if (scheduledAt <= new Date()) {
          toast({
            title: 'Invalid date',
            description: 'Publication date must be in the future',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }
      }

      // Build platforms array from selected accounts
      const selectedAccounts = accounts.filter(a => selectedAccountIds.includes(a.id));
      const platforms = selectedAccounts.map(account => ({
        platform: account.platform,
        accountId: account.id,
      }));

      // Call getlate-publish
      console.log('Publishing with mediaUrl:', mediaUrl);
      const { data, error } = await supabase.functions.invoke('getlate-publish', {
        body: {
          content: caption,
          mediaUrls: mediaUrl ? [mediaUrl] : [],
          platforms,
          scheduledFor: scheduledAt ? scheduledAt.toISOString() : undefined,
        },
      });
      console.log('Publish response:', data, error);

      if (error) throw error;

      if (data?.success) {
        toast({
          title: publishNow ? 'Published!' : 'Scheduled!',
          description: publishNow 
            ? `Post published to ${selectedAccounts.length} account(s)`
            : `Post will be published on ${format(scheduledAt!, 'PPp', { locale: enUS })}`,
        });
        onScheduled();
        onOpenChange(false);
      } else {
        throw new Error(data?.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Error publishing:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to publish post',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Publish to Social Media</DialogTitle>
          <DialogDescription>
            Publish "{projectName}" to your connected accounts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Preview */}
          {(thumbnailUrl || mediaUrl) && (() => {
            const previewSrc = mediaUrl || thumbnailUrl || '';
            const isVideo = /\.(mp4|mov|webm|avi)/i.test(previewSrc) || /\.(mp4|mov|webm|avi)/i.test(thumbnailUrl || '');
            return (
              <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                {isVideo ? (
                  <video
                    src={previewSrc}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                    controls
                  />
                ) : (
                  <img 
                    src={thumbnailUrl || mediaUrl} 
                    alt={projectName}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            );
          })()}

          {/* Account selection */}
          <div className="space-y-2">
            <Label>Select accounts</Label>
            {loadingAccounts ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                Loading accounts...
              </div>
            ) : accounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No connected accounts. Connect accounts in the Social tab.
            </p>
          ) : (
            <div className="grid gap-2">
              {accounts
                .filter((account) => {
                  // Hide YouTube if media is an image (not a video)
                  if (account.platform === 'youtube' && mediaUrl) {
                    const lowerUrl = mediaUrl.toLowerCase();
                    const isVideo = lowerUrl.includes('.mp4') || lowerUrl.includes('.mov') || 
                                    lowerUrl.includes('.webm') || lowerUrl.includes('.avi');
                    return isVideo;
                  }
                  return true;
                })
                .map((account) => {
                const Icon = platformIcons[account.platform] || Instagram;
                const isSelected = selectedAccountIds.includes(account.id);
                
                return (
                  <div
                    key={account.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
                      isSelected 
                        ? "border-primary bg-primary/5" 
                        : "border-border hover:bg-muted/50"
                    )}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleAccount(account.id);
                    }}
                  >
                    <Checkbox 
                      checked={isSelected}
                      onCheckedChange={() => toggleAccount(account.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{account.displayName || account.username}</p>
                      <p className="text-xs text-muted-foreground capitalize">{account.platform}</p>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-primary flex-shrink-0" />}
                  </div>
                );
              })}
            </div>
            )}
          </div>

          {/* Caption */}
          <div className="space-y-2">
            <Label>Caption</Label>
            <Textarea
              placeholder="Add a caption to your post..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
            />
          </div>

          {/* Publish now toggle */}
          <div className="flex items-center gap-2">
            <Checkbox 
              id="publish-now"
              checked={publishNow} 
              onCheckedChange={(checked) => setPublishNow(checked === true)}
            />
            <Label htmlFor="publish-now" className="cursor-pointer">
              Publish immediately
            </Label>
          </div>

          {/* Date and time (only if not publish now) */}
          {!publishNow && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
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
                      {date ? format(date, 'PP', { locale: enUS }) : 'Select date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      disabled={(d) => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const compareDate = new Date(d);
                        compareDate.setHours(0, 0, 0, 0);
                        return compareDate < today;
                      }}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Time</Label>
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
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handlePublish} 
            disabled={isSubmitting || selectedAccountIds.length === 0 || (!publishNow && !date)}
          >
            {isSubmitting ? 'Publishing...' : publishNow ? 'Publish Now' : 'Schedule'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
