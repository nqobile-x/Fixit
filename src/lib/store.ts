/**
 * LocalStorage data layer for FixIt Local
 * Provides CRUD operations for reports, fixes, and user sessions.
 * All data persists in the browser's LocalStorage.
 */

import { Report, Fix, FixOffer, UserSession, Status } from "./types";
import { v4 as uuidv4 } from "uuid";

const KEYS = {
    REPORTS: "fixit_reports",
    FIXES: "fixit_fixes",
    OFFERS: "fixit_offers",
    SESSION: "fixit_session",
} as const;

/** Helper to safely parse JSON from LocalStorage */
function getItem<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

/** Helper to save JSON to LocalStorage */
function setItem<T>(key: string, value: T): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(value));
}

// ─── Session ────────────────────────────────────────────────

/** Get the current user session */
export function getSession(): UserSession | null {
    return getItem<UserSession | null>(KEYS.SESSION, null);
}

/** Login with a username (local-only, no password) */
export function login(username: string): UserSession {
    const session: UserSession = {
        username: username.trim(),
        createdAt: new Date().toISOString(),
    };
    setItem(KEYS.SESSION, session);
    return session;
}

/** Logout — clears session */
export function logout(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(KEYS.SESSION);
}

// ─── Reports ────────────────────────────────────────────────

/** Get all reports */
export function getReports(): Report[] {
    return getItem<Report[]>(KEYS.REPORTS, []);
}

/** Get a single report by ID */
export function getReport(id: string): Report | undefined {
    return getReports().find((r) => r.id === id);
}

/** Get reports by user */
export function getReportsByUser(username: string): Report[] {
    return getReports().filter((r) => r.userId === username);
}

/** Create a new report */
export function createReport(
    data: Omit<Report, "id" | "status" | "aiSuggestion" | "createdAt">
): Report {
    const report: Report = {
        ...data,
        id: uuidv4(),
        status: "Open",
        aiSuggestion: null,
        createdAt: new Date().toISOString(),
    };
    const reports = getReports();
    reports.unshift(report);
    setItem(KEYS.REPORTS, reports);
    return report;
}

/** Update a report's AI suggestion */
export function updateReportSuggestion(
    id: string,
    suggestion: Report["aiSuggestion"]
): void {
    const reports = getReports();
    const idx = reports.findIndex((r) => r.id === id);
    if (idx !== -1) {
        reports[idx].aiSuggestion = suggestion;
        setItem(KEYS.REPORTS, reports);
    }
}

/** Update a report's status */
export function updateReportStatus(id: string, status: Status): void {
    const reports = getReports();
    const idx = reports.findIndex((r) => r.id === id);
    if (idx !== -1) {
        reports[idx].status = status;
        setItem(KEYS.REPORTS, reports);
    }
}

// ─── Fixes ──────────────────────────────────────────────────

/** Get all fixes */
export function getFixes(): Fix[] {
    return getItem<Fix[]>(KEYS.FIXES, []);
}

/** Get fixes for a specific report */
export function getFixesForReport(reportId: string): Fix[] {
    return getFixes().filter((f) => f.reportId === reportId);
}

/** Get fixes by user */
export function getFixesByUser(username: string): Fix[] {
    return getFixes().filter((f) => f.userId === username);
}

/** Create a fix and mark the report as Fixed */
export function createFix(
    data: Omit<Fix, "id" | "fixedAt">
): Fix {
    const fix: Fix = {
        ...data,
        id: uuidv4(),
        fixedAt: new Date().toISOString(),
    };
    const fixes = getFixes();
    fixes.unshift(fix);
    setItem(KEYS.FIXES, fixes);

    // Also update the report status
    updateReportStatus(data.reportId, "Fixed");
    return fix;
}

// ─── Fix Offers ─────────────────────────────────────────────

/** Get all fix offers */
export function getOffers(): FixOffer[] {
    return getItem<FixOffer[]>(KEYS.OFFERS, []);
}

/** Get offers for a specific report */
export function getOffersForReport(reportId: string): FixOffer[] {
    return getOffers().filter((o) => o.reportId === reportId);
}

/** Get offers by user */
export function getOffersByUser(username: string): FixOffer[] {
    return getOffers().filter((o) => o.userId === username);
}

/** Create a fix offer */
export function createOffer(
    data: Omit<FixOffer, "id" | "createdAt">
): FixOffer {
    const offer: FixOffer = {
        ...data,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
    };
    const offers = getOffers();
    offers.unshift(offer);
    setItem(KEYS.OFFERS, offers);
    return offer;
}
