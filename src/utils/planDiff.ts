import type {
  Goal,
  Intervention,
  TreatmentPlanContent,
} from '@/types/plan';

export interface PlanDiff {
  goalsAdded: Goal[];
  goalsModified: { goalId: string; changes: string }[];
  goalsCompleted: string[];
  interventionsAdded: Intervention[];
  interventionsRemoved: Intervention[];
  riskLevelChange: { from: string; to: string } | null;
  summary: string;
}

export function generatePlanDiff(
  previousVersion: TreatmentPlanContent,
  newVersion: TreatmentPlanContent
): PlanDiff {
  const goalsAdded = findGoalsAdded(previousVersion.goals, newVersion.goals);
  const { goalsModified, goalsCompleted } = findGoalChanges(
    previousVersion.goals,
    newVersion.goals
  );
  const { interventionsAdded, interventionsRemoved } = findInterventionChanges(
    previousVersion.interventions,
    newVersion.interventions
  );

  const riskLevelChange =
    previousVersion.riskAssessment.overallLevel ===
    newVersion.riskAssessment.overallLevel
      ? null
      : {
          from: previousVersion.riskAssessment.overallLevel,
          to: newVersion.riskAssessment.overallLevel,
        };

  const summary = buildSummary({
    goalsAdded: goalsAdded.length,
    goalsModified: goalsModified.length,
    goalsCompleted: goalsCompleted.length,
    interventionsAdded: interventionsAdded.length,
    interventionsRemoved: interventionsRemoved.length,
    riskLevelChange,
  });

  return {
    goalsAdded,
    goalsModified,
    goalsCompleted,
    interventionsAdded,
    interventionsRemoved,
    riskLevelChange,
    summary,
  };
}

function findGoalsAdded(previousGoals: Goal[], newGoals: Goal[]): Goal[] {
  const previousIds = new Set(previousGoals.map((goal) => goal.id));
  return newGoals.filter((goal) => !previousIds.has(goal.id));
}

function findGoalChanges(prevGoals: Goal[], nextGoals: Goal[]) {
  const prevMap = new Map(prevGoals.map((goal) => [goal.id, goal]));
  const modified: { goalId: string; changes: string }[] = [];
  const completed: string[] = [];

  for (const goal of nextGoals) {
    const previous = prevMap.get(goal.id);
    if (!previous) continue;

    const changes: string[] = [];
    if (goal.description !== previous.description) {
      changes.push('description updated');
    }
    if (goal.status !== previous.status) {
      changes.push(`status ${previous.status} → ${goal.status}`);
      if (goal.status === 'achieved' && previous.status !== 'achieved') {
        completed.push(goal.id);
      }
    }
    if (goal.targetDate !== previous.targetDate) {
      changes.push('target date changed');
    }
    if (goal.progress !== previous.progress) {
      changes.push(
        `progress ${
          previous.progress ?? 0
        }% → ${goal.progress ?? 0}%`
      );
    }
    if ((goal.milestones ?? []).join('|') !== (previous.milestones ?? []).join('|')) {
      changes.push('milestones updated');
    }

    if (changes.length) {
      modified.push({
        goalId: goal.id,
        changes: changes.join('; '),
      });
    }
  }

  return { goalsModified: modified, goalsCompleted: completed };
}

function findInterventionChanges(
  prevInterventions: Intervention[],
  nextInterventions: Intervention[]
) {
  const prevMap = new Map(prevInterventions.map((i) => [i.id, i]));
  const nextMap = new Map(nextInterventions.map((i) => [i.id, i]));

  const interventionsAdded = nextInterventions.filter(
    (intervention) => !prevMap.has(intervention.id)
  );

  const interventionsRemoved = prevInterventions.filter(
    (intervention) => !nextMap.has(intervention.id)
  );

  return { interventionsAdded, interventionsRemoved };
}

function buildSummary({
  goalsAdded,
  goalsModified,
  goalsCompleted,
  interventionsAdded,
  interventionsRemoved,
  riskLevelChange,
}: {
  goalsAdded: number;
  goalsModified: number;
  goalsCompleted: number;
  interventionsAdded: number;
  interventionsRemoved: number;
  riskLevelChange: PlanDiff['riskLevelChange'];
}): string {
  const parts: string[] = [];

  if (goalsAdded) parts.push(`${goalsAdded} goal(s) added`);
  if (goalsModified) parts.push(`${goalsModified} goal(s) updated`);
  if (goalsCompleted) parts.push(`${goalsCompleted} goal(s) achieved`);
  if (interventionsAdded) parts.push(`${interventionsAdded} intervention(s) introduced`);
  if (interventionsRemoved) parts.push(`${interventionsRemoved} intervention(s) retired`);
  if (riskLevelChange) {
    parts.push(`Risk level ${riskLevelChange.from} → ${riskLevelChange.to}`);
  }

  return parts.length ? parts.join(', ') : 'No major plan changes detected';
}

