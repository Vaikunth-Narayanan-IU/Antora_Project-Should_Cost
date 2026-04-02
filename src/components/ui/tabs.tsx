import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export const TabsList = ({ className, ...props }: TabsPrimitive.TabsListProps) => (
  <TabsPrimitive.List
    className={cn("inline-flex rounded-2xl border border-white/10 bg-white/[0.04] p-1", className)}
    {...props}
  />
);

export const TabsTrigger = ({ className, ...props }: TabsPrimitive.TabsTriggerProps) => (
  <TabsPrimitive.Trigger
    className={cn(
      "rounded-[14px] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition data-[state=active]:bg-white/[0.08] data-[state=active]:text-[var(--text-primary)]",
      className,
    )}
    {...props}
  />
);

export const TabsContent = TabsPrimitive.Content;
