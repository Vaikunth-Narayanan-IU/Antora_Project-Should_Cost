import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ScenarioDelta } from "@shared/domain";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { applyScenario, calculateBreakdown } from "@/lib/cost-engine";
import { formatCurrency } from "@/lib/format";
import { ScenarioComparison } from "@/components/scenario/scenario-comparison";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

const initialDeltas: ScenarioDelta = {
  materialDeltaPct: 0,
  laborDeltaPct: 0,
  yieldDeltaPct: 0,
  overheadDeltaPct: 0,
  logisticsDeltaPct: 0,
  volumeDeltaPct: 0,
};

export const ScenarioLabPage = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["scenarios"], queryFn: api.scenarios });
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [deltas, setDeltas] = useState<ScenarioDelta>(initialDeltas);

  const mutation = useMutation({
    mutationFn: () => {
      const model = query.data?.models.find((item) => item.id === selectedModelId) ?? query.data?.models[0];
      if (!model) {
        return Promise.reject(new Error("No model selected"));
      }

      return api.createScenario({
        modelId: model.id,
        name: `${model.inputs.moduleName} live scenario`,
        notes: "Created from the scenario lab slider workspace.",
        createdBy: "usr_mchen",
        deltas,
      });
    },
    onSuccess: async () => {
      toast.success("Saved scenario");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["scenarios"] }),
        queryClient.invalidateQueries({ queryKey: ["activity"] }),
      ]);
    },
  });

  if (query.isLoading) {
    return <LoadingPanel />;
  }

  if (!query.data) {
    return null;
  }

  const model = query.data.models.find((item) => item.id === selectedModelId) ?? query.data.models[0];
  const liveInputs = applyScenario(model.inputs, deltas);
  const liveBreakdown = calculateBreakdown(liveInputs);
  const liveDelta = liveBreakdown.total - model.shouldCost;
  const relatedScenarios = query.data.scenarios.filter((scenario) => scenario.modelId === model.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Scenario lab"
        title="Compare what-if cost paths before the next review cycle"
        description="Adjust material, labor, yield, overhead, logistics, and volume in real time to understand cost sensitivity and scenario implications."
        meta={["2-4 scenario cards", "Live recalculation", "Narrative summary"]}
      />

      <div className="flex flex-wrap gap-2">
        {query.data.models.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedModelId(item.id)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              model.id === item.id
                ? "border-[rgba(97,214,223,0.28)] bg-[rgba(97,214,223,0.1)] text-white"
                : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/[0.05]"
            }`}
          >
            {item.inputs.moduleName}
          </button>
        ))}
      </div>

      <ScenarioComparison baseline={model} liveCost={liveBreakdown.total} liveDelta={liveDelta} savedScenarios={relatedScenarios} />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Scenario controls</p>
            <h3 className="font-heading text-2xl">Adjust baseline assumptions</h3>
          </div>
          {(
            [
              ["materialDeltaPct", "Material cost delta", -30, 30],
              ["laborDeltaPct", "Labor rate delta", -30, 30],
              ["yieldDeltaPct", "Yield delta", -30, 30],
              ["overheadDeltaPct", "Overhead delta", -25, 25],
              ["logisticsDeltaPct", "Logistics delta", -25, 25],
              ["volumeDeltaPct", "Volume delta", -60, 120],
            ] as const
          ).map(([key, label, min, max]) => (
            <div key={key} className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm">{label}</p>
                <span className="text-sm text-[var(--text-secondary)]">{deltas[key]}%</span>
              </div>
              <Slider
                min={min}
                max={max}
                step={1}
                value={[deltas[key]]}
                onValueChange={([value]) => setDeltas((state) => ({ ...state, [key]: value }))}
              />
            </div>
          ))}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeltas(initialDeltas)}>
              Reset
            </Button>
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save scenario"}
            </Button>
          </div>
        </Card>

        <Card className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Narrative summary</p>
            <h3 className="font-heading text-2xl">Scenario implication</h3>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm leading-7 text-[var(--text-secondary)]">
              {liveDelta < 0
                ? `This scenario improves should-cost by ${formatCurrency(Math.abs(liveDelta))}. The strongest benefit is coming from ${
                    deltas.materialDeltaPct < 0 ? "material relief" : deltas.laborDeltaPct < 0 ? "labor efficiency" : "volume leverage"
                  }, while logistics and overhead remain manageable.`
                : `This scenario raises should-cost by ${formatCurrency(liveDelta)}. Current deltas add more burden than savings, so this should remain a downside comparison unless it unlocks a manufacturability benefit elsewhere.`}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Summary title="Live should-cost" value={formatCurrency(liveBreakdown.total)} />
            <Summary title="Delta vs baseline" value={formatCurrency(liveDelta)} />
            <Summary title="Material line" value={formatCurrency(liveBreakdown.material)} />
            <Summary title="Labor line" value={formatCurrency(liveBreakdown.labor)} />
          </div>
        </Card>
      </div>
    </div>
  );
};

const Summary = ({ title, value }: { title: string; value: string }) => (
  <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{title}</p>
    <p className="mt-2 font-heading text-2xl">{value}</p>
  </div>
);
