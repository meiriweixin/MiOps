import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../lib/supabase-client";
import { useAuthStore } from "../store/auth";

interface LoginModalProps {
    /** Whether the modal overlay should be visible */
    isOpen: boolean;
    // No onClose — the modal only dismisses when the user authenticates
}

/**
 * Full-screen login modal.
 * Uses Supabase Azure OAuth (redirect-based) for authentication.
 * The modal auto-closes once a valid session is detected.
 */
export const LoginModal: React.FC<LoginModalProps> = ({ isOpen }) => {
    const [isLoading, setIsLoading] = useState(false);
    const { session, initialize } = useAuthStore();

    // Bootstrap auth state on mount
    useEffect(() => {
        initialize();
    }, [initialize]);

    /**
     * Kicks off the Supabase Azure OAuth redirect flow.
     */
    const handleLogin = async (): Promise<void> => {
        try {
            setIsLoading(true);
            const { error } = await supabase.auth.signInWithOAuth({
                provider: "azure",
                options: {
                    scopes: "email profile openid",
                    redirectTo: window.location.origin,
                    queryParams: {
                        prompt: "select_account",
                    },
                },
            });

            if (error) {
                throw error;
            }
        } catch (error) {
            console.error("[LoginModal] OAuth error:", error);
            alert("Login failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Don't render if the modal isn't requested OR the user already has a session
    if (!isOpen || session) return null;

    const modalContent = (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center"
                style={{ background: "rgba(0, 0, 0, 0.85)", backdropFilter: "blur(12px)" }}
            >
                {/* Card */}
                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                    className="relative w-full max-w-md mx-4 p-10 rounded-3xl"
                    style={{
                        background: "rgba(14, 14, 18, 0.9)",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                        boxShadow:
                            "0 24px 80px -12px rgba(0, 0, 0, 0.8), 0 0 0 0.5px rgba(255, 255, 255, 0.04)",
                    }}
                >
                    {/* Decorative glow behind the card */}
                    <div
                        className="absolute -top-20 -left-20 w-60 h-60 rounded-full opacity-20 pointer-events-none"
                        style={{
                            background: "radial-gradient(circle, rgba(249,115,22,0.35) 0%, transparent 70%)",
                        }}
                    />
                    <div
                        className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full opacity-15 pointer-events-none"
                        style={{
                            background: "radial-gradient(circle, rgba(251,191,36,0.3) 0%, transparent 70%)",
                        }}
                    />

                    {/* Logo / Branding */}
                    <div className="flex flex-col items-center mb-8 relative z-10">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 flex items-center justify-center border border-orange-500/20 mb-5">
                            <span className="text-3xl font-extrabold bg-gradient-to-r from-[#FF9E1B] to-[#FF4D00] bg-clip-text text-transparent">
                                M
                            </span>
                        </div>
                        <h2 className="text-2xl font-extrabold text-white tracking-tight font-[Plus_Jakarta_Sans,sans-serif]">
                            Welcome to MiOps
                        </h2>
                        <p className="text-zinc-500 text-sm font-medium mt-2 text-center">
                            Sign in with your Microsoft account to continue
                        </p>
                    </div>

                    {/* Sign-in Button */}
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleLogin}
                        disabled={isLoading}
                        className="relative z-10 w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                            background: "linear-gradient(135deg, #FF9E1B 0%, #FF7E1B 50%, #FF4D00 100%)",
                            color: "#fff",
                            border: "none",
                            boxShadow: "0 4px 24px -4px rgba(249, 115, 22, 0.4)",
                        }}
                    >
                        {/* Microsoft logo */}
                        <svg
                            className="w-5 h-5"
                            viewBox="0 0 23 23"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path fill="#fff" fillOpacity={0.9} d="M1 1h10v10H1z" />
                            <path fill="#fff" fillOpacity={0.7} d="M1 12h10v10H1z" />
                            <path fill="#fff" fillOpacity={0.8} d="M12 1h10v10H12z" />
                            <path fill="#fff" fillOpacity={0.6} d="M12 12h10v10H12z" />
                        </svg>
                        {isLoading ? "Signing in…" : "Sign in with Microsoft"}
                    </motion.button>

                    {/* Footer */}
                    <p className="text-[10px] text-zinc-600 text-center mt-6 relative z-10 uppercase tracking-widest font-bold">
                        Secured by Azure AD
                    </p>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );

    // Render at the document body level via a portal
    if (typeof document !== "undefined") {
        return createPortal(modalContent, document.body);
    }
    return modalContent;
};
