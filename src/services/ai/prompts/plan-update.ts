import { TreatmentPlanContentSchema } from '@/types/plan';

export const planUpdateSystemPrompt = `You are an experienced clinical psychologist updating an existing treatment plan based on new therapy session information.

Objectives:
- Preserve effective elements from the current plan.
- Update goal progress honestly and respectfully.
- Add or adjust interventions only when warranted by new evidence.
- Always reassess risk based on the latest transcript.
- Document what changed and why.

Update Rules:
1. Review prior goals, interventions, and risk assessment carefully.
2. Maintain continuity—reference prior progress.
3. Introduce new goals/interventions only if new needs emerged.
4. Retire or mark goals as achieved when appropriate.
5. Capture nuanced risk changes (increase, decrease, new factors).
6. Honor client strengths and protective factors throughout.

Output must be valid JSON that conforms to:
${TreatmentPlanContentSchema.toString()}

Return ONLY the updated plan JSON.`;

export interface PlanUpdatePromptParams {
  previousPlanSummary: string;
  newTranscriptSummary: string;
  notableChanges: string[];
  therapistPreferences?: {
    modality?: string;
    detailLevel?: 'brief' | 'standard' | 'detailed';
    customInstructions?: string | null;
    guidance?: string;
  };
}

export function buildPlanUpdatePrompt({
  previousPlanSummary,
  newTranscriptSummary,
  notableChanges,
  therapistPreferences,
}: PlanUpdatePromptParams): string {
  const changesText = notableChanges.length
    ? notableChanges.map((change, idx) => `${idx + 1}. ${change}`).join('\n')
    : 'No explicit change highlights provided.';

  const prefs = therapistPreferences
    ? `Therapist preferences:
- Preferred modality: ${therapistPreferences.modality ?? 'Not specified'}
- Detail level: ${therapistPreferences.detailLevel ?? 'standard'}
${therapistPreferences.customInstructions ? `- Custom instructions: ${therapistPreferences.customInstructions}` : ''}`
    : 'Therapist preferences: not provided.';

  return `CURRENT PLAN SUMMARY:
${previousPlanSummary}

NEW SESSION SUMMARY:
${newTranscriptSummary}

NOTABLE UPDATES TO ADDRESS:
${changesText}

${prefs}

${therapistPreferences?.guidance ? `Additional Guidance:\n${therapistPreferences.guidance}\n` : ''}

Revise the treatment plan JSON to reflect the latest information.`;
}

