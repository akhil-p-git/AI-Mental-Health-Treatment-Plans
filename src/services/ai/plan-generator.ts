import { prisma } from '@/lib/prisma';
import { generateStructuredOutput } from './structured.service';
import {
  TreatmentPlanContentSchema,
  type TreatmentPlanContent,
} from '@/types/plan';
import {
  initialPlanSystemPrompt,
  buildInitialPlanPrompt,
} from './prompts/plan-initial';
import {
  planUpdateSystemPrompt,
  buildPlanUpdatePrompt,
} from './prompts/plan-update';
import { generatePlanDiff, type PlanDiff } from '@/utils/planDiff';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { Prisma, type TherapistAIPreference } from '@prisma/client';

interface GenerateInitialPlanParams {
  transcriptId: string;
  therapistId: string;
}

type TranscriptWithRelations = Prisma.TranscriptGetPayload<{
  include: {
    chunks: {
      select: { content: true };
      orderBy: { createdAt: 'asc' };
    };
    session: {
      include: {
        therapist: {
          include: { aiPreferences: true; user: true };
        };
        client: {
          include: { user: true };
        };
      };
    };
  };
}>;

export async function generateInitialPlan({
  transcriptId,
  therapistId,
}: GenerateInitialPlanParams): Promise<TreatmentPlanContent> {
  const transcript = await prisma.transcript.findUnique({
    where: { id: transcriptId },
    include: {
      chunks: {
        select: { content: true },
        orderBy: { createdAt: 'asc' },
      },
      session: {
        include: {
          therapist: {
            include: {
              aiPreferences: true,
              user: true,
            },
          },
          client: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  });

  if (!transcript) {
    throw new Error('Transcript not found');
  }

  if (transcript.status !== 'READY') {
    throw new Error('Transcript is not ready for plan generation');
  }

  const therapistProfile = transcript.session?.therapist;
  if (!therapistProfile || therapistProfile.userId !== therapistId) {
    throw new Error('Access denied to this transcript');
  }

  const content = getTranscriptContent(transcript);
  if (!content) {
    throw new Error('Transcript contains no content');
  }

  const preferences = therapistProfile.aiPreferences;
  const preferencePrompt = buildPreferencePromptData(preferences);
  const clientProfile = transcript.session?.client;
  const clientUser = clientProfile?.user;

  const transcriptSummary = createTranscriptSummary(content);
  const keyMoments = extractKeyMoments(transcript.chunks.map((c) => c.content));

  const userPrompt = buildInitialPlanPrompt({
    transcriptSummary,
    keyMoments,
    therapistPreferences: {
      modality: preferencePrompt.modality,
      detailLevel: preferencePrompt.detailLevel,
      clientLanguageLevel: preferencePrompt.languageLevel,
      customInstructions: preferencePrompt.customInstructions,
      includeSections: preferencePrompt.includeSections,
      guidance: preferencePrompt.guidance,
    },
    clientContext: clientUser
      ? {
          name: `${clientUser.firstName} ${clientUser.lastName}`,
          demographics: clientProfile?.pronouns ?? undefined,
          recentSessions: transcript.session?.sessionType ?? undefined,
        }
      : undefined,
  });

  const messages: ChatCompletionMessageParam[] = [
    { role: 'system', content: initialPlanSystemPrompt },
    { role: 'user', content: userPrompt },
  ];

  const model = preferences?.preferredModel || 'gpt-4o';

  const result = await generateStructuredOutput(
    messages,
    TreatmentPlanContentSchema,
    {
      model,
      temperature: 0.2,
      parseRetries: 2,
      metadata: {
        feature: 'treatment-plan-initial',
        transcriptId,
      },
    }
  );

  return result.data;
}

type InitialPlanPromptDetail = 'brief' | 'standard' | 'detailed';
type ClientLanguageLevel = 'simple' | 'standard' | 'professional';
type PreferenceDetailLevel = 'brief' | 'standard' | 'detailed';
type PreferenceLanguageLevel = 'simple' | 'standard' | 'professional';

interface UpdatePlanParams {
  planId: string;
  newTranscriptId: string;
  therapistId: string;
}

function getTranscriptContent(transcript: TranscriptWithRelations): string | null {
  if (transcript.processedContent) return transcript.processedContent;
  if (transcript.rawContent) return transcript.rawContent;
  if (transcript.chunks.length > 0) {
    return transcript.chunks.map((chunk) => chunk.content).join('\n\n');
  }
  return null;
}

function createTranscriptSummary(content: string, maxChars = 4000): string {
  if (content.length <= maxChars) {
    return content;
  }

  const half = Math.floor(maxChars / 2);
  return `${content.slice(0, half)}\n...\n${content.slice(-half)}`;
}

function extractKeyMoments(chunks: string[], limit = 6): string[] {
  const filtered = chunks
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .slice(0, limit * 2);

  const keyMoments: string[] = [];
  for (const chunk of filtered) {
    if (keyMoments.length >= limit) break;
    const sentences = chunk.split(/(?<=[.!?])\s+/).filter((s) => s.length > 40);
    if (sentences.length) {
      keyMoments.push(sentences[0]);
    } else {
      keyMoments.push(chunk.slice(0, 200));
    }
  }

  return keyMoments;
}

export async function updatePlan({
  planId,
  newTranscriptId,
  therapistId,
}: UpdatePlanParams): Promise<{ content: TreatmentPlanContent; diff: PlanDiff }> {
  const plan = await prisma.treatmentPlan.findUnique({
    where: { id: planId },
    include: { currentVersion: true },
  });

  if (!plan || !plan.currentVersion || !plan.currentVersion.planContent) {
    throw new Error('Plan not found or missing current version');
  }

  const transcript = await prisma.transcript.findUnique({
    where: { id: newTranscriptId },
    include: {
      chunks: {
        select: { content: true },
        orderBy: { createdAt: 'asc' },
      },
      session: {
        include: {
          therapist: {
            include: {
              aiPreferences: true,
              user: true,
            },
          },
          client: true,
        },
      },
    },
  });

  if (!transcript) {
    throw new Error('Transcript not found');
  }

  if (transcript.status !== 'READY') {
    throw new Error('Transcript is not ready for updates');
  }

  if (!transcript.session) {
    throw new Error('Transcript missing session context');
  }

  if (transcript.session.therapist.userId !== therapistId) {
    throw new Error('Access denied to this transcript');
  }

  if (transcript.session.clientId !== plan.clientId) {
    throw new Error('Transcript does not belong to this client');
  }

  const transcriptContent = getTranscriptContent(transcript as TranscriptWithRelations);
  if (!transcriptContent) {
    throw new Error('Transcript contains no content');
  }

  const previousContent = plan.currentVersion.planContent as TreatmentPlanContent;
  const previousPlanSummary = summarizePlan(previousContent);
  const transcriptSummary = createTranscriptSummary(transcriptContent);
  const notableChanges = extractKeyMoments(transcript.chunks.map((c) => c.content));

  const preferences = transcript.session.therapist.aiPreferences;
  const preferencePrompt = buildPreferencePromptData(preferences);

  const userPrompt = buildPlanUpdatePrompt({
    previousPlanSummary,
    newTranscriptSummary: transcriptSummary,
    notableChanges,
    therapistPreferences: {
      modality: preferencePrompt.modality,
      detailLevel: preferencePrompt.detailLevel,
      customInstructions: preferencePrompt.customInstructions,
      guidance: preferencePrompt.guidance,
    },
  });

  const messages: ChatCompletionMessageParam[] = [
    { role: 'system', content: planUpdateSystemPrompt },
    { role: 'user', content: userPrompt },
  ];

  const model = preferences?.preferredModel || 'gpt-4o';

  const result = await generateStructuredOutput(
    messages,
    TreatmentPlanContentSchema,
    {
      model,
      temperature: 0.2,
      metadata: {
        feature: 'treatment-plan-update',
        planId,
        transcriptId: newTranscriptId,
      },
    }
  );

  const diff = generatePlanDiff(previousContent, result.data);

  return {
    content: result.data,
    diff,
  };
}

function summarizePlan(plan: TreatmentPlanContent): string {
  const segments = [
    `Presenting concerns: ${plan.presentingConcerns.join(', ')}`,
    `Clinical impressions: ${plan.clinicalImpressions}`,
    plan.diagnosis ? `Diagnosis: ${plan.diagnosis}` : null,
    `Risk level: ${plan.riskAssessment.overallLevel}`,
    `Strengths: ${plan.strengths.join(', ')}`,
    'Goals:',
    ...plan.goals.map(
      (goal) => `- (${goal.type}) ${goal.description} [${goal.status}] ${goal.targetDate ?? ''}`
    ),
    'Interventions:',
    ...plan.interventions.map(
      (intervention) =>
        `- ${intervention.modality} · ${intervention.technique} (${intervention.status})`
    ),
    'Homework:',
    ...plan.homework.map((assignment) => `- ${assignment.task}`),
  ];

  return segments.filter(Boolean).join('\n');
}

function buildPreferencePromptData(preferences?: TherapistAIPreference | null) {
  const detailLevel = (preferences?.planDetailLevel as PreferenceDetailLevel) ?? 'standard';
  const languageLevel = (preferences?.clientLanguageLevel as PreferenceLanguageLevel) ?? 'standard';
  const includeSections = {
    homework: preferences?.includeHomework ?? true,
    riskAssessment: preferences?.includeRiskAssessment ?? true,
  };

  const guidanceParts: string[] = [];
  if (preferences?.defaultModality) {
    guidanceParts.push(
      `Prioritize ${preferences.defaultModality} interventions and techniques whenever clinically appropriate.`
    );
  }
  guidanceParts.push(detailInstructionMap[detailLevel]);
  guidanceParts.push(languageInstructionMap[languageLevel]);
  if (preferences?.customInstructions) {
    guidanceParts.push(`Therapist instruction: ${preferences.customInstructions}`);
  }

  return {
    modality: preferences?.defaultModality ?? undefined,
    detailLevel,
    languageLevel,
    customInstructions: preferences?.customInstructions ?? null,
    includeSections,
    guidance: guidanceParts.filter(Boolean).join('\n'),
  };
}

const detailInstructionMap: Record<PreferenceDetailLevel, string> = {
  brief: 'Keep the plan concise with only essential clinical information.',
  standard: 'Provide balanced detail appropriate for clinical documentation.',
  detailed: 'Create comprehensive documentation with extensive detail in every section.',
};

const languageInstructionMap: Record<PreferenceLanguageLevel, string> = {
  simple: 'Use an elementary reading level and very simple wording for client-facing content.',
  standard: 'Use an 8th grade reading level for client-facing content.',
  professional: 'Use sophisticated, professional language for client-facing content when appropriate.',
};

