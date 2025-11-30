import { z } from 'zod';

export const GoalSchema = z.object({
  id: z.string(),
  description: z.string(),
  type: z.enum(['short_term', 'long_term']),
  status: z.enum(['not_started', 'in_progress', 'achieved']),
  targetDate: z.string().optional(),
  milestones: z.array(z.string()).optional(),
  progress: z.number().min(0).max(100).optional(),
});

export const InterventionSchema = z.object({
  id: z.string(),
  technique: z.string(),
  modality: z.string(),
  description: z.string(),
  frequency: z.string(),
  status: z.enum(['active', 'planned', 'completed']),
});

export const RiskAssessmentSchema = z.object({
  overallLevel: z.enum(['low', 'moderate', 'high', 'critical']),
  riskFactors: z.array(
    z.object({
      factor: z.string(),
      severity: z.enum(['low', 'medium', 'high']),
    })
  ),
  protectiveFactors: z.array(z.string()),
  mitigationStrategies: z.array(z.string()),
  safetyPlanRequired: z.boolean(),
});

export const HomeworkSchema = z.object({
  id: z.string(),
  task: z.string(),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  completed: z.boolean().default(false),
  notes: z.string().optional(),
});

export const TreatmentPlanContentSchema = z.object({
  presentingConcerns: z.array(z.string()),
  clinicalImpressions: z.string(),
  diagnosis: z.string().optional(),
  goals: z.array(GoalSchema),
  interventions: z.array(InterventionSchema),
  riskAssessment: RiskAssessmentSchema,
  strengths: z.array(z.string()),
  homework: z.array(HomeworkSchema),
  clinicalNotes: z.string().optional(),
});

export const ClientFacingContentSchema = z.object({
  whatBroughtYouHere: z.string(),
  myGoals: z.array(
    z.object({
      goal: z.string(),
      whyItMatters: z.string(),
    })
  ),
  howWeWorkTogether: z.string(),
  actionItems: z.array(
    z.object({
      task: z.string(),
      tip: z.string().optional(),
    })
  ),
  myStrengths: z.array(z.string()),
  encouragement: z.string(),
});

export type Goal = z.infer<typeof GoalSchema>;
export type Intervention = z.infer<typeof InterventionSchema>;
export type RiskAssessment = z.infer<typeof RiskAssessmentSchema>;
export type Homework = z.infer<typeof HomeworkSchema>;
export type TreatmentPlanContent = z.infer<typeof TreatmentPlanContentSchema>;
export type ClientFacingContent = z.infer<typeof ClientFacingContentSchema>;

