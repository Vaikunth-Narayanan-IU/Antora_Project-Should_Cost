import type { TrendPoint } from "@shared/domain";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

export const TrendChart = ({ data }: { data: TrendPoint[] }) => (
  <Card className="h-[360px]">
    <div className="mb-5">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Cost trend</p>
      <h3 className="font-heading text-xl">Should-cost trajectory vs target and current quote</h3>
    </div>
    <ResponsiveContainer width="100%" height="85%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="shouldCostFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--teal)" stopOpacity={0.34} />
            <stop offset="95%" stopColor="var(--teal)" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="quoteFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--blue)" stopOpacity={0.22} />
            <stop offset="95%" stopColor="var(--blue)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="month" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(value) => `$${value}`} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "var(--surface-solid)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "20px",
            color: "var(--text-primary)",
          }}
          formatter={(value) => formatCurrency(Number(value ?? 0))}
        />
        <Area type="monotone" dataKey="currentQuote" stroke="var(--blue)" fill="url(#quoteFill)" strokeWidth={2} />
        <Area type="monotone" dataKey="targetCost" stroke="var(--amber)" fillOpacity={0} strokeDasharray="8 6" strokeWidth={2} />
        <Area type="monotone" dataKey="shouldCost" stroke="var(--teal)" fill="url(#shouldCostFill)" strokeWidth={3} />
      </AreaChart>
    </ResponsiveContainer>
  </Card>
);
