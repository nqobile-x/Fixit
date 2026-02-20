/**
 * TypeScript interfaces for FixIt Local
 * Defines core data models: Report, Fix, User session
 */

/** Categories for reported issues */
export type Category = "Home" | "Car" | "Neighborhood/Public";

/** Report status */
export type Status = "Open" | "Fixed";

/** Confidence level for AI fix suggestions */
export type Confidence = "high" | "medium" | "low";

/** A reported issue */
export interface Report {
    id: string;
    userId: string;
    title: string;
    description: string;
    category: Category;
    lat: number;
    lng: number;
    imageUrl: string | null;
    status: Status;
    aiSuggestion: AISuggestion | null;
    createdAt: string;
}

/** AI-generated fix suggestion */
export interface AISuggestion {
    steps: string[];
    professionalNeeded: boolean;
    costRange: string;
    confidence: Confidence;
}

/** A fix applied to a report */
export interface Fix {
    id: string;
    reportId: string;
    userId: string;
    note: string;
    fixedAt: string;
}

/** A volunteer offer to fix a report */
export interface FixOffer {
    id: string;
    reportId: string;
    userId: string;
    message: string;
    estimatedCost: string;
    createdAt: string;
}

/** Local user session */
export interface UserSession {
    username: string;
    createdAt: string;
}
