import { useState, useEffect, DragEvent } from 'react';
import { format, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, addMonths, subMonths, startOfWeek, endOfWeek, setHours, setMinutes, getHours, getMinutes, addWeeks, subWeeks, isSameHour, addDays } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Calendar as CalendarIcon, Clock, Trash2, Pencil, Instagram, Facebook, AlertCircle, CheckCircle2, Loader2, List, ChevronLeft, ChevronRight, GripVertical, LayoutGrid, RotateCcw } from 'lucide-react';
import { useRetryPost } from '@/hooks/useRetryPost';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Toggle } from '@/components/ui/toggle';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { EditScheduledPostDialog } from './EditScheduledPostDialog';
import { cn } from '@/lib/utils';

interface ScheduledPost {
  id: string;
  caption: string | null;
  scheduled_at: string;
  status: 'scheduled' | 'publishing' | 'published' | 'failed';
  error_message: string | null;
  created_at: string;
  getlate_post_id: string | null;
  project: {
    id: string;
    name: string;
    thumbnail_url: string | null;
  } | null;
  social_account: {
    platform: 'instagram' | 'tiktok' | 'facebook';
    platform_username: string | null;
  } | null;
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

const statusConfig = {
  scheduled: {
    label: 'Zaplanowany',
    variant: 'secondary' as const,
    icon: Clock,
    color: 'bg-blue-500',
  },
  publishing: {
    label: 'Publikowanie...',
    variant: 'default' as const,
    icon: Loader2,
    color: 'bg-yellow-500',
  },
  published: {
    label: 'Opublikowany',
    variant: 'default' as const,
    icon: CheckCircle2,
    color: 'bg-green-500',
  },
  failed: {
    label: 'Nieudany',
    variant: 'destructive' as const,
    icon: AlertCircle,
    color: 'bg-destructive',
  },
};

type ViewMode = 'calendar' | 'week' | 'list';

export function ScheduledPosts() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletePostId, setDeletePostId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingPost, setEditingPost] = useState<ScheduledPost | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [draggedPost, setDraggedPost] = useState<ScheduledPost | null>(null);
  const { retryPost, isRetrying } = useRetryPost();

  const fetchPosts = async () => {
    if (!user) return;
    
    try {
      // Use social_accounts_safe view to avoid exposing tokens
      const { data, error } = await supabase
        .from('scheduled_posts')
        .select(`
          id,
          caption,
          scheduled_at,
          status,
          error_message,
          created_at,
          getlate_post_id,
          project:projects(id, name, thumbnail_url),
          social_account:social_accounts_safe(platform, platform_username)
        `)
        .eq('user_id', user.id)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;
      setPosts((data as unknown as ScheduledPost[]) || []);
    } catch (error) {
      console.error('Error fetching scheduled posts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('scheduled-posts-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'scheduled_posts',
          filter: `user_id=eq.${user?.id}`,
        },
        () => {
          fetchPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleDelete = async () => {
    if (!deletePostId) return;
    
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('scheduled_posts')
        .delete()
        .eq('id', deletePostId);

      if (error) throw error;

      toast({
        title: 'Deleted',
        description: 'Scheduled post has been deleted',
      });
      fetchPosts();
    } catch (error) {
      console.error('Error deleting post:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete post',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
      setDeletePostId(null);
    }
  };

  const handleMovePost = async (postId: string, newDate: Date, preserveTime = true) => {
    const post = posts.find(p => p.id === postId);
    if (!post || post.status !== 'scheduled') return;

    let newScheduledAt: Date;
    if (preserveTime) {
      // Keep original time, just change the date
      const originalDate = new Date(post.scheduled_at);
      newScheduledAt = setMinutes(
        setHours(newDate, getHours(originalDate)),
        getMinutes(originalDate)
      );
    } else {
      // Use the exact date and time provided
      newScheduledAt = newDate;
    }

    try {
      const { error } = await supabase
        .from('scheduled_posts')
        .update({ scheduled_at: newScheduledAt.toISOString() })
        .eq('id', postId);

      if (error) throw error;

      toast({
        title: 'Moved',
        description: `Post moved to ${format(newScheduledAt, 'PPp', { locale: enUS })}`,
      });
      fetchPosts();
    } catch (error) {
      console.error('Error moving post:', error);
      toast({
        title: 'Error',
        description: 'Failed to move post',
        variant: 'destructive',
      });
    }
  };

  const getPostsForDay = (day: Date) => {
    return posts.filter(post => isSameDay(new Date(post.scheduled_at), day));
  };

  const getPostsForHour = (day: Date, hour: number) => {
    return posts.filter(post => {
      const postDate = new Date(post.scheduled_at);
      return isSameDay(postDate, day) && getHours(postDate) === hour;
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5" />
            Zaplanowane posty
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

  const upcomingPosts = posts.filter(p => p.status === 'scheduled' || p.status === 'publishing');
  const pastPosts = posts.filter(p => p.status === 'published' || p.status === 'failed');

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5" />
                Zaplanowane posty
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Widok kalendarza wszystkich zaplanowanych publikacji. Przeciągnij post, aby zmienić datę.
              </p>
            </div>
            <div className="flex gap-1 border rounded-lg p-1">
              <Toggle
                pressed={viewMode === 'calendar'}
                onPressedChange={() => setViewMode('calendar')}
                size="sm"
                aria-label="Widok miesięczny"
                title="Miesiąc"
              >
                <CalendarIcon className="w-4 h-4" />
              </Toggle>
              <Toggle
                pressed={viewMode === 'week'}
                onPressedChange={() => setViewMode('week')}
                size="sm"
                aria-label="Widok tygodniowy"
                title="Tydzień"
              >
                <LayoutGrid className="w-4 h-4" />
              </Toggle>
              <Toggle
                pressed={viewMode === 'list'}
                onPressedChange={() => setViewMode('list')}
                size="sm"
                aria-label="Widok listy"
                title="Lista"
              >
                <List className="w-4 h-4" />
              </Toggle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Brak zaplanowanych postów</p>
              <p className="text-sm">Zaplanuj publikację z biblioteki projektów</p>
            </div>
          ) : viewMode === 'calendar' ? (
            <CalendarView
              currentMonth={currentMonth}
              setCurrentMonth={setCurrentMonth}
              getPostsForDay={getPostsForDay}
              onEdit={setEditingPost}
              onDelete={setDeletePostId}
              draggedPost={draggedPost}
              setDraggedPost={setDraggedPost}
              onMovePost={(postId, date) => handleMovePost(postId, date, true)}
            />
          ) : viewMode === 'week' ? (
            <WeekView
              currentWeek={currentWeek}
              setCurrentWeek={setCurrentWeek}
              getPostsForHour={getPostsForHour}
              onEdit={setEditingPost}
              onDelete={setDeletePostId}
              draggedPost={draggedPost}
              setDraggedPost={setDraggedPost}
              onMovePost={(postId, date) => handleMovePost(postId, date, false)}
            />
          ) : (
            <div className="space-y-6">
              {upcomingPosts.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground">Upcoming</h4>
                  {upcomingPosts.map((post) => (
                    <PostCard 
                      key={post.id} 
                      post={post} 
                      onEdit={() => setEditingPost(post)}
                      onDelete={() => setDeletePostId(post.id)}
                      onRetry={() => retryPost(post.id, post.getlate_post_id)}
                      isRetrying={isRetrying(post.id)}
                    />
                  ))}
                </div>
              )}

              {pastPosts.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground">History</h4>
                  {pastPosts.slice(0, 5).map((post) => (
                    <PostCard 
                      key={post.id} 
                      post={post} 
                      onDelete={() => setDeletePostId(post.id)}
                      onRetry={() => retryPost(post.id, post.getlate_post_id)}
                      isRetrying={isRetrying(post.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deletePostId} onOpenChange={() => setDeletePostId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Usunąć zaplanowany post?</AlertDialogTitle>
            <AlertDialogDescription>
              Czy na pewno chcesz usunąć ten zaplanowany post? Tej akcji nie można cofnąć.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Usuwanie...' : 'Usuń'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <EditScheduledPostDialog
        open={!!editingPost}
        onOpenChange={(open) => !open && setEditingPost(null)}
        post={editingPost}
        onUpdated={fetchPosts}
      />
    </>
  );
}

interface CalendarViewProps {
  currentMonth: Date;
  setCurrentMonth: (date: Date) => void;
  getPostsForDay: (day: Date) => ScheduledPost[];
  onEdit: (post: ScheduledPost) => void;
  onDelete: (postId: string) => void;
  draggedPost: ScheduledPost | null;
  setDraggedPost: (post: ScheduledPost | null) => void;
  onMovePost: (postId: string, newDate: Date) => void;
}

function CalendarView({ 
  currentMonth, 
  setCurrentMonth, 
  getPostsForDay, 
  onEdit, 
  onDelete,
  draggedPost,
  setDraggedPost,
  onMovePost
}: CalendarViewProps) {
  const [dragOverDay, setDragOverDay] = useState<Date | null>(null);
  
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const handleDragStart = (e: DragEvent<HTMLDivElement>, post: ScheduledPost) => {
    if (post.status !== 'scheduled') {
      e.preventDefault();
      return;
    }
    setDraggedPost(post);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', post.id);
  };

  const handleDragEnd = () => {
    setDraggedPost(null);
    setDragOverDay(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, day: Date) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverDay(day);
  };

  const handleDragLeave = () => {
    setDragOverDay(null);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, day: Date) => {
    e.preventDefault();
    const postId = e.dataTransfer.getData('text/plain');
    if (postId && draggedPost) {
      onMovePost(postId, day);
    }
    setDraggedPost(null);
    setDragOverDay(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <h3 className="font-semibold">
          {format(currentMonth, 'LLLL yyyy', { locale: enUS })}
        </h3>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {draggedPost && (
        <div className="text-xs text-muted-foreground text-center py-1 bg-muted/50 rounded animate-pulse">
          Drag "{draggedPost.project?.name}" to a new day
        </div>
      )}

      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}
        
        {days.map((day) => {
          const dayPosts = getPostsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isToday = isSameDay(day, new Date());
          const isDragOver = dragOverDay && isSameDay(day, dragOverDay);
          const scheduledPosts = dayPosts.filter(p => p.status === 'scheduled');

          return (
            <div
              key={day.toISOString()}
              onDragOver={(e) => handleDragOver(e, day)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, day)}
              className={cn(
                'relative min-h-[80px] p-1 text-sm rounded-md border transition-all duration-200',
                !isCurrentMonth && 'text-muted-foreground/50 bg-muted/30 border-transparent',
                isCurrentMonth && 'bg-card border-transparent',
                isToday && 'ring-2 ring-primary ring-offset-1',
                isDragOver && 'border-primary border-2 bg-primary/10 scale-105',
                draggedPost && 'cursor-copy'
              )}
            >
              <span className={cn(
                'absolute top-1 left-2 text-xs',
                isToday && 'font-bold text-primary'
              )}>
                {format(day, 'd')}
              </span>
              <div className="mt-5 flex flex-col gap-0.5">
                {dayPosts.slice(0, 3).map((post) => {
                  const status = statusConfig[post.status];
                  const isDraggable = post.status === 'scheduled';
                  const isBeingDragged = draggedPost?.id === post.id;
                  
                  return (
                    <Popover key={post.id}>
                      <PopoverTrigger asChild>
                        <div
                          draggable={isDraggable}
                          onDragStart={(e) => handleDragStart(e, post)}
                          onDragEnd={handleDragEnd}
                          className={cn(
                            'text-[10px] truncate px-1 py-0.5 rounded text-white flex items-center gap-0.5 group',
                            status.color,
                            isDraggable && 'cursor-grab active:cursor-grabbing hover:opacity-80',
                            isBeingDragged && 'opacity-50'
                          )}
                          title={post.project?.name || 'Post'}
                        >
                          {isDraggable && (
                            <GripVertical className="w-2 h-2 opacity-0 group-hover:opacity-100 flex-shrink-0" />
                          )}
                          <span className="truncate">{post.project?.name?.slice(0, 10) || 'Post'}</span>
                        </div>
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-2" align="center">
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm px-2">
                            {format(day, 'EEEE, MMMM d', { locale: enUS })}
                          </h4>
                          <PostCard
                            post={post}
                            compact
                            onEdit={() => onEdit(post)}
                            onDelete={() => onDelete(post.id)}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  );
                })}
                {dayPosts.length > 3 && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="text-[10px] text-muted-foreground hover:text-foreground transition-colors">
                        +{dayPosts.length - 3} more
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-2" align="center">
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm px-2">
                          {format(day, 'EEEE, MMMM d', { locale: enUS })}
                        </h4>
                        <div className="max-h-64 overflow-auto space-y-2">
                          {dayPosts.map((post) => (
                            <PostCard
                              key={post.id}
                              post={post}
                              compact
                              onEdit={() => onEdit(post)}
                              onDelete={() => onDelete(post.id)}
                            />
                          ))}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Weekly View Component
interface WeekViewProps {
  currentWeek: Date;
  setCurrentWeek: (date: Date) => void;
  getPostsForHour: (day: Date, hour: number) => ScheduledPost[];
  onEdit: (post: ScheduledPost) => void;
  onDelete: (postId: string) => void;
  draggedPost: ScheduledPost | null;
  setDraggedPost: (post: ScheduledPost | null) => void;
  onMovePost: (postId: string, newDate: Date) => void;
}

function WeekView({ 
  currentWeek, 
  setCurrentWeek, 
  getPostsForHour, 
  onEdit, 
  onDelete,
  draggedPost,
  setDraggedPost,
  onMovePost
}: WeekViewProps) {
  const [dragOverSlot, setDragOverSlot] = useState<{ day: Date; hour: number } | null>(null);
  
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  
  // Show hours from 6 AM to 11 PM
  const hours = Array.from({ length: 18 }, (_, i) => i + 6);

  const handleDragStart = (e: DragEvent<HTMLDivElement>, post: ScheduledPost) => {
    if (post.status !== 'scheduled') {
      e.preventDefault();
      return;
    }
    setDraggedPost(post);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', post.id);
  };

  const handleDragEnd = () => {
    setDraggedPost(null);
    setDragOverSlot(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, day: Date, hour: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverSlot({ day, hour });
  };

  const handleDragLeave = () => {
    setDragOverSlot(null);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, day: Date, hour: number) => {
    e.preventDefault();
    const postId = e.dataTransfer.getData('text/plain');
    if (postId && draggedPost) {
      // Create new date with specific hour, keeping minutes from original
      const originalDate = new Date(draggedPost.scheduled_at);
      const newDate = setMinutes(setHours(day, hour), getMinutes(originalDate));
      onMovePost(postId, newDate);
    }
    setDraggedPost(null);
    setDragOverSlot(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <h3 className="font-semibold">
          {format(weekStart, 'MMM d', { locale: enUS })} - {format(addDays(weekStart, 6), 'MMM d, yyyy', { locale: enUS })}
        </h3>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {draggedPost && (
        <div className="text-xs text-muted-foreground text-center py-1 bg-muted/50 rounded animate-pulse">
          Drag "{draggedPost.project?.name}" to a new time
        </div>
      )}

      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Header with days */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] gap-px bg-border sticky top-0 z-10">
            <div className="bg-card p-2 text-xs font-medium text-muted-foreground text-center">
              Hour
            </div>
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              return (
                <div 
                  key={day.toISOString()} 
                  className={cn(
                    "bg-card p-2 text-center",
                    isToday && "bg-primary/10"
                  )}
                >
                  <div className="text-xs font-medium text-muted-foreground">
                    {format(day, 'EEE', { locale: enUS })}
                  </div>
                  <div className={cn(
                    "text-sm font-semibold",
                    isToday && "text-primary"
                  )}>
                    {format(day, 'd')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Time grid */}
          <div className="max-h-[500px] overflow-y-auto">
            {hours.map((hour) => (
              <div key={hour} className="grid grid-cols-[60px_repeat(7,1fr)] gap-px bg-border">
                <div className="bg-card p-1 text-xs text-muted-foreground text-center flex items-center justify-center">
                  {hour.toString().padStart(2, '0')}:00
                </div>
                {weekDays.map((day) => {
                  const hourPosts = getPostsForHour(day, hour);
                  const isCurrentHour = isSameDay(day, new Date()) && new Date().getHours() === hour;
                  const isDragOver = dragOverSlot && 
                    isSameDay(dragOverSlot.day, day) && 
                    dragOverSlot.hour === hour;

                  return (
                    <div
                      key={`${day.toISOString()}-${hour}`}
                      onDragOver={(e) => handleDragOver(e, day, hour)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, day, hour)}
                      className={cn(
                        'bg-card min-h-[50px] p-1 transition-all duration-200',
                        isCurrentHour && 'bg-primary/5 ring-1 ring-inset ring-primary/30',
                        isDragOver && 'bg-primary/20 scale-105',
                        draggedPost && 'cursor-copy'
                      )}
                    >
                      <div className="flex flex-col gap-0.5">
                        {hourPosts.map((post) => {
                          const status = statusConfig[post.status];
                          const isDraggable = post.status === 'scheduled';
                          const isBeingDragged = draggedPost?.id === post.id;
                          const PlatformIcon = post.social_account ? platformIcons[post.social_account.platform] : null;
                          
                          return (
                            <Popover key={post.id}>
                              <PopoverTrigger asChild>
                                <div
                                  draggable={isDraggable}
                                  onDragStart={(e) => handleDragStart(e, post)}
                                  onDragEnd={handleDragEnd}
                                  className={cn(
                                    'text-[10px] px-1 py-0.5 rounded text-white flex items-center gap-0.5 group cursor-pointer',
                                    status.color,
                                    isDraggable && 'cursor-grab active:cursor-grabbing hover:opacity-80',
                                    isBeingDragged && 'opacity-50'
                                  )}
                                  title={`${post.project?.name} - ${format(new Date(post.scheduled_at), 'HH:mm')}`}
                                >
                                  {isDraggable && (
                                    <GripVertical className="w-2 h-2 opacity-0 group-hover:opacity-100 flex-shrink-0" />
                                  )}
                                  {PlatformIcon && <PlatformIcon />}
                                  <span className="truncate text-[9px]">
                                    {format(new Date(post.scheduled_at), 'HH:mm')}
                                  </span>
                                </div>
                              </PopoverTrigger>
                              <PopoverContent className="w-80 p-2" align="center">
                                <div className="space-y-2">
                                  <h4 className="font-medium text-sm px-2">
                                    {format(day, 'EEEE, MMMM d', { locale: enUS })} at {format(new Date(post.scheduled_at), 'HH:mm')}
                                  </h4>
                                  <PostCard
                                    post={post}
                                    compact
                                    onEdit={() => onEdit(post)}
                                    onDelete={() => onDelete(post.id)}
                                  />
                                </div>
                              </PopoverContent>
                            </Popover>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface PostCardProps {
  post: ScheduledPost;
  onEdit?: () => void;
  onDelete: () => void;
  onRetry?: () => void;
  isRetrying?: boolean;
  compact?: boolean;
}

function PostCard({ post, onEdit, onDelete, onRetry, isRetrying, compact }: PostCardProps) {
  const status = statusConfig[post.status];
  const StatusIcon = status.icon;
  const PlatformIcon = post.social_account ? platformIcons[post.social_account.platform] : null;
  const isEditable = post.status === 'scheduled';
  const canRetry = post.status === 'failed' && onRetry;

  return (
    <div className={cn(
      "flex gap-3 p-3 rounded-lg border border-border bg-card",
      compact && "p-2",
      post.status === 'failed' && "border-destructive/50"
    )}>
      {post.project?.thumbnail_url && !compact && (
        <div className="w-16 h-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
          <img 
            src={post.project.thumbnail_url} 
            alt={post.project.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={cn("font-medium truncate", compact && "text-sm")}>
              {post.project?.name || 'Project deleted'}
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {PlatformIcon && <PlatformIcon />}
              <span className={cn(compact && "text-xs")}>{post.social_account?.platform_username}</span>
            </div>
          </div>
          <Badge variant={status.variant} className={cn("flex items-center gap-1 flex-shrink-0", compact && "text-xs")}>
            <StatusIcon className={cn("w-3 h-3", post.status === 'publishing' && 'animate-spin')} />
            {!compact && status.label}
          </Badge>
        </div>
        {post.caption && !compact && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.caption}</p>
        )}
        <div className="flex items-center justify-between mt-2">
          <p className={cn("text-xs text-muted-foreground", compact && "text-[10px]")}>
            {format(new Date(post.scheduled_at), compact ? 'HH:mm' : 'PPp', { locale: enUS })}
          </p>
          <div className="flex gap-1">
            {canRetry && (
              <Button 
                variant="outline" 
                size="sm" 
                className={cn("h-6 gap-1 text-xs", compact && "h-5 text-[10px] px-1")}
                onClick={onRetry}
                disabled={isRetrying}
              >
                <RotateCcw className={cn("w-3 h-3", isRetrying && "animate-spin")} />
                {!compact && (isRetrying ? 'Retrying...' : 'Retry')}
              </Button>
            )}
            {isEditable && (
              <>
                {onEdit && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 p-0"
                    onClick={onEdit}
                  >
                    <Pencil className="w-3 h-3" />
                  </Button>
                )}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                  onClick={onDelete}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </>
            )}
          </div>
        </div>
        {post.error_message && !compact && (
          <div className="mt-2 p-2 rounded bg-destructive/10 border border-destructive/20">
            <p className="text-xs text-destructive">{post.error_message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
