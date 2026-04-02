import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ReviewPanel } from "@/components/review/review-panel";
import { LoadingPanel } from "@/components/shared/loading-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import type { ReviewFlag } from "@shared/domain";

export const ReviewCenterPage = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["review"], queryFn: api.review });

  const resolveMutation = useMutation({
    mutationFn: (flagId: string) => api.resolveReviewFlag(flagId, true),
    onSuccess: async () => {
      toast.success("Marked review flag resolved");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["review"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["activity"] }),
      ]);
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (flag: ReviewFlag) => {
      const model = query.data?.models.find((item) => item.id === flag.entityId);
      const opportunity = query.data?.opportunities.find((item) => item.id === flag.entityId);
      const linkedModel = model ?? query.data?.models.find((item) => item.subassemblyId === opportunity?.subassemblyId);

      if (!linkedModel) {
        return Promise.reject(new Error("No linked model available for follow-up"));
      }

      return api.createOpportunity({
        name: `Follow-up: ${flag.title}`,
        description: flag.summary,
        estimatedSavings: Math.max((opportunity?.estimatedSavings ?? linkedModel.savingsOpportunity) * 0.35, 12000),
        status: "new",
        ownerId: linkedModel.assumptions[0]?.ownerId ?? "usr_mchen",
        confidence: 0.62,
        priority: flag.severity === "critical" ? "critical" : "medium",
        tags: ["ai-follow-up"],
        impactAreas: [],
        executionUrgency: flag.severity === "critical" ? 8 : 5,
        linkedModelId: linkedModel.id,
        subassemblyId: linkedModel.subassemblyId,
      });
    },
    onSuccess: async () => {
      toast.success("Created follow-up task");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["opportunities"] }),
        queryClient.invalidateQueries({ queryKey: ["review"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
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

  const { reviewCenter, models, opportunities } = query.data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI review center"
        title="Consolidate duplicates, stale assumptions, conflicts, and next actions"
        description={reviewCenter.summary}
        meta={["Heuristic copilot", "One-click follow-up", "Execution-ranked"]}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Priority intelligence</p>
          <h3 className="font-heading text-2xl">What the team should review next</h3>
          <div className="grid gap-3 md:grid-cols-3">
            <SummaryMetric title="Duplicate paths" value={`${reviewCenter.duplicates.length}`} />
            <SummaryMetric title="Stale clusters" value={`${reviewCenter.staleAssumptions.length}`} />
            <SummaryMetric title="Conflicts" value={`${reviewCenter.conflicts.length}`} />
          </div>
        </Card>
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Suggested follow-up actions</p>
          <div className="space-y-3">
            {reviewCenter.suggestedActions.map((flag) => (
              <div key={flag.id} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="font-semibold">{flag.title}</p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{flag.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ReviewPanel
          title="Duplicate detection"
          flags={reviewCenter.duplicates}
          models={models}
          opportunities={opportunities}
          onResolve={(flagId) => resolveMutation.mutate(flagId)}
          onCreateTask={(flag) => createTaskMutation.mutate(flag)}
        />
        <ReviewPanel
          title="Staleness scan"
          flags={reviewCenter.staleAssumptions}
          models={models}
          opportunities={opportunities}
          onResolve={(flagId) => resolveMutation.mutate(flagId)}
          onCreateTask={(flag) => createTaskMutation.mutate(flag)}
        />
        <ReviewPanel
          title="Conflict detector"
          flags={reviewCenter.conflicts}
          models={models}
          opportunities={opportunities}
          onResolve={(flagId) => resolveMutation.mutate(flagId)}
          onCreateTask={(flag) => createTaskMutation.mutate(flag)}
        />
        <ReviewPanel
          title="Priority queue"
          flags={reviewCenter.priorities}
          models={models}
          opportunities={opportunities}
          onResolve={(flagId) => resolveMutation.mutate(flagId)}
          onCreateTask={(flag) => createTaskMutation.mutate(flag)}
        />
      </div>
    </div>
  );
};

const SummaryMetric = ({ title, value }: { title: string; value: string }) => (
  <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{title}</p>
    <p className="mt-2 font-heading text-3xl">{value}</p>
  </div>
);
