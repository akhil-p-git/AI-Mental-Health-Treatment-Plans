import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Calendar, AlertTriangle, FileText, Clock } from 'lucide-react';

interface ClientOverviewProps {
  client: any; // Replace with proper type
}

export function ClientOverviewTab({ client }: ClientOverviewProps) {
  const currentPlan = client.activePlan?.currentVersion;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Demographics Card */}
      <Card>
        <CardHeader>
          <CardTitle>Demographics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Date of Birth</p>
              <p>{client.dateOfBirth ? format(new Date(client.dateOfBirth), 'PP') : 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Phone</p>
              <p>{client.phone || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Emergency Contact</p>
              <p>{client.emergencyContact || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Emergency Phone</p>
              <p>{client.emergencyPhone || 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Relationship Status */}
      <Card>
        <CardHeader>
          <CardTitle>Relationship Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Status</span>
            <Badge variant="outline">{client.status}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Start Date</span>
            <span>{client.startDate ? format(new Date(client.startDate), 'PP') : 'N/A'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Sessions Completed</span>
            <span>{client.recentSessions.length}</span>
          </div>
        </CardContent>
      </Card>

      {/* Current Plan Summary */}
      <Card className="md:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Current Treatment Plan</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {currentPlan ? (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm mb-2">Diagnosis</h4>
                <p className="text-sm text-muted-foreground">{currentPlan.diagnosis || 'None recorded'}</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2">Presenting Concerns</h4>
                <div className="flex flex-wrap gap-2">
                  {currentPlan.presentingConcerns.map((concern: string, i: number) => (
                    <Badge key={i} variant="secondary">{concern}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2">Active Goals</h4>
                <ul className="list-disc pl-4 text-sm space-y-1">
                  {currentPlan.goals.filter((g: any) => g.status === 'IN_PROGRESS').map((goal: any, i: number) => (
                    <li key={i}>{goal.description}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              No active treatment plan.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Risk Assessment Summary */}
      <Card className="md:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Risk Assessment Summary</CardTitle>
          <AlertTriangle className={`h-4 w-4 ${client.riskCount > 0 ? 'text-red-500' : 'text-muted-foreground'}`} />
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="text-2xl font-bold">{client.riskCount}</div>
            <p className="text-sm text-muted-foreground">Unreviewed risk flags detected in sessions.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


