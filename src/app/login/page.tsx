"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, getSession } from "@/lib/store";
import Navbar from "@/components/Navbar";
import Link from "next/link";

/**
 * Local login page — username-only authentication.
 * No passwords, no external auth service. Purely client-side identity
 * for attributing reports and fixes.
 */
export default function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = username.trim();

        if (!trimmed) {
            setError("Please enter a username");
            return;
        }
        if (trimmed.length < 2) {
            setError("Username must be at least 2 characters");
            return;
        }
        if (trimmed.length > 20) {
            setError("Username must be 20 characters or less");
            return;
        }
        if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
            setError("Only letters, numbers, hyphens, and underscores allowed");
            return;
        }

        login(trimmed);
        router.push("/");
    };

    // Redirect if already logged in
    if (typeof window !== "undefined" && getSession()) {
        router.push("/");
        return null;
    }

    return (
        <>
            <Navbar />
            <main className="min-h-screen flex items-center justify-center px-4 pt-14">
                <div className="w-full max-w-sm animate-slide-up">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="text-4xl mb-3">🔧</div>
                        <h1 className="text-2xl font-semibold text-surface-100">
                            Welcome to FixIt Local
                        </h1>
                        <p className="text-sm text-surface-500 mt-2">
                            Enter a username to start reporting & fixing
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="card space-y-4">
                        <div>
                            <label htmlFor="username" className="label">
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => {
                                    setUsername(e.target.value);
                                    setError("");
                                }}
                                placeholder="e.g. fixer_42"
                                className="input-field font-mono"
                                autoFocus
                                autoComplete="off"
                            />
                            {error && (
                                <p className="text-xs text-red-400 mt-1.5">{error}</p>
                            )}
                        </div>

                        <button type="submit" className="btn-primary w-full">
                            Enter FixIt Local
                        </button>

                        <p className="text-xs text-center text-surface-600">
                            No password needed — your identity stays on this device
                        </p>
                    </form>
                </div>
            </main>
        </>
    );
}
