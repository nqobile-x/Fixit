"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase";
import { createReport, updateReportSuggestion, uploadReportImage } from "@/lib/db";
import { compressImage } from "@/lib/compress-image";
import type { Category } from "@/lib/types";

const LocationPicker = dynamic(() => import("@/components/LocationPicker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[280px] rounded-xl bg-surface-900 border border-surface-700/50 flex items-center justify-center text-surface-500 text-sm">
      Loading map...
    </div>
  ),
});

const CATEGORIES: Category[] = ["Home", "Car", "Neighborhood/Public"];

export default function NewReportPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [aiStatus, setAiStatus] = useState<"idle" | "analysing">("idle");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Home");
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push("/login"); return; }
      setUserId(user.id);
    });
  }, [router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((p) => ({ ...p, image: "Please select an image file" }));
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setErrors((p) => ({ ...p, image: "Image must be under 20MB" }));
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrors((p) => { const n = { ...p }; delete n.image; return n; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = "Title is required";
    if (!description.trim()) newErrors.description = "Description is required";
    if (!position) newErrors.location = "Please drop a pin on the map";
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setSubmitting(true);
    try {
      const report = await createReport({
        userId,
        title: title.trim(),
        description: description.trim(),
        category,
        lat: position!.lat,
        lng: position!.lng,
        image_path: null,
      });

      if (imageFile) {
        const compressed = await compressImage(imageFile);
        const path = await uploadReportImage(userId, report.id, compressed);
        const supabase = createClient();
        await supabase.from("reports").update({ image_path: path }).eq("id", report.id);
      }

      setAiStatus("analysing");
      const { getSemanticSuggestion } = await import("@/lib/fix-engine");
      const suggestion = await getSemanticSuggestion(description.trim(), category);
      await updateReportSuggestion(report.id, suggestion);

      router.push(`/report/${report.id}`);
    } catch (err) {
      console.error(err);
      setErrors({ submit: "Something went wrong. Please try again." });
      setSubmitting(false);
      setAiStatus("idle");
    }
  };

  if (!userId) return null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-14">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="mb-8 animate-fade-in">
            <h1 className="text-2xl font-semibold text-surface-100 mb-1">Report an Issue</h1>
            <p className="text-sm text-surface-500">Describe the problem and drop a pin on the map</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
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

            <div>
              <label className="label">Category</label>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      category === cat
                        ? "bg-accent-500/15 text-accent-400 border border-accent-500/30"
                        : "bg-surface-900 text-surface-400 border border-surface-700/50 hover:border-surface-600"
                    }`}
                  >
                    {cat === "Home" ? "🏠" : cat === "Car" ? "🚗" : "🏘️"} {cat}
                  </button>
                ))}
              </div>
            </div>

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

            <div>
              <label className="label">Photo (optional)</label>
              {imagePreview ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden border border-surface-700/50">
                  <img src={imagePreview} alt="Upload preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null); }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center text-xs hover:bg-black/80 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="block w-full p-8 border-2 border-dashed border-surface-700/50 rounded-xl cursor-pointer hover:border-accent-500/30 transition-colors text-center">
                  <span className="text-2xl block mb-2">📷</span>
                  <span className="text-sm text-surface-500">Click to upload a photo</span>
                  <span className="text-xs text-surface-600 block mt-1">Any image up to 20MB — compressed automatically</span>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
              {errors.image && <p className="text-xs text-red-400 mt-1">{errors.image}</p>}
            </div>

            <div>
              <label className="label">Location</label>
              <LocationPicker position={position} onChange={setPosition} />
              {errors.location && <p className="text-xs text-red-400 mt-1">{errors.location}</p>}
            </div>

            {errors.submit && <p className="text-sm text-red-400 text-center">{errors.submit}</p>}

            <button type="submit" disabled={submitting} className="btn-primary w-full text-center">
              {aiStatus === "analysing"
                ? "🤖 Analysing issue..."
                : submitting
                ? "Submitting..."
                : "📝 Submit Report"}
            </button>
          </form>
        </div>
      </main>
    </>
  );
}
