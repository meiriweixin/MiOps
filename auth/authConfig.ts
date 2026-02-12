import { Configuration, PopupRequest } from "@azure/msal-browser";

/**
 * Returns the current window origin for redirect URI configuration.
 * Falls back to the production URL if window is not available.
 */
const getWindowOrigin = (): string => {
    if (typeof window !== "undefined") {
        return window.location.origin;
    }
    return import.meta.env.VITE_APP_URL || "http://localhost:3000";
};

/**
 * MSAL configuration for Azure AD authentication.
 * Client ID and Tenant ID are loaded from environment variables.
 */
export const msalConfig: Configuration = {
    auth: {
        clientId: import.meta.env.VITE_AZURE_AD_CLIENT_ID || "",
        authority: `https://login.microsoftonline.com/${import.meta.env.VITE_AZURE_AD_TENANT_ID || "common"}`,
        redirectUri: getWindowOrigin(),
        navigateToLoginRequestUrl: false,
    },
    cache: {
        cacheLocation: "localStorage",
        storeAuthStateInCookie: false,
    },
};

/**
 * Scopes requested during login.
 * prompt: "select_account" forces the account picker to appear.
 */
export const loginRequest: PopupRequest = {
    scopes: ["openid", "profile", "email"],
    prompt: "select_account",
};
