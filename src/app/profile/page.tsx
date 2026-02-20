"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ReportCard from "@/components/ReportCard";
import {
    getSession,
    getReportsByUser,
    getFixesByUser,
    getOffersByUser,
    getReport,
} from "@/lib/store";
import type { Report, Fix, FixOffer } from "@/lib/types";

/**
 * Profile page — shows user's reports, fixes, and offers.
 */
export default function ProfilePage() {
    const router = useRouter();
    const [session, setSession] = useState(getSession());
    const [myReports, setMyReports] = useState<Report[]>([]);
    const [myFixes, setMyFixes] = useState<(Fix & { report?: Report })[]>([]);
    const [myOffers, setMyOffers] = useState<(FixOffer & { report?: Report })[]>([]);
    const [tab, setTab] = useState<"reports" | "fixes" | "offers">("reports");

    useEffect(() => {
        const s = getSession();
        setSession(s);
        if (!s) {
            router.push("/login");
            return;
        }

        setMyReports(getReportsByUser(s.username));

        const fixes = getFixesByUser(s.username).map((fix) => ({
            ...fix,
            report: getReport(fix.reportId),
        }));
        setMyFixes(fixes);

        const offers = getOffersByUser(s.username).map((offer) => ({
            ...offer,
            report: getReport(offer.reportId),
        }));
        setMyOffers(offers);
    }, [router]);

    if (!session) return null;

    const tabs = [
        { key: "reports" as const, label: `📝 Reports (${myReports.length})` },
        { key: "fixes" as const, label: `✅ Fixes (${myFixes.length})` },
        { key: "offers" as const, label: `🛠️ Offers (${myOffers.length})` },
    ];

    return (
        <>
            <Navbar />
            <main className="min-h-screen pt-14">
                <div className="max-w-3xl mx-auto px-4 py-8">
                    {/* Profile Header */}
                    <div className="card mb-8 animate-fade-in">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-accent-500/10 border border-accent-500/20 flex items-center justify-center text-xl">
                                👤
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-surface-100 font-mono">
                                    {session.username}
                                </h1>
                                <p className="text-xs text-surface-500">
                                    Member since {new Date(session.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-4 mt-5 pt-5 border-t border-surface-700/50">
                            <div className="flex-1 text-center">
                                <p className="text-2xl font-semibold text-surface-100 font-mono">
                                    {myReports.length}
                                </p>
                                <p className="text-xs text-surface-500">Reported</p>
                            </div>
                            <div className="w-px bg-surface-700/50" />
                            <div className="flex-1 text-center">
                                <p className="text-2xl font-semibold text-accent-400 font-mono">
                                    {myFixes.length}
                                </p>
                                <p className="text-xs text-surface-500">Fixed</p>
                            </div>
                            <div className="w-px bg-surface-700/50" />
                            <div className="flex-1 text-center">
                                <p className="text-2xl font-semibold text-blue-400 font-mono">
                                    {myOffers.length}
                                </p>
                                <p className="text-xs text-surface-500">Offered</p>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-surface-900 rounded-lg border border-surface-700/50 p-0.5 mb-6">
                        {tabs.map((t) => (
                            <button
                                key={t.key}
                                onClick={() => setTab(t.key)}
                                className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-all ${tab === t.key
                                        ? "bg-accent-500/15 text-accent-400"
                                        : "text-surface-500 hover:text-surface-300"
                                    }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Reports Tab */}
                    {tab === "reports" && (
                        <div className="space-y-3">
                            {myReports.length === 0 ? (
                                <div className="card text-center py-8">
                                    <span className="text-3xl block mb-2">📝</span>
                                    <p className="text-surface-400 text-sm mb-3">
                                        No reports yet
                                    </p>
                                    <button onClick={() => router.push("/report/new")} className="btn-primary">
                                        Create First Report
                                    </button>
                                </div>
                            ) : (
                                myReports.map((report) => (
                                    <ReportCard key={report.id} report={report} />
                                ))
                            )}
                        </div>
                    )}

                    {/* Fixes Tab */}
                    {tab === "fixes" && (
                        <div className="space-y-3">
                            {myFixes.length === 0 ? (
                                <div className="card text-center py-8">
                                    <span className="text-3xl block mb-2">🔧</span>
                                    <p className="text-surface-400 text-sm">
                                        No fixes yet — check the map for open reports!
                                    </p>
                                </div>
                            ) : (
                                myFixes.map((fix) => (
                                    <div key={fix.id} className="card">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-accent-400">✅</span>
                                            <span className="text-xs text-surface-500">
                                                {new Date(fix.fixedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        {fix.report && (
                                            <h3
                                                className="font-medium text-surface-200 mb-1 cursor-pointer hover:text-accent-400 transition-colors"
                                                onClick={() => router.push(`/report/${fix.reportId}`)}
                                            >
                                                {fix.report.title}
                                            </h3>
                                        )}
                                        <p className="text-sm text-surface-400">{fix.note}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Offers Tab */}
                    {tab === "offers" && (
                        <div className="space-y-3">
                            {myOffers.length === 0 ? (
                                <div className="card text-center py-8">
                                    <span className="text-3xl block mb-2">🛠️</span>
                                    <p className="text-surface-400 text-sm">
                                        No offers yet — browse open reports and offer to help!
                                    </p>
                                </div>
                            ) : (
                                myOffers.map((offer) => (
                                    <div key={offer.id} className="card">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-blue-400">🛠️</span>
                                                <span className="text-xs text-surface-500">
                                                    {new Date(offer.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            {offer.estimatedCost && (
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-accent-500/10 text-accent-400">
                                                    💰 {offer.estimatedCost}
                                                </span>
                                            )}
                                        </div>
                                        {offer.report && (
                                            <h3
                                                className="font-medium text-surface-200 mb-1 cursor-pointer hover:text-accent-400 transition-colors"
                                                onClick={() => router.push(`/report/${offer.reportId}`)}
                                            >
                                                {offer.report.title}
                                            </h3>
                                        )}
                                        <p className="text-sm text-surface-400">{offer.message}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
