import { motion } from "framer-motion";
import type { DashboardKpi } from "@shared/domain";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";

const toneMap = {
  teal: "from-[rgba(97,214,223,0.18)] to-transparent text-[var(--teal)]",
  amber: "from-[rgba(247,183,93,0.18)] to-transparent text-[var(--amber)]",
  blue: "from-[rgba(121,165,255,0.18)] to-transparent text-[var(--blue)]",
  rose: "from-[rgba(242,137,159,0.18)] to-transparent text-[var(--rose)]",
};

export const KpiCard = ({ kpi, index }: { kpi: DashboardKpi; index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.04, duration: 0.26 }}
  >
    <Card className="soft-glow relative overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-br ${toneMap[kpi.tone]} opacity-70`} />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">{kpi.label}</p>
          <ArrowUpRight className="h-4 w-4 text-[var(--text-secondary)]" />
        </div>
        <p className="font-heading text-3xl font-semibold tracking-tight">{kpi.value}</p>
        <p className="text-sm text-[var(--text-secondary)]">{kpi.delta}</p>
      </div>
    </Card>
  </motion.div>
);
