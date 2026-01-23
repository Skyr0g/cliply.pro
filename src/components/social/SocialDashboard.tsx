import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SocialAccounts } from './SocialAccounts';
import { ScheduledPosts } from './ScheduledPosts';
import { PostStatistics } from './PostStatistics';
import { QueueManager } from './QueueManager';
import { ProfileManager } from './ProfileManager';
import { BulkUploader } from './BulkUploader';
import { FollowerStatsPanel } from './FollowerStatsPanel';
import { CampaignManager } from './CampaignManager';
import { CampaignCalendar } from './CampaignCalendar';
import { Users, Calendar, BarChart3, Settings2, Upload, Clock, Palette, TrendingUp, Layers } from 'lucide-react';

export function SocialDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Social Media</h2>
        <p className="text-muted-foreground">
          Manage accounts, schedule posts and track statistics
        </p>
      </div>

      <Tabs defaultValue="accounts" className="w-full">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="accounts" className="gap-2">
            <Users className="w-4 h-4 hidden sm:block" />
            Konta
          </TabsTrigger>
          <TabsTrigger value="campaigns" className="gap-2">
            <Layers className="w-4 h-4 hidden sm:block" />
            Kampanie
          </TabsTrigger>
          <TabsTrigger value="scheduling" className="gap-2">
            <Calendar className="w-4 h-4 hidden sm:block" />
            Harmonogram
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="w-4 h-4 hidden sm:block" />
            Analityka
          </TabsTrigger>
          <TabsTrigger value="tools" className="gap-2">
            <Settings2 className="w-4 h-4 hidden sm:block" />
            Narzędzia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <SocialAccounts />
            <ProfileManager />
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-6 mt-6">
          <CampaignCalendar />
          <CampaignManager />
        </TabsContent>

        <TabsContent value="scheduling" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <ScheduledPosts />
            <QueueManager />
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <PostStatistics />
            <FollowerStatsPanel />
          </div>
        </TabsContent>

        <TabsContent value="tools" className="space-y-6 mt-6">
          {/* Tools overview cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Upload className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Bulk Upload</p>
                    <p className="text-sm text-muted-foreground">CSV import</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-accent/10 to-accent/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Clock className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium">Auto Queues</p>
                    <p className="text-sm text-muted-foreground">Time slots</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-secondary/10">
                    <Palette className="w-5 h-5 text-secondary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">Profiles</p>
                    <p className="text-sm text-muted-foreground">Brand org</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-accent/10 to-accent/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <TrendingUp className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">Analytics</p>
                    <p className="text-sm text-muted-foreground">Growth track</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bulk uploader */}
          <BulkUploader />

          {/* Help card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Tips</CardTitle>
              <CardDescription>Get the most out of your social media tools</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">📅 Publishing Queues:</span>
                  Set up automatic time slots (e.g., Mon-Fri at 9:00 AM) and posts will be scheduled automatically.
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">📤 Bulk Upload:</span>
                  Upload up to 100 posts at once via CSV. Download the template to see the required format.
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">🎨 Brand Profiles:</span>
                  Organize accounts by brand or project for easier management across multiple clients.
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">🔄 Failed Posts:</span>
                  If a post fails, use the Retry button to attempt publishing again without recreating it.
                </li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
