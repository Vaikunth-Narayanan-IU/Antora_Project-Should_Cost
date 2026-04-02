import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export const Progress = ({ className, value = 0, ...props }: ProgressPrimitive.ProgressProps) => (
  <ProgressPrimitive.Root
    className={cn("relative h-2 overflow-hidden rounded-full bg-white/[0.06]", className)}
    value={value}
    {...props}
  >
    <ProgressPrimitive.Indicator
      className="h-full rounded-full bg-[linear-gradient(90deg,var(--teal),var(--blue))] transition-all"
      style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
    />
  </ProgressPrimitive.Root>
);
