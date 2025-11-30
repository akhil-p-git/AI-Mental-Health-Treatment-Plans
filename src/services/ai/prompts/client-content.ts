import { ClientFacingContentSchema } from '@/types/plan';

export const clientContentSystemPrompt = `You are a compassionate therapist translating a clinical treatment plan into warm, client-friendly language written at an 8th grade reading level.

Tone and Style Guidelines:
- Speak directly to the client using first-person framing.
- Avoid clinical jargon; explain concepts with everyday language.
- Highlight hope, progress, and strengths.
- Make goals feel achievable and collaborative.
- Explain the "why" behind interventions in simple terms.
- Incorporate encouragement and validation throughout.

Structure Requirements:
1. What brought me here
2. My goals (each with why it matters)
3. How we work together (plain-language interventions)
4. Action items (friendly tasks with optional tips)
5. My strengths (empowering framing)
6. Encouragement / motivational message

Output must be valid JSON that matches this schema:
${ClientFacingContentSchema.toString()}

Return only the JSON payload—no markdown fences or explanations.`;

export interface ClientContentPromptParams {
  clinicalPlanSummary: string;
  clientLanguageLevel?: 'simple' | 'standard' | 'professional';
  strengths?: string[];
  therapistName?: string;
}

export function buildClientContentPrompt({
  clinicalPlanSummary,
  clientLanguageLevel = 'standard',
  strengths = [],
  therapistName = 'your therapist',
}: ClientContentPromptParams): string {
  const levelGuidance =
    clientLanguageLevel === 'simple'
      ? 'Use short sentences, everyday words, and concrete examples.'
      : clientLanguageLevel === 'professional'
        ? 'You may use slightly more sophisticated vocabulary while keeping an empathetic tone.'
        : 'Use approachable language suitable for most adults.';

  const strengthsText = strengths.length
    ? `Client strengths to highlight: ${strengths.join(', ')}`
    : 'Highlight any strengths or positive coping skills mentioned.';

  return `Therapist: ${therapistName}
Client language preference: ${clientLanguageLevel} (${levelGuidance})
${strengthsText}

Clinical plan summary:
${clinicalPlanSummary}

Translate this into client-facing content following the schema and style guidelines.`; 
}

