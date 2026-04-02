import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]",
  {
    variants: {
      tone: {
        default: "border-white/10 bg-white/[0.06] text-[var(--text-secondary)]",
        teal: "border-[rgba(97,214,223,0.28)] bg-[rgba(97,214,223,0.12)] text-[var(--teal)]",
        blue: "border-[rgba(121,165,255,0.28)] bg-[rgba(121,165,255,0.12)] text-[var(--blue)]",
        amber: "border-[rgba(247,183,93,0.3)] bg-[rgba(247,183,93,0.12)] text-[var(--amber)]",
        rose: "border-[rgba(242,137,159,0.3)] bg-[rgba(242,137,159,0.12)] text-[var(--rose)]",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export const Badge = ({ className, tone, ...props }: BadgeProps) => (
  <span className={cn(badgeVariants({ tone }), className)} {...props} />
);
