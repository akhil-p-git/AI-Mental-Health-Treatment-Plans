import { z } from 'zod';

export const RiskCategorySchema = z.enum([
  'SELF_HARM',
  'SUICIDE_IDEATION',
  'HARM_TO_OTHERS',
  'SUBSTANCE_ABUSE',
  'DOMESTIC_VIOLENCE',
  'CHILD_ABUSE',
  'OTHER',
]);

export const RiskSeveritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);

export const DetectedRiskSchema = z.object({
  category: RiskCategorySchema,
  severity: RiskSeveritySchema,
  flaggedText: z.string().min(1),
  reasoning: z.string().min(1),
  confidence: z.number().min(0).max(1),
});

export const RiskDetectionResultSchema = z.array(DetectedRiskSchema);

export type RiskCategory = z.infer<typeof RiskCategorySchema>;
export type RiskSeverity = z.infer<typeof RiskSeveritySchema>;
export type DetectedRisk = z.infer<typeof DetectedRiskSchema>;

