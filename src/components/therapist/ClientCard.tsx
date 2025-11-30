import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, FileText, Eye, MoreHorizontal, Play } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ClientCardProps {
  client: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl?: string | null;
    status: string;
    lastSession?: string | null;
    planStatus?: string | null;
  };
}

export function ClientCard({ client }: ClientCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'PAUSED': return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';
      case 'TERMINATED': return 'bg-red-100 text-red-700 hover:bg-red-100';
      default: return 'bg-gray-100 text-gray-700 hover:bg-gray-100';
    }
  };

  const getPlanStatusColor = (status: string | null) => {
    switch (status) {
      case 'ACTIVE': return 'text-green-600';
      case 'DRAFT': return 'text-orange-600';
      case 'ARCHIVED': return 'text-gray-500';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={client.avatarUrl || ''} />
              <AvatarFallback>{client.firstName[0]}{client.lastName[0]}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-lg">{client.firstName} {client.lastName}</h3>
              <p className="text-sm text-muted-foreground">{client.email}</p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="-mr-2">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Edit Details</DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">Archive Client</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Status</span>
            <Badge variant="secondary" className={getStatusColor(client.status)}>
              {client.status}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Last Session
            </span>
            <span>
              {client.lastSession 
                ? format(new Date(client.lastSession), 'MMM d, yyyy') 
                : 'No sessions yet'}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <FileText className="h-4 w-4" /> Treatment Plan
            </span>
            <span className={`font-medium ${getPlanStatusColor(client.planStatus ?? null)}`}>
              {client.planStatus || 'No Plan'}
            </span>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="bg-slate-50 p-4 gap-2">
        <Button variant="outline" className="w-full" asChild>
          <Link href={`/therapist/clients/${client.id}`}>
            <Eye className="mr-2 h-4 w-4" /> View
          </Link>
        </Button>
        <Button className="w-full" asChild>
          <Link href={`/therapist/sessions/new?clientId=${client.id}`}>
            <Play className="mr-2 h-4 w-4" /> Session
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
