import { useEffect, useRef } from "react";
import { useMsal, useIsAuthenticated } from "@azure/msal-react";
import { useAuthStore } from "../store/auth";

/**
 * Invisible component that bridges MSAL and Supabase auth.
 * It runs once after mount and logs session tracking information.
 */
export const SessionTracker: React.FC = () => {
    const { accounts } = useMsal();
    const isAuthenticated = useIsAuthenticated();
    const authStore = useAuthStore();
    const hasTracked = useRef(false);

    useEffect(() => {
        if (hasTracked.current) return;

        const trackSession = async (): Promise<void> => {
            let userEmail = "";

            // 1. Try Supabase auth first (Azure OAuth redirect flow)
            if (authStore.user?.email) {
                userEmail = authStore.user.email;
            }
            // 2. Fall back to MSAL (direct Azure AD)
            else if (isAuthenticated && accounts.length > 0) {
                const account = accounts[0];
                userEmail =
                    account.username || account.name || "authenticated@miops.com";
            }

            if (userEmail) {
                hasTracked.current = true;
                console.log("[SessionTracker] Active session for:", userEmail);
            }
        };

        trackSession();
    }, [authStore.user, isAuthenticated, accounts]);

    return null;
};
