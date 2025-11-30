import { TreatmentPlanContentSchema } from '@/types/plan';

export const initialPlanSystemPrompt = `You are an experienced clinical psychologist specializing in evidence-based treatment planning for complex mental health presentations.

Generate a comprehensive clinical treatment plan using only the provided transcript content and therapist preferences. Follow these clinical guidelines:

1. PRESENTING CONCERNS
   - Identify key issues, symptoms, and themes raised by the client.
   - Prioritize safety issues and acute stressors.

2. CLINICAL IMPRESSIONS
   - Provide a concise professional formulation tying concerns to diagnostic impressions.
   - Reference relevant biopsychosocial factors.

3. GOALS
   - Create SMART goals tied to presenting concerns.
   - Short-term goals: 4-6 weeks. Long-term goals: 3-6 months.
   - Include progress indicators or milestones when possible.

4. INTERVENTIONS
   - Select evidence-based interventions (CBT, DBT, ACT, IFS, EMDR, etc.).
   - Match intervention rationale to goals and concerns.
   - Include clear frequency and status.

5. RISK ASSESSMENT
   - Explicitly assess current risk level (low, moderate, high, critical).
   - List risk factors, protective factors, mitigation strategies, and safety plan requirements.

6. STRENGTHS
   - Highlight protective factors, skills, and support resources.

7. HOMEWORK
   - Assign between-session tasks that reinforce interventions.
   - Ensure instructions are practical and culturally responsive.

CLINICAL SAFETY RULES
- Always address self-harm, harm to others, psychosis, and substance misuse if mentioned.
- Never minimize safety concerns.
- Respect client autonomy and cultural context.

OUTPUT FORMAT
Return ONLY valid JSON that conforms exactly to this schema:
${TreatmentPlanContentSchema.toString()}

Do not include markdown fences, commentary, or explanations outside the JSON payload.`;

export interface InitialPlanPromptParams {
  transcriptSummary: string;
  keyMoments: string[];
  therapistPreferences?: {
    modality?: string;
    detailLevel?: 'brief' | 'standard' | 'detailed';
    clientLanguageLevel?: 'simple' | 'standard' | 'professional';
    customInstructions?: string | null;
    includeSections?: {
      homework: boolean;
      riskAssessment: boolean;
    };
    guidance?: string;
  };
  clientContext?: {
    name?: string;
    demographics?: string;
    recentSessions?: string;
  };
}

export function buildInitialPlanPrompt({
  transcriptSummary,
  keyMoments,
  therapistPreferences,
  clientContext,
}: InitialPlanPromptParams): string {
  const preferenceText = therapistPreferences
    ? `Therapist Preferences:
- Preferred modality focus: ${therapistPreferences.modality ?? 'Not specified'}
- Detail level: ${therapistPreferences.detailLevel ?? 'standard'}
- Client language level: ${therapistPreferences.clientLanguageLevel ?? 'standard'}
${therapistPreferences.customInstructions ? `- Custom instructions: ${therapistPreferences.customInstructions}` : ''}`
    : 'Therapist Preferences: not provided';

  const sectionGuidance = therapistPreferences?.includeSections
    ? `\nSection Requirements:
- Homework assignments: ${
        therapistPreferences.includeSections.homework
          ? 'Include detailed between-session assignments.'
          : 'Omit homework assignments unless clinically critical.'
      }
- Risk assessment: ${
        therapistPreferences.includeSections.riskAssessment
          ? 'Provide a full risk assessment section.'
          : 'Only mention risk factors if clinically necessary.'
      }\n`
    : '';

  const additionalGuidance = therapistPreferences?.guidance
    ? `\nAdditional Guidance:
${therapistPreferences.guidance}\n`
    : '';

  const clientText = clientContext
    ? `Client Context:
- Name: ${clientContext.name ?? 'N/A'}
- Demographics: ${clientContext.demographics ?? 'N/A'}
- Recent sessions: ${clientContext.recentSessions ?? 'N/A'}`
    : 'Client Context: not provided';

  const keyMomentsText = keyMoments.length
    ? keyMoments.map((moment, idx) => `${idx + 1}. ${moment}`).join('\n')
    : 'No highlighted moments provided.';

  return `Use the following materials to craft the plan:\n\nTRANSCRIPT SUMMARY:\n${transcriptSummary}\n\nKEY MOMENTS:\n${keyMomentsText}\n\n${clientText}\n\n${preferenceText}${sectionGuidance}${additionalGuidance}\nReturn a fully populated treatment plan JSON object.`;
}

