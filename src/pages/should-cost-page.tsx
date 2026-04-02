import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { formatCurrency, formatDateTime, formatPercent } from "@/lib/format";
import { BuilderWizard } from "@/components/should-cost/builder-wizard";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { ModelStatusBadge } from "@/components/shared/status-badge";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import type { ShouldCostInputs } from "@shared/domain";

export const ShouldCostPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const modelsQuery = useQuery({ queryKey: ["models"], queryFn: api.models });
  const [selectedModelId, setSelectedModelId] = useState<string | null>(searchParams.get("model"));
  const createMode = searchParams.get("mode") === "new";

  useEffect(() => {
    setSelectedModelId(searchParams.get("model"));
  }, [searchParams]);

  const createMutation = useMutation({
    mutationFn: (inputs: ShouldCostInputs) => api.createModel({ status: "In Review", inputs }),
    onSuccess: async () => {
      toast.success("Created new should-cost model");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["models"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["review"] }),
        queryClient.invalidateQueries({ queryKey: ["activity"] }),
      ]);
      setSearchParams({});
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, inputs }: { id: string; inputs: ShouldCostInputs }) => api.updateModel(id, { inputs, status: "In Review" }),
    onSuccess: async () => {
      toast.success("Saved model version");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["models"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["review"] }),
        queryClient.invalidateQueries({ queryKey: ["activity"] }),
      ]);
    },
  });

  const selectedModel = useMemo(() => {
    if (createMode) {
      return null;
    }

    const models = modelsQuery.data?.models ?? [];
    return models.find((model) => model.id === selectedModelId) ?? models[0] ?? null;
  }, [createMode, modelsQuery.data?.models, selectedModelId]);

  if (modelsQuery.isLoading) {
    return <LoadingPanel />;
  }

  const data = modelsQuery.data;
  if (!data) {
    return null;
  }

  const selectedSubassembly = data.subassemblies.find((item) => item.id === selectedModel?.subassemblyId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Should-cost builder"
        title="Model subassembly cost stacks, assumptions, and version deltas"
        description="Build and revise should-cost models with explicit drivers for material, labor, overhead, yield, logistics, and tooling."
        meta={["Versioned assumptions", "Sensitivity-aware", "Scenario-ready"]}
      />

      {!createMode ? (
        <div className="grid gap-3 lg:grid-cols-4">
          {data.models.map((model) => (
            <button
              key={model.id}
              type="button"
              onClick={() => {
                setSelectedModelId(model.id);
                setSearchParams({ model: model.id });
              }}
              className={`rounded-[24px] border p-4 text-left transition ${
                selectedModel?.id === model.id
                  ? "border-[rgba(97,214,223,0.28)] bg-[rgba(97,214,223,0.1)]"
                  : "border-white/10 bg-white/[0.03] hover:bg-white/[0.05]"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-heading text-lg">{model.inputs.moduleName}</p>
                <ModelStatusBadge status={model.status} />
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{formatCurrency(model.shouldCost)} should-cost</p>
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <BuilderWizard
          model={selectedModel}
          createMode={createMode}
          pending={createMutation.isPending || updateMutation.isPending}
          onSubmit={(inputs) => {
            if (createMode || !selectedModel) {
              createMutation.mutate(inputs);
              return;
            }

            updateMutation.mutate({ id: selectedModel.id, inputs });
          }}
        />

        <div className="space-y-6">
          {selectedModel ? (
            <>
              <Card className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Current release</p>
                    <h3 className="font-heading text-2xl">{selectedModel.inputs.moduleName}</h3>
                    <p className="text-sm text-[var(--text-secondary)]">{selectedSubassembly?.manufacturingProcess}</p>
                  </div>
                  <ModelStatusBadge status={selectedModel.status} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Metric title="Should-cost" value={formatCurrency(selectedModel.shouldCost)} />
                  <Metric title="Savings gap" value={formatCurrency(selectedModel.savingsOpportunity)} />
                  <Metric title="Target cost" value={formatCurrency(selectedModel.targetCost)} />
                  <Metric title="Current quote" value={formatCurrency(selectedModel.currentQuote)} />
                </div>
              </Card>

              <Card className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Cost breakdown</p>
                  <h3 className="font-heading text-xl">Line-item contribution</h3>
                </div>
                {Object.entries(selectedModel.breakdown)
                  .filter(([key]) => key !== "total")
                  .map(([key, value]) => (
                    <div key={key} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize text-[var(--text-secondary)]">{key}</span>
                        <span>{formatCurrency(value)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,var(--teal),var(--blue))]"
                          style={{ width: `${(value / selectedModel.breakdown.total) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </Card>

              <Card className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Sensitivity</p>
                  <h3 className="font-heading text-xl">Drivers most likely to move cost</h3>
                </div>
                {selectedModel.sensitivities.map((item) => (
                  <div key={item.driver} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{item.driver}</p>
                      <p className={item.costDelta > 0 ? "text-[var(--amber)]" : "text-[var(--teal)]"}>
                        {formatCurrency(item.costDelta)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.narrative}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                      {formatPercent(item.deltaPct)}
                    </p>
                  </div>
                ))}
              </Card>

              <Card className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Version history</p>
                  <h3 className="font-heading text-xl">Assumption revisions</h3>
                </div>
                {selectedModel.versionHistory.map((entry) => (
                  <div key={entry.version} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">Version {entry.version}</p>
                      <span className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                        {formatDateTime(entry.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{entry.summary}</p>
                    <p className="mt-2 font-heading text-lg">{formatCurrency(entry.shouldCost)}</p>
                  </div>
                ))}
              </Card>
            </>
          ) : (
            <Card className="flex min-h-[320px] items-center justify-center">
              <p className="text-sm text-[var(--text-secondary)]">Create a new model to begin.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

const Metric = ({ title, value }: { title: string; value: string }) => (
  <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{title}</p>
    <p className="mt-2 font-heading text-2xl">{value}</p>
  </div>
);
