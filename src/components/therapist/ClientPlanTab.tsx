import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, History, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ClientPlanTabProps {
  client: any;
}

export function ClientPlanTab({ client }: ClientPlanTabProps) {
  const currentPlan = client.activePlan?.currentVersion;

  if (!currentPlan) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-slate-50 rounded-lg border border-dashed">
        <h3 className="text-lg font-medium mb-2">No Active Treatment Plan</h3>
        <p className="text-muted-foreground mb-6 max-w-md text-center">
          Create a new treatment plan manually or generate one based on recent session transcripts.
        </p>
        <div className="flex gap-4">
          <Button>Create Plan Manually</Button>
          <Button variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Generate with AI
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Plan Content */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium">Active Plan (v{currentPlan.versionNumber})</h3>
          <Button variant="outline" size="sm">
            <Edit className="mr-2 h-4 w-4" />
            Edit Plan
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Clinical Formulation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Diagnosis</h4>
              <p>{currentPlan.diagnosis || 'None'}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Presenting Concerns</h4>
              <div className="flex flex-wrap gap-2">
                {currentPlan.presentingConcerns.map((c: string, i: number) => (
                  <Badge key={i} variant="secondary">{c}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Goals & Objectives</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {currentPlan.goals.map((goal: any, i: number) => (
                <li key={i} className="border-b pb-4 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-medium">{goal.description}</p>
                    <Badge variant={goal.status === 'COMPLETED' ? 'default' : 'outline'}>
                      {goal.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Target Date: {goal.targetDate}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Interventions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-4 space-y-2">
              {currentPlan.interventions.map((intervention: any, i: number) => (
                <li key={i}>
                  <span className="font-medium">{intervention.description}</span>
                  <span className="text-muted-foreground text-sm ml-2">({intervention.frequency})</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar / Metadata */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plan Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button variant="secondary" className="w-full justify-start">
              <RefreshCw className="mr-2 h-4 w-4" />
              Update with AI
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <History className="mr-2 h-4 w-4" />
              View Version History
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


