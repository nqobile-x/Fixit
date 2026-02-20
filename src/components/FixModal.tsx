"use client";

import { useState } from "react";
import { createFix, getSession } from "@/lib/store";

interface FixModalProps {
    reportId: string;
    isOpen: boolean;
    onClose: () => void;
    onFixed: () => void;
}

/**
 * Modal dialog for marking a report as fixed.
 * Logged-in users can add a note describing how they fixed the issue.
 */
export default function FixModal({ reportId, isOpen, onClose, onFixed }: FixModalProps) {
    const [note, setNote] = useState("");
    const [error, setError] = useState("");
    const session = getSession();

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!note.trim()) {
            setError("Please describe how you fixed it");
            return;
        }
        if (!session) {
            setError("You must be logged in to submit a fix");
            return;
        }

        createFix({
            reportId,
            userId: session.username,
            note: note.trim(),
        });

        setNote("");
        setError("");
        onFixed();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-md card animate-slide-up">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <span className="text-xl">✅</span>
                        <h2 className="font-semibold text-surface-100">Mark as Fixed</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-surface-500 hover:text-surface-300 transition-colors"
                        aria-label="Close"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="fix-note" className="label">
                            How did you fix it?
                        </label>
                        <textarea
                            id="fix-note"
                            value={note}
                            onChange={(e) => { setNote(e.target.value); setError(""); }}
                            placeholder="Describe the fix so others can learn from it..."
                            rows={4}
                            className="input-field resize-none"
                            autoFocus
                        />
                        {error && (
                            <p className="text-xs text-red-400 mt-1.5">{error}</p>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button type="button" onClick={onClose} className="btn-secondary flex-1">
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary flex-1">
                            ✅ Mark Fixed
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
