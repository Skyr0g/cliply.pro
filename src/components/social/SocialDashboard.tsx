import { SocialAccounts } from './SocialAccounts';
import { ScheduledPosts } from './ScheduledPosts';
import { PostStatistics } from './PostStatistics';

export function SocialDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Social Media</h2>
        <p className="text-muted-foreground">
          Zarządzaj kontami, planuj publikacje i śledź statystyki
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <SocialAccounts />
          <ScheduledPosts />
        </div>
        <div>
          <PostStatistics />
        </div>
      </div>
    </div>
  );
}
