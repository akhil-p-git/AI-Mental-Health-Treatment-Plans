'use client';

import { useClientDetail } from '@/hooks/useClientDetail';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ClientOverviewTab } from '@/components/therapist/ClientOverviewTab';
import { ClientSessionsTab } from '@/components/therapist/ClientSessionsTab';
import { ClientPlanTab } from '@/components/therapist/ClientPlanTab';
import { ClientRisksTab } from '@/components/therapist/ClientRisksTab';
import { ClientNotesTab } from '@/components/therapist/ClientNotesTab';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MessageSquare, MoreHorizontal, Phone } from 'lucide-react';
import { useParams } from 'next/navigation';

export default function ClientDetailPage() {
  const params = useParams();
  const clientId = params.clientId as string;
  const { data: client, isLoading, isError } = useClientDetail(clientId);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !client) {
    return (
      <div className="flex h-screen items-center justify-center text-red-500">
        Failed to load client details.
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={client.avatarUrl || ''} />
              <AvatarFallback>{client.firstName[0]}{client.lastName[0]}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">{client.firstName} {client.lastName}</h1>
              <p className="text-muted-foreground">{client.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-green-100 text-green-800 hover:bg-green-100">
                  {client.status}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon">
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <MessageSquare className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
            <TabsTrigger value="plan">Treatment Plan</TabsTrigger>
            <TabsTrigger value="risks">Risk Flags</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <ClientOverviewTab client={client} />
          </TabsContent>

          <TabsContent value="sessions">
            <ClientSessionsTab client={client} />
          </TabsContent>

          <TabsContent value="plan">
            <ClientPlanTab client={client} />
          </TabsContent>

          <TabsContent value="risks">
            <ClientRisksTab client={client} />
          </TabsContent>

          <TabsContent value="notes">
            <ClientNotesTab client={client} />
          </TabsContent>
        </Tabs>
      </div>
    </ErrorBoundary>
  );
}


