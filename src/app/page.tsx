"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import ReportCard from "@/components/ReportCard";
import { getReports, getSession } from "@/lib/store";
import type { Report } from "@/lib/types";

// Dynamic import for Leaflet (no SSR)
const MapView = dynamic(() => import("@/components/MapView"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-surface-950 flex items-center justify-center text-surface-500 text-sm">
            Loading community map...
        </div>
    ),
});

/**
 * Home page — Community map showing all reports as color-coded pins.
 * Also shows a recent reports list below the map.
 */
export default function HomePage() {
    const router = useRouter();
    const [reports, setReports] = useState<Report[]>([]);
    const [session, setSession] = useState(getSession());
    const [view, setView] = useState<"map" | "list">("map");

    useEffect(() => {
        setReports(getReports());
        setSession(getSession());
    }, []);

    const openCount = reports.filter((r) => r.status === "Open").length;
    const fixedCount = reports.filter((r) => r.status === "Fixed").length;

    const handleReportClick = (id: string) => {
        router.push(`/report/${id}`);
    };

    return (
        <>
            <Navbar />
            <main className="min-h-screen pt-14">
                {/* Map Section */}
                <div className="relative h-[60vh] min-h-[400px]">
                    <MapView reports={reports} onReportClick={handleReportClick} />

                    {/* Floating Stats */}
                    <div className="absolute top-4 left-4 z-[500] flex gap-2">
                        <div className="bg-surface-950/80 backdrop-blur-xl rounded-lg px-3 py-1.5 border border-surface-700/50">
                            <span className="text-xs text-surface-500">Open</span>
                            <span className="ml-1.5 text-sm font-semibold text-red-400">{openCount}</span>
                        </div>
                        <div className="bg-surface-950/80 backdrop-blur-xl rounded-lg px-3 py-1.5 border border-surface-700/50">
                            <span className="text-xs text-surface-500">Fixed</span>
                            <span className="ml-1.5 text-sm font-semibold text-accent-400">{fixedCount}</span>
                        </div>
                    </div>

                    {/* Floating CTA */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[500]">
                        <button
                            onClick={() =>
                                session ? router.push("/report/new") : router.push("/login")
                            }
                            className="btn-primary shadow-lg shadow-accent-500/20 flex items-center gap-2"
                        >
                            <span>📝</span>
                            Report an Issue
                        </button>
                    </div>
                </div>

                {/* Reports Section */}
                <div className="max-w-4xl mx-auto px-4 py-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-surface-100">
                            Recent Reports
                        </h2>

                        {/* View Toggle */}
                        <div className="flex bg-surface-900 rounded-lg border border-surface-700/50 p-0.5">
                            <button
                                onClick={() => setView("map")}
                                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${view === "map"
                                        ? "bg-accent-500/15 text-accent-400"
                                        : "text-surface-500 hover:text-surface-300"
                                    }`}
                            >
                                🗺️ Map
                            </button>
                            <button
                                onClick={() => setView("list")}
                                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${view === "list"
                                        ? "bg-accent-500/15 text-accent-400"
                                        : "text-surface-500 hover:text-surface-300"
                                    }`}
                            >
                                📋 List
                            </button>
                        </div>
                    </div>

                    {reports.length === 0 ? (
                        <div className="card text-center py-12">
                            <span className="text-4xl block mb-3">🔧</span>
                            <h3 className="text-surface-200 font-medium mb-1">
                                No reports yet
                            </h3>
                            <p className="text-sm text-surface-500 mb-4">
                                Be the first to report something that needs fixing
                            </p>
                            <button
                                onClick={() =>
                                    session ? router.push("/report/new") : router.push("/login")
                                }
                                className="btn-primary"
                            >
                                📝 Create First Report
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {reports.map((report, i) => (
                                <div
                                    key={report.id}
                                    className="animate-slide-up"
                                    style={{ animationDelay: `${i * 60}ms` }}
                                >
                                    <ReportCard report={report} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
