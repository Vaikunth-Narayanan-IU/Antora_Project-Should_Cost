import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--teal)] focus:bg-white/[0.05]",
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = "Input";
