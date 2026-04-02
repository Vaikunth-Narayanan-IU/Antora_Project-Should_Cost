import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CostOpportunity } from "@shared/domain";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { OpportunityDetail } from "@/components/opportunities/opportunity-detail";
import { OpportunityTable } from "@/components/opportunities/opportunity-table";
import { FilterChip } from "@/components/shared/filter-chip";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const OpportunitiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["opportunities"], queryFn: api.opportunities });
  const [activeStatus, setActiveStatus] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get("opportunity"));
  const createMode = searchParams.get("mode") === "new";

  const [draft, setDraft] = useState({
    name: "",
    description: "",
    estimatedSavings: 25000,
  });

  useEffect(() => {
    setSelectedId(searchParams.get("opportunity"));
  }, [searchParams]);

  const createMutation = useMutation({
    mutationFn: () => {
      const fallbackModel = query.data?.models[0];
      const fallbackOwner = query.data?.users[0];
      if (!fallbackModel || !fallbackOwner) {
        return Promise.reject(new Error("Missing seed data"));
      }

      return api.createOpportunity({
        name: draft.name,
        description: draft.description,
        estimatedSavings: draft.estimatedSavings,
        confidence: 0.68,
        executionUrgency: 6,
        impactAreas: [],
        linkedModelId: fallbackModel.id,
        ownerId: fallbackOwner.id,
        priority: "medium",
        status: "new",
        subassemblyId: fallbackModel.subassemblyId,
        tags: ["manual-entry"],
      });
    },
    onSuccess: async () => {
      toast.success("Created new opportunity");
      setDraft({ name: "", description: "", estimatedSavings: 25000 });
      setSearchParams({});
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["opportunities"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["review"] }),
        queryClient.invalidateQueries({ queryKey: ["activity"] }),
      ]);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CostOpportunity["status"] }) => api.updateOpportunity(id, { status }),
    onSuccess: async () => {
      toast.success("Updated opportunity");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["opportunities"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["review"] }),
        queryClient.invalidateQueries({ queryKey: ["activity"] }),
      ]);
    },
  });

  const filtered = useMemo(() => {
    const opportunities = query.data?.opportunities ?? [];
    if (activeStatus === "all") {
      return opportunities;
    }
    return opportunities.filter((opportunity) => opportunity.status === activeStatus);
  }, [activeStatus, query.data?.opportunities]);

  if (query.isLoading) {
    return <LoadingPanel />;
  }

  if (!query.data) {
    return null;
  }

  const selectedOpportunity = query.data.opportunities.find((opportunity) => opportunity.id === selectedId) ?? null;
  const selectedSubassembly = query.data.subassemblies.find((item) => item.id === selectedOpportunity?.subassemblyId);
  const selectedOwner = query.data.users.find((item) => item.id === selectedOpportunity?.ownerId);
  const selectedModel = query.data.models.find((item) => item.id === selectedOpportunity?.linkedModelId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Cost opportunity tracker"
        title="Capture savings hypotheses, execution owners, and AI-prioritized work"
        description="Track opportunity value, status, owner, confidence, and the linked should-cost assumptions driving each item."
        meta={["Searchable tracker", "Status updates live", "Drawer workflow"]}
      />

      <div className="flex flex-wrap gap-2">
        {["all", "new", "in review", "approved", "blocked", "implemented", "stale"].map((status) => (
          <FilterChip key={status} label={status} active={activeStatus === status} onClick={() => setActiveStatus(status)} />
        ))}
      </div>

      {createMode ? (
        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Quick capture</p>
            <h3 className="font-heading text-2xl">Create a new cost opportunity</h3>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-2 md:col-span-2">
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Opportunity name</span>
              <Input value={draft.name} onChange={(event) => setDraft((state) => ({ ...state, name: event.target.value }))} />
            </label>
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Estimated savings</span>
              <Input
                type="number"
                value={draft.estimatedSavings}
                onChange={(event) => setDraft((state) => ({ ...state, estimatedSavings: Number(event.target.value) }))}
              />
            </label>
            <label className="space-y-2 md:col-span-3">
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Description</span>
              <Textarea value={draft.description} onChange={(event) => setDraft((state) => ({ ...state, description: event.target.value }))} />
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSearchParams({})}>
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!draft.name || !draft.description || createMutation.isPending}
            >
              {createMutation.isPending ? "Creating..." : "Create opportunity"}
            </Button>
          </div>
        </Card>
      ) : null}

      <OpportunityTable
        opportunities={filtered}
        subassemblies={query.data.subassemblies}
        users={query.data.users}
        onSelect={(id) => {
          setSelectedId(id);
          setSearchParams({ opportunity: id });
        }}
      />

      <OpportunityDetail
        open={Boolean(selectedOpportunity)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
            setSearchParams({});
          }
        }}
        opportunity={selectedOpportunity}
        subassembly={selectedSubassembly}
        owner={selectedOwner}
        model={selectedModel}
        onStatusChange={(status) => {
          if (!selectedOpportunity) {
            return;
          }
          updateMutation.mutate({ id: selectedOpportunity.id, status });
        }}
      />
    </div>
  );
};
