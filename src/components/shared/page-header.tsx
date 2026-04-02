import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  meta?: string[];
  className?: string;
}

export const PageHeader = ({ eyebrow, title, description, meta = [], className }: PageHeaderProps) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.32, ease: "easeOut" }}
    className={cn("relative overflow-hidden rounded-[32px] border border-white/10 p-8", className)}
    style={{
      background:
        "linear-gradient(145deg, rgba(97,214,223,0.14), rgba(12,24,34,0.92) 36%, rgba(121,165,255,0.14))",
    }}
  >
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(97,214,223,0.2),transparent_26%)]" />
    <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl space-y-3">
        <Badge tone="teal">{eyebrow}</Badge>
        <div className="space-y-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[var(--text-primary)] md:text-5xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-[var(--text-secondary)] md:text-base">{description}</p>
        </div>
      </div>
      {meta.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {meta.map((item) => (
            <span
              key={item}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs tracking-[0.16em] text-[var(--text-secondary)] uppercase"
            >
              {item}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  </motion.div>
);
