import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Play, FileText, Upload } from 'lucide-react';
import Link from 'next/link';

interface Session {
  id: string;
  clientName: string;
  clientAvatar?: string | null;
  time: string; // ISO date string
  sessionNumber?: number | null;
  status: string;
}

interface UpcomingSessionsListProps {
  sessions: Session[];
}

export function UpcomingSessionsList({ sessions }: UpcomingSessionsListProps) {
  return (
    <Card className="col-span-1 md:col-span-2 lg:col-span-3">
      <CardHeader>
        <CardTitle>Upcoming Sessions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming sessions scheduled.</p>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={session.clientAvatar || ''} />
                    <AvatarFallback>{session.clientName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{session.clientName}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(session.time), 'PPP p')} • Session #{session.sessionNumber || '-'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/therapist/sessions/${session.id}`}>
                      <Play className="mr-2 h-4 w-4" /> Start
                    </Link>
                  </Button>
                  <Button size="sm" variant="ghost" asChild>
                    <Link href={`/therapist/clients/${session.id}`}>
                      <FileText className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

