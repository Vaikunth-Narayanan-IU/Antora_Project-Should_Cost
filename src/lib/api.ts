import type { ShouldCostInputs, CostOpportunity, OpportunityStatus, ScenarioDelta } from "@shared/domain";
import type {
  ActivityResponse,
  DashboardResponse,
  ModelDetailResponse,
  ModelsResponse,
  OpportunitiesResponse,
  ReviewResponse,
  ScenariosResponse,
} from "@/types/api";

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "";

const request = async <T>(path: string, init?: RequestInit) => {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message ?? "Request failed");
  }

  return (await response.json()) as T;
};

export const api = {
  dashboard: () => request<DashboardResponse>("/api/dashboard"),
  models: () => request<ModelsResponse>("/api/should-cost-models"),
  model: (id: string) => request<ModelDetailResponse>(`/api/should-cost-models/${id}`),
  createModel: (payload: { status: "Draft" | "In Review" | "Approved"; inputs: ShouldCostInputs }) =>
    request<ModelsResponse>("/api/should-cost-models", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateModel: (id: string, payload: { status?: "Draft" | "In Review" | "Approved"; inputs?: Partial<ShouldCostInputs> }) =>
    request<ModelDetailResponse>(`/api/should-cost-models/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  opportunities: () => request<OpportunitiesResponse>("/api/opportunities"),
  createOpportunity: (payload: {
    name: string;
    subassemblyId: string;
    linkedModelId: string;
    description: string;
    estimatedSavings: number;
    status: OpportunityStatus;
    ownerId: string;
    confidence: number;
    priority: "critical" | "high" | "medium" | "low";
    tags: string[];
    impactAreas: CostOpportunity["impactAreas"];
    executionUrgency: number;
  }) =>
    request<OpportunitiesResponse>("/api/opportunities", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateOpportunity: (id: string, payload: Partial<CostOpportunity>) =>
    request<OpportunitiesResponse>(`/api/opportunities/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  review: () => request<ReviewResponse>("/api/review-flags"),
  resolveReviewFlag: (id: string, resolved: boolean) =>
    request<ReviewResponse>(`/api/review-flags/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ resolved }),
    }),
  scenarios: () => request<ScenariosResponse>("/api/scenarios"),
  createScenario: (payload: { modelId: string; name: string; createdBy: string; notes: string; deltas: ScenarioDelta }) =>
    request<ScenariosResponse>("/api/scenarios", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  activity: () => request<ActivityResponse>("/api/activity"),
};
