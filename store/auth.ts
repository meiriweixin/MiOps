import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase } from "../lib/supabase-client";
import type { Session, User } from "@supabase/supabase-js";
import { ADMIN_EMAIL } from "./admin";

/**
 * Shape of the authentication state managed by Zustand.
 */
interface AuthState {
    /** Current Supabase session (null when logged out) */
    session: Session | null;
    /** Current authenticated user (null when logged out) */
    user: User | null;
    /** Whether the auth listener has been set up */
    listenerActive: boolean;
    /** Set the active session */
    setSession: (session: Session | null) => void;
    /** Set the active user */
    setUser: (user: User | null) => void;
    /** Sign out and clear all auth state */
    signOut: () => Promise<void>;
    /** Bootstrap auth: read existing session + subscribe to changes */
    initialize: () => Promise<void>;
    /** Returns true when the current user is the hardcoded admin */
    isAdmin: () => boolean;
}

/**
 * Global auth store.
 * Only session and user are persisted to localStorage.
 * The listener flag is NOT persisted so the listener is always re-attached on page load.
 */
export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            session: null,
            user: null,
            listenerActive: false,

            setSession: (session) => set({ session }),
            setUser: (user) => set({ user }),

            isAdmin: () => get().user?.email?.toLowerCase() === ADMIN_EMAIL,

            signOut: async () => {
                await supabase.auth.signOut();
                set({ session: null, user: null });
            },

            initialize: async () => {
                // Always set up the auth state change listener (guard by runtime flag only)
                if (!get().listenerActive) {
                    set({ listenerActive: true });

                    // React to auth events (login, logout, token refresh, SIGNED_IN from URL)
                    supabase.auth.onAuthStateChange((_event, session) => {
                        console.log("[Auth] State changed:", _event, session?.user?.email);
                        set({ session, user: session?.user ?? null });
                    });
                }

                // Also check for an existing session right now
                try {
                    const {
                        data: { session },
                    } = await supabase.auth.getSession();

                    if (session) {
                        set({ session, user: session.user });
                    }
                } catch (error) {
                    console.error("[Auth] Error getting session:", error);
                }
            },
        }),
        {
            name: "miops-auth-storage",
            // Only persist session and user, NOT the listenerActive flag
            partialize: (state) => ({
                session: state.session,
                user: state.user,
            }),
        }
    )
);
