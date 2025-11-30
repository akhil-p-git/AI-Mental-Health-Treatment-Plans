import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, FileText, AlertTriangle } from 'lucide-react';

interface QuickStatsProps {
  stats: {
    clientCount: number;
    sessionsThisWeek: number;
    plansNeedingReview: number;
    unreviewedRiskFlags: number;
  };
}

export function QuickStatsCard({ stats }: QuickStatsProps) {
  const items = [
    {
      title: 'Active Clients',
      value: stats.clientCount,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-100',
    },
    {
      title: 'Sessions This Week',
      value: stats.sessionsThisWeek,
      icon: Calendar,
      color: 'text-purple-600',
      bg: 'bg-purple-100',
    },
    {
      title: 'Plans to Review',
      value: stats.plansNeedingReview,
      icon: FileText,
      color: 'text-orange-600',
      bg: 'bg-orange-100',
    },
    {
      title: 'Risk Flags',
      value: stats.unreviewedRiskFlags,
      icon: AlertTriangle,
      color: 'text-red-600',
      bg: 'bg-red-100',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.title}
              </CardTitle>
              <div className={`rounded-full p-2 ${item.bg}`}>
                <Icon className={`h-4 w-4 ${item.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

