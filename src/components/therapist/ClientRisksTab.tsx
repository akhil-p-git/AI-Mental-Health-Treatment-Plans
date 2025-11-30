import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

interface ClientRisksTabProps {
  client: any;
}

export function ClientRisksTab({ client }: ClientRisksTabProps) {
  const riskFlags: any[] = []; // client.riskFlags || []; 

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Risk Flags</h3>
        <div className="flex gap-2">
          <Badge variant="outline" className="cursor-pointer">Unreviewed</Badge>
          <Badge variant="secondary" className="cursor-pointer">Dismissed</Badge>
          <Badge variant="default" className="cursor-pointer">Confirmed</Badge>
        </div>
      </div>

      {riskFlags.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-slate-50 rounded-lg border border-dashed">
          <div className="bg-green-100 p-3 rounded-full mb-4">
            <CheckCircle className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="text-lg font-medium mb-1">No Risk Flags</h3>
          <p className="text-muted-foreground text-center">
            No unreviewed risk flags have been detected for this client.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {riskFlags.map((flag: any) => (
            <Card key={flag.id} className="border-l-4 border-l-red-500">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">{flag.severity}</Badge>
                    <span className="font-medium text-sm">{flag.category}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(flag.createdAt), 'PPP p')}
                  </span>
                </div>
                <p className="text-sm italic bg-slate-50 p-3 rounded border mb-3">
                  "{flag.flaggedText}"
                </p>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-muted-foreground">
                    Detected in session: {format(new Date(flag.transcript.session.scheduledAt), 'PPP')}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">Dismiss</Button>
                    <Button size="sm" variant="destructive">Confirm Risk</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
