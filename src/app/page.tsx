"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import ReportCard from "@/components/ReportCard";
import { getReports, getImageSignedUrl } from "@/lib/db";
import { createClient } from "@/lib/supabase";
import type { Report } from "@/lib/types";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-surface-950 flex items-center justify-center text-surface-500 text-sm">
      Loading community map...
    </div>
  ),
});

export default function HomePage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState<"map" | "list">("map");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => setIsLoggedIn(!!user));

    getReports().then(async (data) => {
      setReports(data);
      const urls: Record<string, string> = {};
      await Promise.all(
        data
          .filter((r) => r.image_path)
          .map(async (r) => {
            const url = await getImageSignedUrl(r.image_path!);
            if (url) urls[r.id] = url;
          })
      );
      setSignedUrls(urls);
    });
  }, []);

  // Realtime subscription
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("reports-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "reports" },
        (payload) => setReports((prev) => [payload.new as Report, ...prev])
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "reports" },
        (payload) =>
          setReports((prev) =>
            prev.map((r) => (r.id === payload.new.id ? (payload.new as Report) : r))
          )
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "reports" },
        (payload) => setReports((prev) => prev.filter((r) => r.id !== payload.old.id))
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const openCount = reports.filter((r) => r.status === "Open").length;
  const fixedCount = reports.filter((r) => r.status === "Fixed").length;

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-14">
        <div className="relative h-[60vh] min-h-[400px]">
          <MapView reports={reports} onReportClick={(id) => router.push(`/report/${id}`)} />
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
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[500]">
            <button
              onClick={() => isLoggedIn ? router.push("/report/new") : router.push("/login")}
              className="btn-primary shadow-lg shadow-accent-500/20 flex items-center gap-2"
            >
              <span>📝</span> Report an Issue
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-surface-100">Recent Reports</h2>
            <div className="flex bg-surface-900 rounded-lg border border-surface-700/50 p-0.5">
              {(["map", "list"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    view === v ? "bg-accent-500/15 text-accent-400" : "text-surface-500 hover:text-surface-300"
                  }`}
                >
                  {v === "map" ? "🗺️ Map" : "📋 List"}
                </button>
              ))}
            </div>
          </div>

          {reports.length === 0 ? (
            <div className="card text-center py-12">
              <span className="text-4xl block mb-3">🔧</span>
              <h3 className="text-surface-200 font-medium mb-1">No reports yet</h3>
              <p className="text-sm text-surface-500 mb-4">Be the first to report something that needs fixing</p>
              <button
                onClick={() => isLoggedIn ? router.push("/report/new") : router.push("/login")}
                className="btn-primary"
              >
                📝 Create First Report
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report, i) => (
                <div key={report.id} className="animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                  <ReportCard report={report} signedImageUrl={signedUrls[report.id]} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
