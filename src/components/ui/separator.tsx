import * as SeparatorPrimitive from "@radix-ui/react-separator";

export const Separator = ({ ...props }: SeparatorPrimitive.SeparatorProps) => (
  <SeparatorPrimitive.Root className="h-px w-full bg-white/8" {...props} />
);
