import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SocialAccounts } from './SocialAccounts';
import { ScheduledPosts } from './ScheduledPosts';
import { PostStatistics } from './PostStatistics';
import { QueueManager } from './QueueManager';
import { ProfileManager } from './ProfileManager';
import { BulkUploader } from './BulkUploader';
import { FollowerStatsPanel } from './FollowerStatsPanel';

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
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="accounts">Accounts</TabsTrigger>
          <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="tools">Tools</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <SocialAccounts />
            <ProfileManager />
          </div>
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
          <BulkUploader />
        </TabsContent>
      </Tabs>
    </div>
  );
}
