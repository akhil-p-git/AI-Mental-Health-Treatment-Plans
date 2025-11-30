import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface ClientSessionsTabProps {
  client: any;
}

export function ClientSessionsTab({ client }: ClientSessionsTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Session History</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Upload Transcript
          </Button>
          <Button size="sm" asChild>
            <Link href={`/therapist/sessions/new?clientId=${client.id}`}>
              <Plus className="mr-2 h-4 w-4" />
              New Session
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {client.recentSessions.map((session: any) => (
              <div key={session.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {session.scheduledAt ? format(new Date(session.scheduledAt), 'PPP') : 'Unscheduled'}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {session.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {session.sessionType || 'Regular Session'} • {session.durationMinutes || 50} min
                  </p>
                </div>
                <div className="text-right">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/therapist/sessions/${session.id}`}>View</Link>
                  </Button>
                </div>
              </div>
            ))}
            {client.recentSessions.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No sessions recorded yet.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


