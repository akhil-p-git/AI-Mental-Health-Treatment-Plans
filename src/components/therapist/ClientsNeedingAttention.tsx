import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface ClientAttentionItem {
  id: string;
  name: string;
  avatarUrl?: string | null;
  reason: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface ClientsNeedingAttentionProps {
  clients: ClientAttentionItem[];
}

export function ClientsNeedingAttention({ clients }: ClientsNeedingAttentionProps) {
  return (
    <Card className="col-span-1 md:col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Needs Attention</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {clients.length === 0 ? (
            <p className="text-sm text-muted-foreground">All clients are up to date.</p>
          ) : (
            clients.map((client) => (
              <div
                key={client.id}
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center space-x-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={client.avatarUrl || ''} />
                    <AvatarFallback>{client.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{client.name}</p>
                    <p className="text-xs text-muted-foreground">{client.reason}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={client.priority === 'HIGH' ? 'destructive' : 'secondary'}>
                    {client.priority}
                  </Badge>
                  <Button size="icon" variant="ghost" asChild className="h-8 w-8">
                    <Link href={`/therapist/clients/${client.id}`}>
                      <ArrowRight className="h-4 w-4" />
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

