import { prisma } from '@/lib/prisma';
import type { ClientFacingContent, TreatmentPlanContent } from '@/types/plan';
import { PlanStatus, PlanVersionTrigger, Prisma } from '@prisma/client';
import type { PlanDiff } from '@/utils/planDiff';

export type TreatmentPlanWithVersion = Prisma.TreatmentPlanGetPayload<{
  include: { currentVersion: true };
}>;

interface CreatePlanParams {
  clientId: string;
  content: TreatmentPlanContent;
  clientContent: ClientFacingContent;
  createdBy: string;
}

export async function createPlan({
  clientId,
  content,
  clientContent,
  createdBy,
}: CreatePlanParams): Promise<TreatmentPlanWithVersion> {
  return prisma.$transaction(async (tx) => {
    const plan = await tx.treatmentPlan.create({
      data: {
        clientId,
        status: PlanStatus.DRAFT,
      },
    });

    const version = await tx.treatmentPlanVersion.create({
      data: {
        treatmentPlanId: plan.id,
        versionNumber: 1,
        diagnosis: content.diagnosis,
        presentingConcerns: content.presentingConcerns,
        clinicalImpressions: content.clinicalImpressions,
        clinicalNotes: content.clinicalNotes,
        goals: content.goals,
        interventions: content.interventions,
        riskAssessment: content.riskAssessment,
        planContent: content,
        clientGoals: clientContent.myGoals.map((goal) => goal.goal),
        strengths: content.strengths,
        homework: content.homework,
        clientContent,
        createdBy,
        triggerType: PlanVersionTrigger.AI_GENERATION,
        editSummary: 'Initial treatment plan generated via AI',
      },
    });

    const updatedPlan = await tx.treatmentPlan.update({
      where: { id: plan.id },
      data: { currentVersionId: version.id },
      include: {
        currentVersion: true,
      },
    });

    return updatedPlan;
  });
}

interface CreateVersionParams {
  planId: string;
  content: TreatmentPlanContent;
  clientContent: ClientFacingContent;
  diff: PlanDiff;
  createdBy: string;
  status?: PlanStatus;
  triggerType?: PlanVersionTrigger;
  editSummary?: string;
}

export async function createVersion({
  planId,
  content,
  clientContent,
  diff,
  createdBy,
  status,
  triggerType = PlanVersionTrigger.AI_UPDATE,
  editSummary,
}: CreateVersionParams) {
  return prisma.$transaction(async (tx) => {
    const plan = await tx.treatmentPlan.findUnique({
      where: { id: planId },
      include: { currentVersion: true },
    });

    if (!plan) {
      throw new Error('Plan not found');
    }

    const nextVersionNumber = (plan.currentVersion?.versionNumber ?? 0) + 1;

    const version = await tx.treatmentPlanVersion.create({
      data: {
        treatmentPlanId: planId,
        versionNumber: nextVersionNumber,
        diagnosis: content.diagnosis,
        presentingConcerns: content.presentingConcerns,
        clinicalImpressions: content.clinicalImpressions,
        clinicalNotes: content.clinicalNotes,
        goals: content.goals,
        interventions: content.interventions,
        riskAssessment: content.riskAssessment,
        planContent: content,
        clientGoals: clientContent.myGoals.map((goal) => goal.goal),
        strengths: content.strengths,
        homework: content.homework,
        clientContent,
        createdBy,
        metadata: {
          diff,
          summary: diff.summary,
        },
        triggerType,
        editSummary: editSummary ?? diff.summary,
      },
    });

    await tx.treatmentPlan.update({
      where: { id: planId },
      data: {
        currentVersionId: version.id,
        status: status ?? plan.status,
      },
    });

    return version;
  });
}

