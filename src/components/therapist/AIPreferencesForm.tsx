"use client";

import { useEffect, useMemo } from "react";
import type { TherapistAIPreference } from "@prisma/client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const modalityOptions = [
  "CBT",
  "DBT",
  "ACT",
  "Psychodynamic",
  "EMDR",
  "Motivational Interviewing",
  "Solution-Focused Brief Therapy",
  "Integrative/Eclectic",
];

const planDetailOptions = [
  { value: "brief", label: "Brief", description: "Concise plans with key points only." },
  { value: "standard", label: "Standard", description: "Balanced detail for most cases." },
  { value: "detailed", label: "Detailed", description: "Comprehensive plans with extensive documentation." },
] as const;

const clientLanguageOptions = [
  { value: "simple", label: "Simple", description: "Elementary reading level, very basic terms." },
  { value: "standard", label: "Standard", description: "8th grade level, accessible to most adults." },
  { value: "professional", label: "Professional", description: "More sophisticated language for appropriate clients." },
] as const;

const FormSchema = z.object({
  preferredModel: z.string().min(1),
  defaultModality: z.string().min(1),
  planDetailLevel: z.enum(["brief", "standard", "detailed"]),
  includeHomework: z.boolean(),
  includeRiskAssessment: z.boolean(),
  autoGenerateSummaries: z.boolean(),
  clientLanguageLevel: z.enum(["simple", "standard", "professional"]),
  customInstructions: z.string().max(2000).optional().nullable(),
});

export type AIPreferencesFormValues = z.infer<typeof FormSchema>;

interface AIPreferencesFormProps {
  preferences: TherapistAIPreference;
  onSave: (values: AIPreferencesFormValues) => Promise<void>;
  isSaving: boolean;
}

