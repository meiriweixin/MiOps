import { create } from "zustand";
import { persist } from "zustand/middleware";

export const ADMIN_EMAIL = "xuw@m1.com.sg";

interface AdminState {
    allowedUsers: string[];
    addUser: (email: string) => void;
    removeUser: (email: string) => void;
}

export const useAdminStore = create<AdminState>()(
    persist(
        (set, get) => ({
            allowedUsers: [ADMIN_EMAIL],

            addUser: (email: string) => {
                const normalized = email.trim().toLowerCase();
                if (!normalized) return;
                if (get().allowedUsers.includes(normalized)) return;
                set({ allowedUsers: [...get().allowedUsers, normalized] });
            },

            removeUser: (email: string) => {
                const normalized = email.trim().toLowerCase();
                if (normalized === ADMIN_EMAIL) return;
                set({ allowedUsers: get().allowedUsers.filter((e) => e !== normalized) });
            },
        }),
        {
            name: "miops-admin-storage",
            // Ensure ADMIN_EMAIL is always present after rehydration
            onRehydrateStorage: () => (state) => {
                if (state && !state.allowedUsers.includes(ADMIN_EMAIL)) {
                    state.allowedUsers = [ADMIN_EMAIL, ...state.allowedUsers];
                }
            },
        }
    )
);
