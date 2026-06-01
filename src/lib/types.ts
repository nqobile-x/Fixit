export type Category = "Home" | "Car" | "Neighborhood/Public";
export type Status = "Open" | "Fixed";
export type Confidence = "high" | "medium" | "low";

export interface AISuggestion {
  steps: string[];
  professionalNeeded: boolean;
  costRange: string;
  confidence: Confidence;
}

export interface Report {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: Category;
  lat: number;
  lng: number;
  image_path: string | null;
  status: Status;
  ai_suggestion: AISuggestion | null;
  created_at: string;
  profiles?: { display_name: string; avatar_url: string | null };
}

export interface Fix {
  id: string;
  report_id: string;
  user_id: string;
  note: string;
  fixed_at: string;
  profiles?: { display_name: string };
}

export interface FixOffer {
  id: string;
  report_id: string;
  user_id: string;
  message: string;
  estimated_cost: string | null;
  created_at: string;
  profiles?: { display_name: string };
}

export interface UserProfile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
}
