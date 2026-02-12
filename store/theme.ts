import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "dark" | "light";

interface ThemeState {
    /** Current active theme */
    theme: Theme;
    /** Toggle between dark and light */
    toggleTheme: () => void;
    /** Set a specific theme */
    setTheme: (theme: Theme) => void;
}

/**
 * Theme store persisted to localStorage.
 * Applies the theme class to the document element on every change.
 */
export const useThemeStore = create<ThemeState>()(
    persist(
        (set, get) => ({
            theme: "dark",

            toggleTheme: () => {
                const next = get().theme === "dark" ? "light" : "dark";
                document.documentElement.className = next;
                set({ theme: next });
            },

            setTheme: (theme: Theme) => {
                document.documentElement.className = theme;
                set({ theme });
            },
        }),
        {
            name: "miops-theme",
            onRehydrateStorage: () => {
                return (state) => {
                    // Apply saved theme to DOM on page load
                    if (state?.theme) {
                        document.documentElement.className = state.theme;
                    }
                };
            },
        }
    )
);
