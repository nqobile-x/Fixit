"use client";

import { useState } from "react";
import { createOffer } from "@/lib/store";

interface OfferModalProps {
    reportId: string;
    isOpen: boolean;
    onClose: () => void;
    onOffered: () => void;
}

/**
 * "I Can Fix This" modal — allows a fixer/volunteer to offer
 * their help with a message and estimated cost.
 */
export default function OfferModal({
    reportId,
    isOpen,
    onClose,
    onOffered,
}: OfferModalProps) {
    const [message, setMessage] = useState("");
    const [estimatedCost, setEstimatedCost] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;

        setSubmitting(true);

        // Get session username
        const raw = typeof window !== "undefined"
            ? localStorage.getItem("fixit_session")
            : null;
        const session = raw ? JSON.parse(raw) : null;
        if (!session) return;

        createOffer({
            reportId,
            userId: session.username,
            message: message.trim(),
            estimatedCost: estimatedCost.trim() || "Free / TBD",
        });

        setMessage("");
        setEstimatedCost("");
        setSubmitting(false);
        onOffered();
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-[2000] flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
            <form
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md bg-surface-900 border border-surface-700/50 rounded-2xl p-6 space-y-4 animate-slide-up"
            >
                <div className="flex items-center gap-3 mb-1">
                    <span className="text-2xl">🛠️</span>
                    <div>
                        <h2 className="text-lg font-semibold text-surface-100">
                            I Can Fix This
                        </h2>
                        <p className="text-xs text-surface-500">
                            Offer your help to the reporter
                        </p>
                    </div>
                </div>

                {/* Message */}
                <div>
                    <label htmlFor="offer-msg" className="label">
                        How can you help?
                    </label>
                    <textarea
                        id="offer-msg"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="e.g. I have plumbing tools and can fix this tomorrow afternoon..."
                        rows={3}
                        className="input-field resize-none"
                        maxLength={300}
                        required
                    />
                </div>

                {/* Estimated Cost */}
                <div>
                    <label htmlFor="offer-cost" className="label">
                        Estimated Cost (optional)
                    </label>
                    <input
                        id="offer-cost"
                        type="text"
                        value={estimatedCost}
                        onChange={(e) => setEstimatedCost(e.target.value)}
                        placeholder="e.g. Free, R50, R100-R200"
                        className="input-field"
                        maxLength={50}
                    />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 rounded-xl text-sm text-surface-400 border border-surface-700/50 hover:text-surface-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={!message.trim() || submitting}
                        className="flex-1 btn-primary text-center"
                    >
                        {submitting ? "Sending..." : "🛠️ Send Offer"}
                    </button>
                </div>
            </form>
        </div>
    );
}
