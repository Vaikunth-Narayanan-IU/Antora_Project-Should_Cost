import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export const Slider = ({ className, ...props }: SliderPrimitive.SliderProps) => (
  <SliderPrimitive.Root
    className={cn("relative flex h-5 w-full touch-none select-none items-center", className)}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-white/[0.08]">
      <SliderPrimitive.Range className="absolute h-full rounded-full bg-[linear-gradient(90deg,var(--teal),var(--blue))]" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="block h-4 w-4 rounded-full border border-white/20 bg-white shadow focus-visible:outline-none" />
  </SliderPrimitive.Root>
);
