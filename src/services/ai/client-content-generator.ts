import { generateStructuredOutput } from './structured.service';
import {
  ClientFacingContentSchema,
  type ClientFacingContent,
  type TreatmentPlanContent,
} from '@/types/plan';
import {
  clientContentSystemPrompt,
  buildClientContentPrompt,
} from './prompts/client-content';
import { TherapistAIPreference } from '@prisma/client';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

interface GenerateClientContentParams {
  clinicalPlan: TreatmentPlanContent;
  preferences?: TherapistAIPreference | null;
  therapistName?: string;
}

export async function generateClientContent({
  clinicalPlan,
  preferences,
  therapistName,
}: GenerateClientContentParams): Promise<ClientFacingContent> {
  const clinicalSummary = summarizeClinicalPlan(clinicalPlan);
  const prompt = buildClientContentPrompt({
    clinicalPlanSummary: clinicalSummary,
    clientLanguageLevel: (preferences?.clientLanguageLevel as ClientLanguageLevel) ?? 'standard',
    strengths: clinicalPlan.strengths,
    therapistName,
  });

  const messages: ChatCompletionMessageParam[] = [
    { role: 'system', content: clientContentSystemPrompt },
    { role: 'user', content: prompt },
  ];

  const model = preferences?.preferredModel || 'gpt-4o';

  const result = await generateStructuredOutput(
    messages,
    ClientFacingContentSchema,
    {
      model,
      temperature: 0.4,
      metadata: { feature: 'treatment-plan-client-content' },
    }
  );

  return result.data;
}

type ClientLanguageLevel = 'simple' | 'standard' | 'professional';

function summarizeClinicalPlan(plan: TreatmentPlanContent): string {
  return [
    `Presenting concerns: ${plan.presentingConcerns.join('; ')}`,
    `Clinical impressions: ${plan.clinicalImpressions}`,
    plan.diagnosis ? `Diagnosis: ${plan.diagnosis}` : null,
    'Goals:',
    ...plan.goals.slice(0, 6).map(
      (goal) =>
        `- (${goal.type}) ${goal.description} [status: ${goal.status}${
          goal.progress !== undefined ? `, progress: ${goal.progress}%` : ''
        }]`
    ),
    'Interventions:',
    ...plan.interventions.slice(0, 6).map(
      (intervention) =>
        `- ${intervention.modality} · ${intervention.technique}: ${intervention.description}`
    ),
    `Risk level: ${plan.riskAssessment.overallLevel}`,
    `Protective factors: ${plan.riskAssessment.protectiveFactors.join(', ')}`,
    'Homework:',
    ...plan.homework.slice(0, 5).map(
      (assignment) => `- ${assignment.task}${assignment.dueDate ? ` (due ${assignment.dueDate})` : ''}`
    ),
  ]
    .filter(Boolean)
    .join('\n');
}

