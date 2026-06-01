"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ReportCard from "@/components/ReportCard";
import { getReportsByUser, getFixesByUser, getOffersByUser, getReport, getImageSignedUrl } from "@/lib/db";
import { createClient } from "@/lib/supabase";
import type { Report, Fix, FixOffer, UserProfile } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [myReports, setMyReports] = useState<Report[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [myFixes, setMyFixes] = useState<(Fix & { report?: Report })[]>([]);
  const [myOffers, setMyOffers] = useState<(FixOffer & { report?: Report })[]>([]);
  const [tab, setTab] = useState<"reports" | "fixes" | "offers">("reports");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.push("/login"); return; }

      const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      setProfile(p as UserProfile);

      const reports = await getReportsByUser(user.id);
      setMyReports(reports);

      const urls: Record<string, string> = {};
      await Promise.all(
        reports.filter((r) => r.image_path).map(async (r) => {
          const url = await getImageSignedUrl(r.image_path!);
          if (url) urls[r.id] = url;
        })
      );
      setSignedUrls(urls);

      const fixes = await getFixesByUser(user.id);
      const fixesWithReports = await Promise.all(
        fixes.map(async (fix) => ({ ...fix, report: (await getReport(fix.report_id)) ?? undefined }))
      );
      setMyFixes(fixesWithReports);

      const offers = await getOffersByUser(user.id);
      const offersWithReports = await Promise.all(
        offers.map(async (offer) => ({ ...offer, report: (await getReport(offer.report_id)) ?? undefined }))
      );
      setMyOffers(offersWithReports);
    });
  }, [router]);

  if (!profile) return null;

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
          <div className="card mb-8 animate-fade-in">
            <div className="flex items-center gap-4">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.display_name} className="w-14 h-14 rounded-full border border-surface-700" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-accent-500/10 border border-accent-500/20 flex items-center justify-center text-xl">👤</div>
              )}
              <div>
                <h1 className="text-xl font-semibold text-surface-100">{profile.display_name}</h1>
                <p className="text-xs text-surface-500">Member since {new Date(profile.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex gap-4 mt-5 pt-5 border-t border-surface-700/50">
              {[
                { count: myReports.length, label: "Reported", color: "text-surface-100" },
                { count: myFixes.length, label: "Fixed", color: "text-accent-400" },
                { count: myOffers.length, label: "Offered", color: "text-blue-400" },
              ].map(({ count, label, color }, i) => (
                <div key={label} className="flex-1 flex items-center">
                  {i > 0 && <div className="w-px bg-surface-700/50 h-8 mr-4" />}
                  <div className="flex-1 text-center">
                    <p className={`text-2xl font-semibold font-mono ${color}`}>{count}</p>
                    <p className="text-xs text-surface-500">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex bg-surface-900 rounded-lg border border-surface-700/50 p-0.5 mb-6">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                  tab === t.key ? "bg-accent-500/15 text-accent-400" : "text-surface-500 hover:text-surface-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "reports" && (
            <div className="space-y-3">
              {myReports.length === 0 ? (
                <div className="card text-center py-8">
                  <span className="text-3xl block mb-2">📝</span>
                  <p className="text-surface-400 text-sm mb-3">No reports yet</p>
                  <button onClick={() => router.push("/report/new")} className="btn-primary">Create First Report</button>
                </div>
              ) : (
                myReports.map((r) => <ReportCard key={r.id} report={r} signedImageUrl={signedUrls[r.id]} />)
              )}
            </div>
          )}

          {tab === "fixes" && (
            <div className="space-y-3">
              {myFixes.length === 0 ? (
                <div className="card text-center py-8">
                  <span className="text-3xl block mb-2">🔧</span>
                  <p className="text-surface-400 text-sm">No fixes yet — check the map for open reports!</p>
                </div>
              ) : (
                myFixes.map((fix) => (
                  <div key={fix.id} className="card">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-accent-400">✅</span>
                      <span className="text-xs text-surface-500">{new Date(fix.fixed_at).toLocaleDateString()}</span>
                    </div>
                    {fix.report && (
                      <h3
                        className="font-medium text-surface-200 mb-1 cursor-pointer hover:text-accent-400 transition-colors"
                        onClick={() => router.push(`/report/${fix.report_id}`)}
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

          {tab === "offers" && (
            <div className="space-y-3">
              {myOffers.length === 0 ? (
                <div className="card text-center py-8">
                  <span className="text-3xl block mb-2">🛠️</span>
                  <p className="text-surface-400 text-sm">No offers yet — browse open reports and offer to help!</p>
                </div>
              ) : (
                myOffers.map((offer) => (
                  <div key={offer.id} className="card">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400">🛠️</span>
                        <span className="text-xs text-surface-500">{new Date(offer.created_at).toLocaleDateString()}</span>
                      </div>
                      {offer.estimated_cost && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-accent-500/10 text-accent-400">{offer.estimated_cost}</span>
                      )}
                    </div>
                    {offer.report && (
                      <h3
                        className="font-medium text-surface-200 mb-1 cursor-pointer hover:text-accent-400 transition-colors"
                        onClick={() => router.push(`/report/${offer.report_id}`)}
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
