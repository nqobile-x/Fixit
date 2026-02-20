"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import { getSession, createReport, updateReportSuggestion } from "@/lib/store";
import { analyzeFix } from "@/lib/fix-engine";
import type { Category } from "@/lib/types";

// Dynamic import for Leaflet (no SSR)
const LocationPicker = dynamic(() => import("@/components/LocationPicker"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[280px] rounded-xl bg-surface-900 border border-surface-700/50 flex items-center justify-center text-surface-500 text-sm">
            Loading map...
        </div>
    ),
});

const CATEGORIES: Category[] = ["Home", "Car", "Neighborhood/Public"];

/**
 * Report submission page — allows users to file a new fix report
 * with title, description, category, image, and map location.
 */
export default function NewReportPage() {
    const router = useRouter();
    const [session, setSession] = useState(getSession());
    const [submitting, setSubmitting] = useState(false);

    // Form state
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<Category>("Home");
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        const s = getSession();
        setSession(s);
        if (!s) router.push("/login");
    }, [router]);

    /** Handle image upload — convert to base64 data URL for local storage */
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type and size
        if (!file.type.startsWith("image/")) {
            setErrors((prev) => ({ ...prev, image: "Please select an image file" }));
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setErrors((prev) => ({ ...prev, image: "Image must be under 5MB" }));
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setImageUrl(reader.result as string);
            setErrors((prev) => {
                const next = { ...prev };
                delete next.image;
                return next;
            });
        };
        reader.readAsDataURL(file);
    };

    /** Validate and submit the report */
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!session) return;

        const newErrors: Record<string, string> = {};
        if (!title.trim()) newErrors.title = "Title is required";
        if (!description.trim()) newErrors.description = "Description is required";
        if (!position) newErrors.location = "Please drop a pin on the map";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setSubmitting(true);

        // Create the report
        const report = createReport({
            userId: session.username,
            title: title.trim(),
            description: description.trim(),
            category,
            lat: position!.lat,
            lng: position!.lng,
            imageUrl,
        });

        // Generate AI fix suggestion from local engine
        const suggestion = analyzeFix(description, category);
        updateReportSuggestion(report.id, suggestion);

        // Navigate to report detail
        router.push(`/report/${report.id}`);
    };

    if (!session) return null;

    return (
        <>
            <Navbar />
            <main className="min-h-screen pt-14">
                <div className="max-w-2xl mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="mb-8 animate-fade-in">
                        <h1 className="text-2xl font-semibold text-surface-100 mb-1">
                            Report an Issue
                        </h1>
                        <p className="text-sm text-surface-500">
                            Describe the problem and drop a pin on the map
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
                        {/* Title */}
                        <div>
                            <label htmlFor="title" className="label">Title</label>
                            <input
                                id="title"
                                type="text"
                                value={title}
                                onChange={(e) => { setTitle(e.target.value); setErrors((p) => { const n = { ...p }; delete n.title; return n; }); }}
                                placeholder="e.g. Pothole on Main Street"
                                className="input-field"
                                maxLength={100}
                            />
                            {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title}</p>}
                        </div>

                        {/* Category */}
                        <div>
                            <label className="label">Category</label>
                            <div className="flex gap-2">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setCategory(cat)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${category === cat
                                                ? "bg-accent-500/15 text-accent-400 border border-accent-500/30"
                                                : "bg-surface-900 text-surface-400 border border-surface-700/50 hover:border-surface-600"
                                            }`}
                                    >
                                        {cat === "Home" ? "🏠" : cat === "Car" ? "🚗" : "🏘️"} {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="label">Description</label>
                            <textarea
                                id="description"
                                value={description}
                                onChange={(e) => { setDescription(e.target.value); setErrors((p) => { const n = { ...p }; delete n.description; return n; }); }}
                                placeholder="Describe what's broken and any relevant details..."
                                rows={4}
                                className="input-field resize-none"
                                maxLength={500}
                            />
                            <div className="flex justify-between mt-1">
                                {errors.description && <p className="text-xs text-red-400">{errors.description}</p>}
                                <p className="text-xs text-surface-600 ml-auto">{description.length}/500</p>
                            </div>
                        </div>

                        {/* Image Upload */}
                        <div>
                            <label className="label">Photo (optional)</label>
                            {imageUrl ? (
                                <div className="relative w-full h-48 rounded-xl overflow-hidden border border-surface-700/50">
                                    <img src={imageUrl} alt="Upload preview" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => setImageUrl(null)}
                                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center text-xs hover:bg-black/80 transition-colors"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ) : (
                                <label className="block w-full p-8 border-2 border-dashed border-surface-700/50 rounded-xl cursor-pointer hover:border-accent-500/30 transition-colors text-center">
                                    <span className="text-2xl block mb-2">📷</span>
                                    <span className="text-sm text-surface-500">Click to upload a photo</span>
                                    <span className="text-xs text-surface-600 block mt-1">PNG, JPG, WEBP up to 5MB</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </label>
                            )}
                            {errors.image && <p className="text-xs text-red-400 mt-1">{errors.image}</p>}
                        </div>

                        {/* Location Picker */}
                        <div>
                            <label className="label">Location</label>
                            <LocationPicker position={position} onChange={setPosition} />
                            {errors.location && <p className="text-xs text-red-400 mt-1">{errors.location}</p>}
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn-primary w-full text-center"
                        >
                            {submitting ? "Submitting..." : "📝 Submit Report"}
                        </button>
                    </form>
                </div>
            </main>
        </>
    );
}
