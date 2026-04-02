import type {
  AuditEvent,
  Comment,
  CostOpportunity,
  DashboardPayload,
  ReviewCenterPayload,
  ReviewFlag,
  Scenario,
  ShouldCostModel,
  Subassembly,
  User,
} from "@shared/domain";

export interface DashboardResponse {
  dashboard: DashboardPayload;
}

export interface ModelsResponse {
  models: ShouldCostModel[];
  subassemblies: Subassembly[];
  users: User[];
}

export interface ModelDetailResponse {
  model: ShouldCostModel;
  subassembly: Subassembly | null;
  users: User[];
}

export interface OpportunitiesResponse extends ModelsResponse {
  opportunities: CostOpportunity[];
}

export interface ReviewResponse {
  reviewCenter: ReviewCenterPayload;
  reviewFlags: ReviewFlag[];
  users: User[];
  subassemblies: Subassembly[];
  opportunities: CostOpportunity[];
  models: ShouldCostModel[];
}

export interface ScenariosResponse {
  scenarios: Scenario[];
  models: ShouldCostModel[];
  users: User[];
}

export interface ActivityResponse {
  events: AuditEvent[];
  users: User[];
  comments: Comment[];
  models: ShouldCostModel[];
  opportunities: CostOpportunity[];
}
