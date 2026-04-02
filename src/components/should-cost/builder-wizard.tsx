import { zodResolver } from "@hookform/resolvers/zod";
import type { ShouldCostInputs, ShouldCostModel } from "@shared/domain";
import { shouldCostInputsSchema } from "@shared/schemas";
import { motion } from "framer-motion";
import { Layers3, PencilRuler, Save, Sigma, StickyNote } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { type Resolver, useForm, useWatch } from "react-hook-form";
import { calculateBreakdown } from "@/lib/cost-engine";
import { formatCurrency, formatPercent } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

const defaultInputs: ShouldCostInputs = {
  moduleName: "New Subassembly",
  partCategory: "Fabricated assembly",
  materialType: "304 stainless",
  manufacturingProcess: "Stamp + form + weld",
  annualVolume: 1000,
  supplierRegion: "North America",
  materialMassKg: 10,
  materialCostPerKg: 7,
  laborHours: 2,
  laborRate: 30,
  overheadRatePct: 20,
  scrapRatePct: 5,
  packagingCost: 12,
  logisticsCost: 18,
  toolingCost: 25000,
  toolingAmortizationQty: 5000,
  designComplexityScore: 5,
  processMultiplier: 1.05,
  confidenceLevel: 0.7,
  sourceNotes: "Initial benchmark based on comparable industrial hardware.",
  reviewerComments: "Validate before release.",
};

const stepMeta = [
  { id: "overview", label: "Overview", icon: Layers3 },
  { id: "drivers", label: "Cost drivers", icon: Sigma },
  { id: "economics", label: "Economics", icon: PencilRuler },
  { id: "review", label: "Review", icon: StickyNote },
] as const;

interface BuilderWizardProps {
  model: ShouldCostModel | null;
  createMode: boolean;
  pending?: boolean;
  onSubmit: (values: ShouldCostInputs) => void;
}

