"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import AISuggestionComponent from "@/components/AISuggestion";
import FixModal from "@/components/FixModal";
import OfferModal from "@/components/OfferModal";
import { getReport, getFixesForReport, getOffersForReport, getSession } from "@/lib/store";
import type { Report, Fix, FixOffer } from "@/lib/types";

const MapView = dynamic(() => import("@/components/MapView"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[200px] rounded-xl bg-surface-900 border border-surface-700/50 flex items-center justify-center text-surface-500 text-sm">
            Loading map...
        </div>
    ),
});

/**
 * Report detail page — shows full report info, AI suggestion,
 * offers from fixers, and allows users to mark as fixed.
 */
export default function ReportDetailPage() {
    const params = useParams();
    const router = useRouter();
    const reportId = params.id as string;

    const [report, setReport] = useState<Report | null>(null);
    const [fixes, setFixes] = useState<Fix[]>([]);
    const [offers, setOffers] = useState<FixOffer[]>([]);
    const [showFixModal, setShowFixModal] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [session] = useState(getSession());

    const loadData = () => {
        const r = getReport(reportId);
        if (!r) {
            router.push("/");
            return;
        }
        setReport(r);
        setFixes(getFixesForReport(reportId));
        setOffers(getOffersForReport(reportId));
    };

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reportId]);

    if (!report) {
        return (
            <>
                <Navbar />
                <main className="min-h-screen pt-14 flex items-center justify-center">
                    <p className="text-surface-500">Loading...</p>
                </main>
            </>
        );
    }

    const isFixed = report.status === "Fixed";
    const isOwner = session?.username === report.userId;

    return (
        <>
            <Navbar />
            <main className="min-h-screen pt-14">
                <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
                    {/* Header */}
                    <div className="animate-fade-in">
                        <button
                            onClick={() => router.back()}
                            className="text-sm text-surface-500 hover:text-surface-300 transition-colors mb-4 flex items-center gap-1"
                        >
                            ← Back
                        </button>

                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-semibold text-surface-100 mb-2">
                                    {report.title}
                                </h1>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <span className={isFixed ? "badge-fixed" : "badge-open"}>
                                        {isFixed ? "✓ Fixed" : "● Open"}
                                    </span>
                                    <span className="text-xs text-surface-500">
                                        {report.category === "Home" ? "🏠" : report.category === "Car" ? "🚗" : "🏘️"}{" "}
                                        {report.category}
                                    </span>
                                    <span className="text-xs text-surface-600">
                                        by <span className="font-mono text-surface-400">{report.userId}</span>
                                    </span>
                                    <span className="text-xs text-surface-600">
                                        {new Date(report.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            {!isFixed && session && (
                                <div className="flex gap-2 flex-shrink-0">
                                    {!isOwner && (
                                        <button
                                            onClick={() => setShowOfferModal(true)}
                                            className="px-4 py-2 rounded-xl text-sm font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all"
                                        >
                                            🛠️ I Can Fix This
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setShowFixModal(true)}
                                        className="btn-primary"
                                    >
                                        ✅ Mark Fixed
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Image */}
                    {report.imageUrl && (
                        <div className="rounded-xl overflow-hidden border border-surface-700/50 animate-fade-in">
                            <img
                                src={report.imageUrl}
                                alt={report.title}
                                className="w-full max-h-[400px] object-cover"
                            />
                        </div>
                    )}

                    {/* Description */}
                    <div className="card animate-fade-in">
                        <h2 className="text-sm font-medium text-surface-400 mb-2">Description</h2>
                        <p className="text-surface-200 leading-relaxed">{report.description}</p>
                    </div>

                    {/* Location Map */}
                    <div className="animate-fade-in">
                        <h2 className="text-sm font-medium text-surface-400 mb-2">Location</h2>
                        <div className="h-[220px] rounded-xl overflow-hidden border border-surface-700/50">
                            <MapView reports={[report]} />
                        </div>
                    </div>

                    {/* AI Suggestion */}
                    {report.aiSuggestion && (
                        <AISuggestionComponent suggestion={report.aiSuggestion} />
                    )}

                    {/* Fixer Offers */}
                    {offers.length > 0 && (
                        <div className="space-y-3 animate-fade-in">
                            <h2 className="text-sm font-medium text-surface-400">
                                🛠️ Fix Offers ({offers.length})
                            </h2>
                            {offers.map((offer) => (
                                <div key={offer.id} className="card border-blue-500/10">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-blue-400">🛠️</span>
                                            <span className="text-xs font-mono text-surface-300">
                                                {offer.userId}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {offer.estimatedCost && (
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-accent-500/10 text-accent-400 border border-accent-500/20">
                                                    💰 {offer.estimatedCost}
                                                </span>
                                            )}
                                            <span className="text-xs text-surface-600">
                                                {new Date(offer.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-surface-300">{offer.message}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Fixes Applied */}
                    {fixes.length > 0 && (
                        <div className="space-y-3 animate-fade-in">
                            <h2 className="text-sm font-medium text-surface-400">
                                ✅ Fixes Applied ({fixes.length})
                            </h2>
                            {fixes.map((fix) => (
                                <div key={fix.id} className="card">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-accent-400">✅</span>
                                        <span className="text-xs font-mono text-surface-400">
                                            {fix.userId}
                                        </span>
                                        <span className="text-xs text-surface-600">
                                            {new Date(fix.fixedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-surface-300">{fix.note}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Login prompt */}
                    {!isFixed && !session && (
                        <div className="card text-center">
                            <p className="text-surface-400 text-sm mb-3">
                                Know how to fix this? Log in to offer your help.
                            </p>
                            <button onClick={() => router.push("/login")} className="btn-primary">
                                Login
                            </button>
                        </div>
                    )}
                </div>
            </main>

            <FixModal
                reportId={report.id}
                isOpen={showFixModal}
                onClose={() => setShowFixModal(false)}
                onFixed={loadData}
            />
            <OfferModal
                reportId={report.id}
                isOpen={showOfferModal}
                onClose={() => setShowOfferModal(false)}
                onOffered={loadData}
            />
        </>
    );
}
