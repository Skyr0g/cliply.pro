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
        <h2 className="text-2xl font-bold mb-2">Media społecznościowe</h2>
        <p className="text-muted-foreground">
          Zarządzaj kontami, planuj posty i śledź statystyki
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
                    <p className="font-medium">Masowy upload</p>
                    <p className="text-sm text-muted-foreground">Import CSV</p>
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
                    <p className="font-medium">Auto-kolejki</p>
                    <p className="text-sm text-muted-foreground">Sloty czasowe</p>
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
                    <p className="font-medium">Profile marek</p>
                    <p className="text-sm text-muted-foreground">Organizacja</p>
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
                    <p className="font-medium">Analityka</p>
                    <p className="text-sm text-muted-foreground">Śledzenie wzrostu</p>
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
              <CardTitle className="text-lg">Szybkie wskazówki</CardTitle>
              <CardDescription>Wykorzystaj w pełni swoje narzędzia social media</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">📅 Kolejki publikacji:</span>
                  Ustaw automatyczne sloty czasowe (np. Pon-Pt o 9:00), a posty będą planowane automatycznie.
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">📤 Masowy upload:</span>
                  Wgraj do 100 postów naraz przez CSV. Pobierz szablon, aby zobaczyć wymagany format.
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">🎨 Profile marek:</span>
                  Organizuj konta według marki lub projektu, aby łatwiej zarządzać wieloma klientami.
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-medium text-foreground">🔄 Nieudane posty:</span>
                  Jeśli post się nie opublikował, użyj przycisku Ponów, aby spróbować ponownie bez tworzenia od nowa.
                </li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
