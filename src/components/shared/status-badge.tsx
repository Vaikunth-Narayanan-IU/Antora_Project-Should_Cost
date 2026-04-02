import type { OpportunityStatus, ReviewFlag, ShouldCostModel } from "@shared/domain";
import { Badge } from "@/components/ui/badge";

export const OpportunityStatusBadge = ({ status }: { status: OpportunityStatus }) => {
  const tone =
    {
      new: "blue",
      "in review": "amber",
      approved: "teal",
      blocked: "rose",
      implemented: "teal",
      stale: "rose",
    }[status] ?? "default";

  return <Badge tone={tone as "default" | "teal" | "blue" | "amber" | "rose"}>{status}</Badge>;
};

export const ModelStatusBadge = ({ status }: { status: ShouldCostModel["status"] }) => {
  const tone =
    {
      Draft: "default",
      "In Review": "amber",
      Approved: "teal",
    }[status] ?? "default";
  return <Badge tone={tone as "default" | "teal" | "blue" | "amber" | "rose"}>{status}</Badge>;
};

export const ReviewSeverityBadge = ({ severity }: { severity: ReviewFlag["severity"] }) => {
  const tone =
    {
      low: "default",
      medium: "blue",
      high: "amber",
      critical: "rose",
    }[severity] ?? "default";

  return <Badge tone={tone as "default" | "teal" | "blue" | "amber" | "rose"}>{severity}</Badge>;
};
