import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { BarChart3, Eye, Heart, MessageCircle, Share2, Users, TrendingUp, Instagram, Facebook } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface PostWithStats {
  id: string;
  scheduled_at: string;
  status: string;
  project: {
    name: string;
    thumbnail_url: string | null;
  } | null;
  social_account: {
    platform: 'instagram' | 'tiktok' | 'facebook';
    platform_username: string | null;
  } | null;
  statistics: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
    reach: number;
    new_followers: number;
    fetched_at: string;
  }[];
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

export function PostStatistics() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPostId, setSelectedPostId] = useState<string>('');

  useEffect(() => {
    fetchPublishedPosts();
  }, [user]);

  const fetchPublishedPosts = async () => {
    if (!user) return;
    
    try {
      // Use social_accounts_safe view to avoid exposing tokens
      const { data, error } = await supabase
        .from('scheduled_posts')
        .select(`
          id,
          scheduled_at,
          status,
          project:projects(name, thumbnail_url),
          social_account:social_accounts_safe(platform, platform_username),
          statistics:post_statistics(views, likes, comments, shares, reach, new_followers, fetched_at)
        `)
        .eq('user_id', user.id)
        .eq('status', 'published')
        .order('scheduled_at', { ascending: false });

      if (error) throw error;
      
      const postsData = (data as unknown as PostWithStats[]) || [];
      setPosts(postsData);
      if (postsData.length > 0 && !selectedPostId) {
        setSelectedPostId(postsData[0].id);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedPost = posts.find(p => p.id === selectedPostId);
  const latestStats = selectedPost?.statistics?.[0];

  const stats = [
    { label: 'Wyświetlenia', value: latestStats?.views || 0, icon: Eye, color: 'text-blue-500' },
    { label: 'Polubienia', value: latestStats?.likes || 0, icon: Heart, color: 'text-red-500' },
    { label: 'Komentarze', value: latestStats?.comments || 0, icon: MessageCircle, color: 'text-green-500' },
    { label: 'Udostępnienia', value: latestStats?.shares || 0, icon: Share2, color: 'text-purple-500' },
    { label: 'Zasięg', value: latestStats?.reach || 0, icon: TrendingUp, color: 'text-orange-500' },
    { label: 'Nowi obserwujący', value: latestStats?.new_followers || 0, icon: Users, color: 'text-cyan-500' },
  ];

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Statystyki postów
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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Statystyki postów
        </CardTitle>
        <CardDescription>
          Wyświetlenia, polubienia, komentarze i zasięg opublikowanych postów. Dane aktualizowane automatycznie.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {posts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Brak opublikowanych postów</p>
            <p className="text-sm">Statystyki pojawią się po opublikowaniu pierwszego posta</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Post selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Wybierz post</label>
              <Select value={selectedPostId} onValueChange={setSelectedPostId}>
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz post" />
                </SelectTrigger>
                <SelectContent>
                  {posts.map((post) => {
                    const PlatformIcon = post.social_account ? platformIcons[post.social_account.platform] : null;
                    return (
                      <SelectItem key={post.id} value={post.id}>
                        <div className="flex items-center gap-2">
                          {PlatformIcon && <PlatformIcon />}
                          <span>{post.project?.name || 'Post'}</span>
                          <span className="text-muted-foreground">
                            - {format(new Date(post.scheduled_at), 'd MMM yyyy', { locale: pl })}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Stats grid */}
            {selectedPost && (
              <>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  {selectedPost.project?.thumbnail_url && (
                    <img 
                      src={selectedPost.project.thumbnail_url}
                      alt={selectedPost.project.name}
                      className="w-12 h-12 rounded-md object-cover"
                    />
                  )}
                  <div>
                    <p className="font-medium">{selectedPost.project?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Opublikowano: {format(new Date(selectedPost.scheduled_at), 'd MMM yyyy, HH:mm', { locale: pl })}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div key={stat.label} className="p-4 rounded-lg border border-border bg-card">
                        <div className="flex items-center gap-2 mb-2">
                          <Icon className={`w-4 h-4 ${stat.color}`} />
                          <span className="text-sm text-muted-foreground">{stat.label}</span>
                        </div>
                        <p className="text-2xl font-bold">
                          {stat.value.toLocaleString('pl-PL')}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {latestStats?.fetched_at && (
                  <p className="text-xs text-muted-foreground text-center">
                    Ostatnia aktualizacja: {format(new Date(latestStats.fetched_at), 'd MMM yyyy, HH:mm', { locale: pl })}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
