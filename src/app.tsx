import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { LoadingPanel } from "@/components/shared/loading-panel";

const DashboardPage = lazy(() => import("@/pages/dashboard-page").then((module) => ({ default: module.DashboardPage })));
const ShouldCostPage = lazy(() => import("@/pages/should-cost-page").then((module) => ({ default: module.ShouldCostPage })));
const OpportunitiesPage = lazy(() => import("@/pages/opportunities-page").then((module) => ({ default: module.OpportunitiesPage })));
const ReviewCenterPage = lazy(() => import("@/pages/review-center-page").then((module) => ({ default: module.ReviewCenterPage })));
const ScenarioLabPage = lazy(() => import("@/pages/scenario-lab-page").then((module) => ({ default: module.ScenarioLabPage })));
const ActivityPage = lazy(() => import("@/pages/activity-page").then((module) => ({ default: module.ActivityPage })));
const SettingsPage = lazy(() => import("@/pages/settings-page").then((module) => ({ default: module.SettingsPage })));
const NotFoundPage = lazy(() => import("@/pages/not-found-page").then((module) => ({ default: module.NotFoundPage })));

export const App = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -18 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      >
        <Suspense fallback={<div className="p-6"><LoadingPanel /></div>}>
          <Routes location={location}>
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/should-cost" element={<ShouldCostPage />} />
              <Route path="/opportunities" element={<OpportunitiesPage />} />
              <Route path="/review-center" element={<ReviewCenterPage />} />
              <Route path="/scenario-lab" element={<ScenarioLabPage />} />
              <Route path="/activity" element={<ActivityPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};
