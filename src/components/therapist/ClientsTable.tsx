import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { MoreHorizontal, Eye, Play } from 'lucide-react';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ClientsTableProps {
  clients: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl?: string | null;
    status: string;
    lastSession?: string | null;
    planStatus?: string | null;
  }>;
}

export function ClientsTable({ clients }: ClientsTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'PAUSED': return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';
      case 'TERMINATED': return 'bg-red-100 text-red-700 hover:bg-red-100';
      default: return 'bg-gray-100 text-gray-700 hover:bg-gray-100';
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Session</TableHead>
            <TableHead>Treatment Plan</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={client.avatarUrl || ''} />
                    <AvatarFallback>{client.firstName[0]}{client.lastName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{client.firstName} {client.lastName}</div>
                    <div className="text-sm text-muted-foreground">{client.email}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className={getStatusColor(client.status)}>
                  {client.status}
                </Badge>
              </TableCell>
              <TableCell>
                {client.lastSession 
                  ? format(new Date(client.lastSession), 'MMM d, yyyy') 
                  : <span className="text-muted-foreground">Never</span>}
              </TableCell>
              <TableCell>
                <span className={!client.planStatus ? 'text-muted-foreground' : ''}>
                  {client.planStatus || 'None'}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button size="sm" variant="ghost" asChild>
                    <Link href={`/therapist/clients/${client.id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/therapist/sessions/new?clientId=${client.id}`}>
                          <Play className="mr-2 h-4 w-4" /> Start Session
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>Edit Details</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

