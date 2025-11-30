import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, FileText, UserPlus, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface ActivityItem {
  id: string;
  type: 'RISK_FLAG' | 'PLAN_GENERATED' | 'CLIENT_JOINED' | 'SESSION_COMPLETED';
  title: string;
  description: string;
  timestamp: string; // ISO date string
  link: string;
}

interface RecentActivityFeedProps {
  activity: ActivityItem[];
}

const activityIcons = {
  RISK_FLAG: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-100' },
  PLAN_GENERATED: { icon: FileText, color: 'text-blue-500', bg: 'bg-blue-100' },
  CLIENT_JOINED: { icon: UserPlus, color: 'text-green-500', bg: 'bg-green-100' },
  SESSION_COMPLETED: { icon: CheckCircle, color: 'text-purple-500', bg: 'bg-purple-100' },
};

export function RecentActivityFeed({ activity }: RecentActivityFeedProps) {
  return (
    <Card className="col-span-1 md:col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent activity.</p>
          ) : (
            activity.map((item) => {
              const style = activityIcons[item.type] || activityIcons.PLAN_GENERATED;
              const Icon = style.icon;

              return (
                <Link
                  key={item.id}
                  href={item.link}
                  className="flex items-start space-x-4 hover:bg-muted/50 p-2 rounded-md transition-colors -mx-2"
                >
                  <div className={`rounded-full p-2 ${style.bg}`}>
                    <Icon className={`h-4 w-4 ${style.color}`} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}

