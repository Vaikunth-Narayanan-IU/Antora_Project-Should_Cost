import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { CommandPalette } from "@/components/layout/command-palette";
import { QuickActionDialog } from "@/components/layout/quick-action-dialog";

export const AppShell = () => (
  <div className="flex min-h-screen">
    <Sidebar />
    <div className="flex min-h-screen flex-1 flex-col">
      <Topbar />
      <main className="flex-1 px-4 py-6 md:px-6">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
          <Outlet />
        </div>
      </main>
    </div>
    <CommandPalette />
    <QuickActionDialog />
  </div>
);
