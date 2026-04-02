import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useUiStore } from "@/store/ui-store";

export const SettingsPage = () => {
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const [reviewHints, setReviewHints] = useState(true);
  const [staleThresholdAlert, setStaleThresholdAlert] = useState(true);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Review preferences, interface mode, and AI guardrails"
        description="These settings shape how the command center behaves for operators and executive reviewers."
        meta={["Dark mode first", "Heuristic AI", "Portfolio safe defaults"]}
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="space-y-4">
          <h3 className="font-heading text-2xl">Interface</h3>
          <SettingRow
            title="Light mode"
            description={`Current mode: ${theme}`}
            checked={theme === "light"}
            onCheckedChange={() => toggleTheme()}
          />
        </Card>
        <Card className="space-y-4">
          <h3 className="font-heading text-2xl">Review system</h3>
          <SettingRow
            title="AI review summaries"
            description="Keep summary cards visible on dashboard and review center."
            checked={reviewHints}
            onCheckedChange={() => setReviewHints((value) => !value)}
          />
          <SettingRow
            title="Stale-source alerts"
            description="Surface stale assumption warnings at the top of the queue."
            checked={staleThresholdAlert}
            onCheckedChange={() => setStaleThresholdAlert((value) => !value)}
          />
        </Card>
        <Card className="space-y-4">
          <h3 className="font-heading text-2xl">Deployment</h3>
          <p className="text-sm leading-7 text-[var(--text-secondary)]">
            The app is configured for single-service Render deployment. Build runs the Vite client and TypeScript Express server, then serves the client bundle from Express.
          </p>
        </Card>
      </div>
    </div>
  );
};

const SettingRow = ({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => (
  <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  </div>
);
