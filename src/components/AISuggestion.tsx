"use client";

import { AISuggestion as AISuggestionType } from "@/lib/types";

interface AISuggestionProps {
    suggestion: AISuggestionType;
}

/**
 * Renders the AI fix suggestion with numbered steps,
 * professional recommendation badge, cost range, and confidence indicator.
 */
export default function AISuggestion({ suggestion }: AISuggestionProps) {
    const confidenceColors = {
        high: { bg: "bg-accent-500/10", text: "text-accent-400", border: "border-accent-500/20", label: "High Confidence" },
        medium: { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/20", label: "Medium Confidence" },
        low: { bg: "bg-surface-700/30", text: "text-surface-400", border: "border-surface-600/30", label: "Low Confidence" },
    };

    const conf = confidenceColors[suggestion.confidence];

    return (
        <div className="card space-y-4 animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-lg">🤖</span>
                    <h3 className="font-semibold text-surface-100">Fix Suggestion</h3>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${conf.bg} ${conf.text} border ${conf.border}`}>
                    {conf.label}
                </span>
            </div>

            {/* Steps */}
            <div className="space-y-2.5">
                {suggestion.steps.map((step, i) => (
                    <div key={i} className="flex gap-3 items-start">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent-500/10 text-accent-400 text-xs font-mono font-semibold flex items-center justify-center mt-0.5">
                            {i + 1}
                        </span>
                        <p className="text-sm text-surface-300 leading-relaxed">{step}</p>
                    </div>
                ))}
            </div>

            {/* Footer Info */}
            <div className="flex flex-wrap gap-3 pt-3 border-t border-surface-700/50">
                {/* Cost Range */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-800/50">
                    <span className="text-xs">💰</span>
                    <span className="text-xs text-surface-300 font-medium">
                        {suggestion.costRange}
                    </span>
                </div>

                {/* Professional Needed */}
                <div
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${suggestion.professionalNeeded
                            ? "bg-yellow-500/10 border border-yellow-500/20"
                            : "bg-accent-500/10 border border-accent-500/20"
                        }`}
                >
                    <span className="text-xs">
                        {suggestion.professionalNeeded ? "⚠️" : "✅"}
                    </span>
                    <span
                        className={`text-xs font-medium ${suggestion.professionalNeeded
                                ? "text-yellow-400"
                                : "text-accent-400"
                            }`}
                    >
                        {suggestion.professionalNeeded
                            ? "Professional Recommended"
                            : "DIY Friendly"}
                    </span>
                </div>
            </div>
        </div>
    );
}
