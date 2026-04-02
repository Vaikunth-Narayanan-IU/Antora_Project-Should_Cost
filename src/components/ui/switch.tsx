import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

export const Switch = ({ className, ...props }: SwitchPrimitive.SwitchProps) => (
  <SwitchPrimitive.Root
    className={cn(
      "relative h-7 w-12 rounded-full border border-white/10 bg-white/[0.08] outline-none transition data-[state=checked]:bg-[rgba(97,214,223,0.24)]",
      className,
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb className="block h-5 w-5 translate-x-1 rounded-full bg-white shadow transition data-[state=checked]:translate-x-6" />
  </SwitchPrimitive.Root>
);
