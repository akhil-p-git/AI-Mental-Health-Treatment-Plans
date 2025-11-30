'use client';

import { useDashboard } from '@/hooks/useDashboard';
import { QuickStatsCard } from '@/components/therapist/QuickStatsCard';
import { UpcomingSessionsList } from '@/components/therapist/UpcomingSessionsList';
import { RecentActivityFeed } from '@/components/therapist/RecentActivityFeed';
import { ClientsNeedingAttention } from '@/components/therapist/ClientsNeedingAttention';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { useAuth } from '@/hooks/useAuth';

export default function TherapistDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-destructive">Failed to load dashboard data. Please try again.</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-muted-foreground">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <QuickStatsCard stats={data.stats} />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <UpcomingSessionsList sessions={data.upcomingSessions} />
            <RecentActivityFeed activity={data.recentActivity} />
          </div>
          <div>
            <ClientsNeedingAttention clients={data.clientsNeedingAttention} />
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

