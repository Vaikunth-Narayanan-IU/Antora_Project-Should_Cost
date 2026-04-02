import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const LoadingPanel = () => (
  <Card className="space-y-4">
    <Skeleton className="h-5 w-40" />
    <Skeleton className="h-16 w-full" />
    <Skeleton className="h-16 w-full" />
    <Skeleton className="h-56 w-full" />
  </Card>
);
