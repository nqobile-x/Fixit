"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSession, logout } from "@/lib/store";
import type { UserSession } from "@/lib/types";

/**
 * Top navigation bar — auth-aware, mobile responsive.
 * Shows Login/Sign Up when logged out, username + Logout when logged in.
 */
export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [session, setSession] = useState<UserSession | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        setSession(getSession());
    }, [pathname]);

    const handleLogout = () => {
        logout();
        setSession(null);
        router.push("/");
    };

    const navLinks = [
        { href: "/", label: "Map", icon: "🗺️" },
        { href: "/report/new", label: "Report", icon: "📝" },
        { href: "/profile", label: "Profile", icon: "👤" },
    ];

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href);

    return (
        <nav className="fixed top-0 left-0 right-0 z-[1000] bg-surface-950/80 backdrop-blur-xl border-b border-surface-800/50">
            <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <span className="text-xl">🔧</span>
                    <span className="font-mono font-semibold text-accent-400 text-sm tracking-wide group-hover:text-accent-300 transition-colors">
                        FixIt Local
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-1">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive(link.href)
                                ? "bg-accent-500/10 text-accent-400"
                                : "text-surface-400 hover:text-surface-200 hover:bg-surface-800/50"
                                }`}
                        >
                            <span className="mr-1.5">{link.icon}</span>
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* Auth Section */}
                <div className="hidden md:flex items-center gap-3">
                    {session ? (
                        <>
                            <span className="text-xs text-surface-500 font-mono">
                                {session.username}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="text-xs text-surface-400 hover:text-red-400 transition-colors"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link href="/login" className="btn-primary text-xs !py-1.5 !px-4">
                            Login
                        </Link>
                    )}
                </div>

                {/* Mobile Hamburger */}
                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="md:hidden text-surface-400 hover:text-surface-200 transition-colors p-1"
                    aria-label="Toggle menu"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        {menuOpen ? (
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        ) : (
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 6h16M4 12h16M4 18h16"
                            />
                        )}
                    </svg>
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="md:hidden bg-surface-900/95 backdrop-blur-xl border-b border-surface-800/50 animate-fade-in">
                    <div className="px-4 py-3 space-y-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive(link.href)
                                    ? "bg-accent-500/10 text-accent-400"
                                    : "text-surface-400 hover:text-surface-200 hover:bg-surface-800/50"
                                    }`}
                            >
                                <span className="mr-2">{link.icon}</span>
                                {link.label}
                            </Link>
                        ))}
                        <div className="pt-2 border-t border-surface-800/50">
                            {session ? (
                                <button
                                    onClick={() => {
                                        handleLogout();
                                        setMenuOpen(false);
                                    }}
                                    className="block w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10"
                                >
                                    Logout ({session.username})
                                </button>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-3 py-2 rounded-lg text-sm text-accent-400 font-medium"
                                >
                                    Login
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
