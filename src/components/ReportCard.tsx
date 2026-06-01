"use client";

import Link from "next/link";
import { Report } from "@/lib/types";

interface ReportCardProps {
  report: Report;
  signedImageUrl?: string | null;
}

export default function ReportCard({ report, signedImageUrl }: ReportCardProps) {
  const isFixed = report.status === "Fixed";
  const timeAgo = getTimeAgo(report.created_at);
  const displayName = report.profiles?.display_name ?? "unknown";

  return (
    <Link href={`/report/${report.id}`}>
      <div className="card group cursor-pointer">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-surface-800">
            {signedImageUrl ? (
              <img
                src={signedImageUrl}
                alt={report.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl">
                {report.category === "Home" ? "🏠" : report.category === "Car" ? "🚗" : "🏘️"}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-surface-100 truncate group-hover:text-accent-400 transition-colors">
                {report.title}
              </h3>
              <span className={isFixed ? "badge-fixed" : "badge-open"}>
                {isFixed ? "✓ Fixed" : "● Open"}
              </span>
            </div>
            <p className="text-xs text-surface-500 mb-1.5">
              {report.category} • {timeAgo} • {displayName}
            </p>
            <p className="text-sm text-surface-400 line-clamp-2">{report.description}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

function getTimeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString();
}
