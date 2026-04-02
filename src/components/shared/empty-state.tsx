import { Box } from "lucide-react";
import { Card } from "@/components/ui/card";

interface EmptyStateProps {
  title: string;
  description: string;
}

export const EmptyState = ({ title, description }: EmptyStateProps) => (
  <Card className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-center">
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-[var(--teal)]">
      <Box className="h-6 w-6" />
    </div>
    <div className="space-y-1">
      <h3 className="font-heading text-lg font-semibold">{title}</h3>
      <p className="max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
    </div>
  </Card>
);