export function AIPreferencesForm({ preferences, onSave, isSaving }: AIPreferencesFormProps) {
  const form = useForm<AIPreferencesFormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      preferredModel: preferences.preferredModel,
      defaultModality: preferences.defaultModality,
      planDetailLevel: (preferences.planDetailLevel as AIPreferencesFormValues["planDetailLevel"]) ?? "standard",
      includeHomework: preferences.includeHomework,
      includeRiskAssessment: preferences.includeRiskAssessment,
      autoGenerateSummaries: preferences.autoGenerateSummaries ?? true,
      clientLanguageLevel: (preferences.clientLanguageLevel as AIPreferencesFormValues["clientLanguageLevel"]) ?? "standard",
      customInstructions: preferences.customInstructions ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      preferredModel: preferences.preferredModel,
      defaultModality: preferences.defaultModality,
      planDetailLevel: (preferences.planDetailLevel as AIPreferencesFormValues["planDetailLevel"]) ?? "standard",
      includeHomework: preferences.includeHomework,
      includeRiskAssessment: preferences.includeRiskAssessment,
      autoGenerateSummaries: preferences.autoGenerateSummaries ?? true,
      clientLanguageLevel: (preferences.clientLanguageLevel as AIPreferencesFormValues["clientLanguageLevel"]) ?? "standard",
      customInstructions: preferences.customInstructions ?? "",
    });
  }, [preferences, form]);

  const instructionsValue = form.watch("customInstructions") ?? "";
  const charCount = instructionsValue.length;
  const charLimit = 2000;

  const onSubmit = async (values: AIPreferencesFormValues) => {
    await onSave({
      ...values,
      customInstructions: values.customInstructions?.trim() || null,
    });
    form.reset(values);
  };

  const isDirty = form.formState.isDirty;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <section className="rounded-3xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Therapeutic Approach</h2>
          <p className="text-sm text-slate-500">AI will prioritize interventions from your chosen modality.</p>
        </div>
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="preferredModel">Preferred Model</Label>
            <Input id="preferredModel" {...form.register("preferredModel")} />
          </div>
          <div className="space-y-2">
            <Label>Default Modality</Label>
            <Select
              value={form.watch("defaultModality")}
              onValueChange={(value) => form.setValue("defaultModality", value, { shouldDirty: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select modality" />
              </SelectTrigger>
              <SelectContent>
                {modalityOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Plan Detail Level</h2>
          <p className="text-sm text-slate-500">Choose how much detail AI should include in generated plans.</p>
        </div>
        <RadioGroup
          value={form.watch("planDetailLevel")}
          onValueChange={(value) =>
            form.setValue("planDetailLevel", value as AIPreferencesFormValues["planDetailLevel"], { shouldDirty: true })
          }
          className="mt-4 space-y-3"
        >
          {planDetailOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border p-4",
                form.watch("planDetailLevel") === option.value
                  ? "border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/30"
                  : "border-slate-200 dark:border-slate-800"
              )}
            >
              <RadioGroupItem value={option.value} className="mt-1" />
              <div>
                <p className="font-medium">{option.label}</p>
                <p className="text-sm text-slate-500">{option.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </section>

      <section className="rounded-3xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Client Language Level</h2>
          <p className="text-sm text-slate-500">Tailor client-facing content to your clients’ reading level.</p>
        </div>
        <RadioGroup
          value={form.watch("clientLanguageLevel")}
          onValueChange={(value) =>
            form.setValue("clientLanguageLevel", value as AIPreferencesFormValues["clientLanguageLevel"], {
              shouldDirty: true,
            })
          }
          className="mt-4 space-y-3"
        >
          {clientLanguageOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border p-4",
                form.watch("clientLanguageLevel") === option.value
                  ? "border-indigo-300 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-900/30"
                  : "border-slate-200 dark:border-slate-800"
              )}
            >
              <RadioGroupItem value={option.value} className="mt-1" />
              <div>
                <p className="font-medium">{option.label}</p>
                <p className="text-sm text-slate-500">{option.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </section>

      <section className="rounded-3xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Content Options</h2>
          <p className="text-sm text-slate-500">Choose which sections AI should include automatically.</p>
        </div>
        <div className="mt-4 space-y-4">
          {[
            {
              key: "includeHomework",
              label: "Include homework assignments",
              description: "AI will suggest between-session assignments tailored to the plan.",
            },
            {
              key: "includeRiskAssessment",
              label: "Include risk assessment section",
              description: "Include explicit risk level, factors, and mitigation strategies.",
            },
            {
              key: "autoGenerateSummaries",
              label: "Auto-generate session summaries",
              description: "Automatically draft summaries after each session transcript is processed.",
            },
          ].map((option) => (
            <label key={option.key} className="flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={form.watch(option.key as keyof AIPreferencesFormValues) as boolean}
                onCheckedChange={(checked) =>
                  form.setValue(option.key as keyof AIPreferencesFormValues, Boolean(checked) as any, {
                    shouldDirty: true,
                  })
                }
              />
              <div>
                <p className="font-medium">{option.label}</p>
                <p className="text-sm text-slate-500">{option.description}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Custom Instructions</h2>
          <p className="text-sm text-slate-500">
            Add specific guidance for AI generation (e.g., "Use trauma-informed language").
          </p>
        </div>
        <Textarea
          placeholder="Add any specific instructions for AI generation..."
          rows={5}
          maxLength={charLimit}
          {...form.register("customInstructions")}
        />
        <p className="text-right text-xs text-slate-500">
          {charCount}/{charLimit} characters
        </p>
      </section>

      <div className="flex items-center justify-between gap-3">
          <p className={cn("text-sm", isDirty ? "text-amber-600" : "text-slate-500")}>
            {isDirty ? "You have unsaved changes" : "All changes saved"}
          </p>
        <Button type="submit" disabled={!isDirty || isSaving}>
          {isSaving ? "Saving..." : "Save preferences"}
        </Button>
      </div>
    </form>
  );
}

