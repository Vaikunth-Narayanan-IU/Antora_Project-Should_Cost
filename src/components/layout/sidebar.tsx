import { motion } from "framer-motion";
import {
  Activity,
  BrainCircuit,
  Gauge,
  PanelLeft,
  Scale,
  Settings,
  Sparkles,
  Workflow,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";

const navigation = [
  { to: "/dashboard", label: "Dashboard", icon: Gauge },
  { to: "/should-cost", label: "Should-Cost", icon: Workflow },
  { to: "/opportunities", label: "Opportunities", icon: Scale },
  { to: "/review-center", label: "Review Center", icon: BrainCircuit },
  { to: "/scenario-lab", label: "Scenario Lab", icon: Sparkles },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const Sidebar = () => {
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 108 : 286 }}
      className="sticky top-0 hidden h-screen shrink-0 border-r border-white/6 bg-[rgba(4,10,15,0.42)] px-4 py-5 md:block"
    >
      <div className="flex h-full flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className={cn("flex items-center gap-3", sidebarCollapsed && "justify-center")}>
            <div className="gradient-outline flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-solid)]">
              <img src="/brand/antora-mark.svg" alt="Antora" className="h-8 w-8 rounded-xl" />
            </div>
            {!sidebarCollapsed ? (
              <div>
                <p className="font-heading text-base font-semibold">ANTORA</p>
                <p className="text-xs tracking-[0.2em] text-[var(--text-secondary)] uppercase">Should-Cost OS</p>
              </div>
            ) : null}
          </div>
          {!sidebarCollapsed ? (
            <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label="Collapse sidebar">
              <PanelLeft className="h-4 w-4" />
            </Button>
          ) : null}
        </div>

        {sidebarCollapsed ? (
          <Button variant="secondary" size="icon" onClick={toggleSidebar} aria-label="Expand sidebar">
            <PanelLeft className="h-4 w-4" />
          </Button>
        ) : null}

        <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-3">
          <div className="mb-3 px-3">
            {!sidebarCollapsed ? (
              <>
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Review cycle</p>
                <p className="mt-1 font-heading text-lg">FY26 Q2 Cost Reduction</p>
              </>
            ) : null}
          </div>
          <nav className="space-y-1.5">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm transition",
                    isActive
                      ? "bg-[linear-gradient(135deg,rgba(97,214,223,0.18),rgba(121,165,255,0.14))] text-white"
                      : "text-[var(--text-secondary)] hover:bg-white/[0.05] hover:text-[var(--text-primary)]",
                    sidebarCollapsed && "justify-center",
                  )
                }
              >
                <item.icon className="h-5 w-5" />
                {!sidebarCollapsed ? <span>{item.label}</span> : null}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto rounded-[28px] border border-[rgba(97,214,223,0.18)] bg-[linear-gradient(160deg,rgba(97,214,223,0.12),rgba(121,165,255,0.08))] p-4">
          {!sidebarCollapsed ? (
            <>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">Queue pulse</p>
              <p className="mt-2 font-heading text-xl">5 critical review flags</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Duplicate insulation paths and heat exchange material conflicts are still open.
              </p>
            </>
          ) : (
            <Sparkles className="mx-auto h-5 w-5 text-[var(--teal)]" />
          )}
        </div>
      </div>
    </motion.aside>
  );
};
