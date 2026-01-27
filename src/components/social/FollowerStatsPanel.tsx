import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Users, RefreshCw, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useFollowerStats, AccountFollowerHistory } from '@/hooks/useFollowerStats';
import { useGetlateAccounts } from '@/hooks/useGetlateAccounts';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export function FollowerStatsPanel() {
  const { stats, loading, error, requiresAddon, refetch, getAccountHistory } = useFollowerStats();
  const { accounts } = useGetlateAccounts();
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountHistory, setAccountHistory] = useState<AccountFollowerHistory | null>(null);

  useEffect(() => {
    if (selectedAccountId) {
      getAccountHistory(selectedAccountId).then(setAccountHistory);
    }
  }, [selectedAccountId]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const renderGrowthBadge = (change: number) => {
    if (change > 0) {
      return (
        <Badge variant="default" className="gap-1 bg-green-500/10 text-green-600 hover:bg-green-500/20">
          <TrendingUp className="w-3 h-3" />
          +{formatNumber(change)}
        </Badge>
      );
    } else if (change < 0) {
      return (
        <Badge variant="destructive" className="gap-1">
          <TrendingDown className="w-3 h-3" />
          {formatNumber(change)}
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1">
        <Minus className="w-3 h-3" />
        0
      </Badge>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  // Show addon required message
  if (requiresAddon) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Wzrost obserwujących
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Lock className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
            <p className="font-medium text-muted-foreground">Funkcja Premium</p>
            <p className="text-sm text-muted-foreground mt-1">
              Śledzenie statystyk obserwujących wymaga dodatku Analytics w Getlate.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Wzrost obserwujących
          </CardTitle>
          <CardDescription>
            Śledź wzrost liczby obserwujących na swoich kontach. Dane zbierane automatycznie co 24 godziny.
          </CardDescription>
        </div>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {accounts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Brak połączonych kont</p>
            <p className="text-sm">Połącz konta, aby śledzić wzrost obserwujących</p>
          </div>
        ) : (
          <>
            {/* Account selector */}
            <div className="flex flex-wrap gap-2">
              {accounts.map(account => (
                <Button
                  key={account.id}
                  variant={selectedAccountId === account.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedAccountId(account.id)}
                  className="capitalize"
                >
                  {account.platform} - @{account.username}
                </Button>
              ))}
            </div>

            {/* Stats display */}
            {accountHistory ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold">{formatNumber(accountHistory.currentFollowers)}</p>
                    <p className="text-xs text-muted-foreground">Obecni obserwujący</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-center gap-1">
                      {renderGrowthBadge(accountHistory.growth.weekly)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Ten tydzień</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-center gap-1">
                      {renderGrowthBadge(accountHistory.growth.monthly)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Ten miesiąc</p>
                  </div>
                </div>

                {/* Chart */}
                {accountHistory.history.length > 1 && (
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={accountHistory.history.slice(-30)}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 10 }}
                          tickFormatter={(date) => new Date(date).toLocaleDateString('pl', { month: 'short', day: 'numeric' })}
                        />
                        <YAxis 
                          tick={{ fontSize: 10 }}
                          tickFormatter={formatNumber}
                          domain={['dataMin - 100', 'dataMax + 100']}
                        />
                        <Tooltip 
                          formatter={(value: number) => [formatNumber(value), 'Obserwujący']}
                          labelFormatter={(date) => new Date(date).toLocaleDateString('pl-PL')}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="count" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            ) : selectedAccountId ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Brak danych historycznych</p>
                <p className="text-xs">Statystyki będą zbierane automatycznie</p>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Wybierz konto, aby zobaczyć statystyki</p>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
