import type { SavingsPipelineStage } from "@shared/domain";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

export const PipelineChart = ({ data }: { data: SavingsPipelineStage[] }) => (
  <Card className="h-[360px]">
    <div className="mb-5">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Savings pipeline</p>
      <h3 className="font-heading text-xl">Opportunity value by execution stage</h3>
    </div>
    <ResponsiveContainer width="100%" height="85%">
      <BarChart data={data}>
        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="stage" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(value) => `$${value / 1000}k`} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "var(--surface-solid)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "20px",
            color: "var(--text-primary)",
          }}
          formatter={(value) => formatCurrency(Number(value ?? 0))}
        />
        <Bar dataKey="value" fill="url(#barFill)" radius={[18, 18, 6, 6]} />
        <defs>
          <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--teal)" />
            <stop offset="100%" stopColor="var(--blue)" />
          </linearGradient>
        </defs>
      </BarChart>
    </ResponsiveContainer>
  </Card>
);