export const BuilderWizard = ({ model, createMode, pending, onSubmit }: BuilderWizardProps) => {
  const [activeStep, setActiveStep] = useState<(typeof stepMeta)[number]["id"]>("overview");

  const form = useForm<ShouldCostInputs>({
    resolver: zodResolver(shouldCostInputsSchema) as Resolver<ShouldCostInputs>,
    defaultValues: model?.inputs ?? defaultInputs,
  });

  useEffect(() => {
    form.reset(model?.inputs ?? defaultInputs);
  }, [form, model, createMode]);

  const values = useWatch({ control: form.control }) as ShouldCostInputs;
  const preview = useMemo(() => calculateBreakdown(values), [values]);
  const completion = Math.round((stepMeta.findIndex((step) => step.id === activeStep) + 1) / stepMeta.length * 100);

  return (
    <Card className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Should-cost builder</p>
          <h3 className="font-heading text-2xl">{createMode ? "Create a new model" : values.moduleName}</h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Update the assumptions driving material, labor, overhead, yield, and logistics line items.
          </p>
        </div>
        <div className="min-w-[220px] space-y-2">
          <div className="flex justify-between text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            <span>Workflow progress</span>
            <span>{completion}%</span>
          </div>
          <Progress value={completion} />
        </div>
      </div>

      <Tabs value={activeStep} onValueChange={(value) => setActiveStep(value as (typeof stepMeta)[number]["id"])}>
        <TabsList className="w-full justify-between">
          {stepMeta.map((step) => (
            <TabsTrigger key={step.id} value={step.id} className="flex-1">
              <step.icon className="mr-2 inline h-4 w-4" />
              {step.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <form className="space-y-5" onSubmit={form.handleSubmit((values) => onSubmit(values))}>
          <TabsContent value="overview" className="grid gap-4 md:grid-cols-2">
            <Field label="Module / subassembly name" error={form.formState.errors.moduleName?.message}>
              <Input {...form.register("moduleName")} />
            </Field>
            <Field label="Part category" error={form.formState.errors.partCategory?.message}>
              <Input {...form.register("partCategory")} />
            </Field>
            <Field label="Material type" error={form.formState.errors.materialType?.message}>
              <Input {...form.register("materialType")} />
            </Field>
            <Field label="Manufacturing process" error={form.formState.errors.manufacturingProcess?.message}>
              <Input {...form.register("manufacturingProcess")} />
            </Field>
            <Field label="Supplier region" error={form.formState.errors.supplierRegion?.message}>
              <Input {...form.register("supplierRegion")} />
            </Field>
            <Field label="Confidence level" error={form.formState.errors.confidenceLevel?.message}>
              <Input type="number" step="0.01" min="0.1" max="1" {...form.register("confidenceLevel", { valueAsNumber: true })} />
            </Field>
          </TabsContent>

          <TabsContent value="drivers" className="grid gap-4 md:grid-cols-3">
            <Field label="Material mass (kg)" error={form.formState.errors.materialMassKg?.message}>
              <Input type="number" step="0.1" {...form.register("materialMassKg", { valueAsNumber: true })} />
            </Field>
            <Field label="Material cost / kg" error={form.formState.errors.materialCostPerKg?.message}>
              <Input type="number" step="0.1" {...form.register("materialCostPerKg", { valueAsNumber: true })} />
            </Field>
            <Field label="Labor hours" error={form.formState.errors.laborHours?.message}>
              <Input type="number" step="0.1" {...form.register("laborHours", { valueAsNumber: true })} />
            </Field>
            <Field label="Labor rate" error={form.formState.errors.laborRate?.message}>
              <Input type="number" step="0.1" {...form.register("laborRate", { valueAsNumber: true })} />
            </Field>
            <Field label="Overhead rate %" error={form.formState.errors.overheadRatePct?.message}>
              <Input type="number" step="0.1" {...form.register("overheadRatePct", { valueAsNumber: true })} />
            </Field>
            <Field label="Scrap / yield loss %" error={form.formState.errors.scrapRatePct?.message}>
              <Input type="number" step="0.1" {...form.register("scrapRatePct", { valueAsNumber: true })} />
            </Field>
            <Field label="Packaging cost" error={form.formState.errors.packagingCost?.message}>
              <Input type="number" step="0.1" {...form.register("packagingCost", { valueAsNumber: true })} />
            </Field>
            <Field label="Logistics cost" error={form.formState.errors.logisticsCost?.message}>
              <Input type="number" step="0.1" {...form.register("logisticsCost", { valueAsNumber: true })} />
            </Field>
            <Field label="Annual volume" error={form.formState.errors.annualVolume?.message}>
              <Input type="number" {...form.register("annualVolume", { valueAsNumber: true })} />
            </Field>
          </TabsContent>

          <TabsContent value="economics" className="grid gap-4 md:grid-cols-2">
            <Field label="Tooling cost" error={form.formState.errors.toolingCost?.message}>
              <Input type="number" {...form.register("toolingCost", { valueAsNumber: true })} />
            </Field>
            <Field label="Tooling amortization qty" error={form.formState.errors.toolingAmortizationQty?.message}>
              <Input type="number" {...form.register("toolingAmortizationQty", { valueAsNumber: true })} />
            </Field>
            <Field label="Design complexity score" error={form.formState.errors.designComplexityScore?.message}>
              <Input type="number" step="1" min="1" max="10" {...form.register("designComplexityScore", { valueAsNumber: true })} />
            </Field>
            <Field label="Process multiplier" error={form.formState.errors.processMultiplier?.message}>
              <Input type="number" step="0.01" {...form.register("processMultiplier", { valueAsNumber: true })} />
            </Field>
            <div className="md:col-span-2 grid gap-4 rounded-[28px] border border-white/10 bg-white/[0.03] p-5 md:grid-cols-3">
              <Metric title="Preview should-cost" value={formatCurrency(preview.total)} />
              <Metric title="Labor share" value={formatPercent((preview.labor / preview.total) * 100)} />
              <Metric title="Material share" value={formatPercent((preview.material / preview.total) * 100)} />
            </div>
          </TabsContent>

          <TabsContent value="review" className="space-y-4">
            <Field label="Source notes" error={form.formState.errors.sourceNotes?.message}>
              <Textarea {...form.register("sourceNotes")} />
            </Field>
            <Field label="Reviewer comments" error={form.formState.errors.reviewerComments?.message}>
              <Textarea {...form.register("reviewerComments")} />
            </Field>
            <div className="grid gap-3 rounded-[28px] border border-white/10 bg-white/[0.03] p-5 md:grid-cols-4">
              <Metric title="Should-cost" value={formatCurrency(preview.total)} />
              <Metric title="Yield loss" value={formatCurrency(preview.yieldLoss)} />
              <Metric title="Tooling/unit" value={formatCurrency(preview.toolingAmortized)} />
              <Metric title="Complexity reserve" value={formatCurrency(preview.qualityReserve)} />
            </div>
          </TabsContent>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-3">
              {!createMode && model ? (
                <Select value={model.status} onValueChange={() => undefined}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder={model.status} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="In Review">In Review</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                  </SelectContent>
                </Select>
              ) : null}
              <p className="text-sm text-[var(--text-secondary)]">
                {createMode ? "Submitting creates a new model record." : "Submitting appends a new version to the selected model."}
              </p>
            </div>
            <Button type="submit" disabled={pending}>
              <Save className="h-4 w-4" />
              {pending ? "Saving..." : createMode ? "Create model" : "Save new version"}
            </Button>
          </div>
        </form>
      </Tabs>
    </Card>
  );
};

const Field = ({ label, error, children }: { label: string; error?: string; children: ReactNode }) => (
  <label className="space-y-2">
    <span className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{label}</span>
    {children}
    {error ? <span className="text-xs text-[var(--rose)]">{error}</span> : null}
  </label>
);

const Metric = ({ title, value }: { title: string; value: string }) => (
  <motion.div layout className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{title}</p>
    <p className="mt-2 font-heading text-2xl">{value}</p>
  </motion.div>
);
