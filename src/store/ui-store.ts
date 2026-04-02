import { create } from "zustand";
import type { ThemeMode } from "@shared/domain";

interface UiState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  quickActionOpen: boolean;
  selectedOpportunityId: string | null;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setQuickActionOpen: (open: boolean) => void;
  setSelectedOpportunityId: (id: string | null) => void;
}

const initialTheme =
  (window.localStorage.getItem("antora-theme") as ThemeMode | null) ??
  (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

document.documentElement.classList.toggle("light", initialTheme === "light");

export const useUiStore = create<UiState>((set, get) => ({
  theme: initialTheme,
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  quickActionOpen: false,
  selectedOpportunityId: null,
  setTheme: (theme) => {
    window.localStorage.setItem("antora-theme", theme);
    document.documentElement.classList.toggle("light", theme === "light");
    set({ theme });
  },
  toggleTheme: () => {
    const nextTheme = get().theme === "dark" ? "light" : "dark";
    get().setTheme(nextTheme);
  },
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setQuickActionOpen: (quickActionOpen) => set({ quickActionOpen }),
  setSelectedOpportunityId: (selectedOpportunityId) => set({ selectedOpportunityId }),
}));
