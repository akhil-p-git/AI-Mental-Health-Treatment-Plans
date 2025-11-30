import { useQuery } from '@tanstack/react-query';

interface DashboardData {
  stats: {
    clientCount: number;
    sessionsThisWeek: number;
    plansNeedingReview: number;
    unreviewedRiskFlags: number;
  };
  upcomingSessions: Array<{
    id: string;
    clientName: string;
    clientAvatar?: string;
    time: string;
    sessionNumber?: number;
    status: string;
  }>;
  recentActivity: Array<{
    id: string;
    type: 'RISK_FLAG' | 'PLAN_GENERATED' | 'CLIENT_JOINED' | 'SESSION_COMPLETED';
    title: string;
    description: string;
    timestamp: string;
    link: string;
  }>;
  clientsNeedingAttention: Array<{
    id: string;
    name: string;
    avatarUrl?: string;
    reason: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
}

export function useDashboard() {
  return useQuery<DashboardData>({
    queryKey: ['therapist-dashboard'],
    queryFn: async () => {
      const res = await fetch('/api/therapist/dashboard');
      if (!res.ok) {
        throw new Error('Failed to fetch dashboard data');
      }
      return res.json();
    },
    refetchInterval: 60000, // Refetch every minute
  });
}

