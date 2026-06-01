import { createClient } from "./supabase";
import type { Report, Fix, FixOffer, AISuggestion, Status } from "./types";

// ─── Reports ────────────────────────────────────────────────

export async function getReports(): Promise<Report[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reports")
    .select("*, profiles(display_name, avatar_url)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Report[];
}

export async function getReport(id: string): Promise<Report | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reports")
    .select("*, profiles(display_name, avatar_url)")
    .eq("id", id)
    .single();
  if (error) return null;
  return data as Report;
}

export async function getReportsByUser(userId: string): Promise<Report[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reports")
    .select("*, profiles(display_name, avatar_url)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Report[];
}

export async function createReport(data: {
  userId: string;
  title: string;
  description: string;
  category: Report["category"];
  lat: number;
  lng: number;
  image_path: string | null;
}): Promise<Report> {
  const supabase = createClient();
  const { data: report, error } = await supabase
    .from("reports")
    .insert({
      user_id: data.userId,
      title: data.title,
      description: data.description,
      category: data.category,
      lat: data.lat,
      lng: data.lng,
      image_path: data.image_path,
    })
    .select()
    .single();
  if (error) throw error;
  return report as Report;
}

export async function updateReportStatus(id: string, status: Status): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("reports")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
}

export async function updateReportSuggestion(
  id: string,
  suggestion: AISuggestion
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("reports")
    .update({ ai_suggestion: suggestion })
    .eq("id", id);
  if (error) throw error;
}

// ─── Fixes ──────────────────────────────────────────────────

export async function getFixesForReport(reportId: string): Promise<Fix[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("fixes")
    .select("*, profiles(display_name)")
    .eq("report_id", reportId)
    .order("fixed_at", { ascending: false });
  if (error) throw error;
  return data as Fix[];
}

export async function getFixesByUser(userId: string): Promise<Fix[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("fixes")
    .select("*, profiles(display_name)")
    .eq("user_id", userId)
    .order("fixed_at", { ascending: false });
  if (error) throw error;
  return data as Fix[];
}

export async function createFix(data: {
  reportId: string;
  userId: string;
  note: string;
}): Promise<Fix> {
  const supabase = createClient();
  const { data: fix, error } = await supabase
    .from("fixes")
    .insert({ report_id: data.reportId, user_id: data.userId, note: data.note })
    .select()
    .single();
  if (error) throw error;
  await updateReportStatus(data.reportId, "Fixed");
  return fix as Fix;
}

// ─── Fix Offers ─────────────────────────────────────────────

export async function getOffersForReport(reportId: string): Promise<FixOffer[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("fix_offers")
    .select("*, profiles(display_name)")
    .eq("report_id", reportId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as FixOffer[];
}

export async function getOffersByUser(userId: string): Promise<FixOffer[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("fix_offers")
    .select("*, profiles(display_name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as FixOffer[];
}

export async function createOffer(data: {
  reportId: string;
  userId: string;
  message: string;
  estimatedCost: string;
}): Promise<FixOffer> {
  const supabase = createClient();
  const { data: offer, error } = await supabase
    .from("fix_offers")
    .insert({
      report_id: data.reportId,
      user_id: data.userId,
      message: data.message,
      estimated_cost: data.estimatedCost,
    })
    .select()
    .single();
  if (error) throw error;
  return offer as FixOffer;
}

// ─── Image Storage ───────────────────────────────────────────

export async function uploadReportImage(
  userId: string,
  reportId: string,
  blob: Blob
): Promise<string> {
  const supabase = createClient();
  const path = `${userId}/${reportId}.webp`;
  const { error } = await supabase.storage
    .from("report-images")
    .upload(path, blob, { contentType: "image/webp", upsert: true });
  if (error) throw error;
  return path;
}

export async function getImageSignedUrl(path: string): Promise<string | null> {
  if (!path) return null;
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from("report-images")
    .createSignedUrl(path, 3600);
  if (error) return null;
  return data.signedUrl;
}
