import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl: string =
    import.meta.env.VITE_SUPABASE_URL || "";

const supabaseAnonKey: string =
    import.meta.env.VITE_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
        "[Supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Auth will not work."
    );
}

/**
 * Singleton Supabase client instance.
 * Configured with:
 * - autoRefreshToken: automatically refreshes the JWT before expiry
 * - persistSession: stores session in localStorage
 * - detectSessionInUrl: picks up OAuth callback tokens from the URL hash
 */
let supabaseInstance: SupabaseClient | null = null;

export const supabase: SupabaseClient =
    supabaseInstance ||
    createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
        },
    });

supabaseInstance = supabase;
