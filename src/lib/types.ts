export const PLATFORMS = [
  "instagram",
  "facebook",
  "line",
  "x",
  "youtube",
  "messenger",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const CONTENT_TYPES = [
  "post",
  "short_video",
  "story",
  "message",
  "ad",
] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];

export const RISK_CATEGORIES = ["scam", "clickbait", "spam"] as const;
export type RiskCategory = (typeof RISK_CATEGORIES)[number];

export interface MatchedRule {
  id: string;
  category: RiskCategory;
  label: string;
  description: string;
  weight: number;
}

export interface AnalysisResult {
  overallScore: number;
  level: "low" | "medium" | "high";
  categoryScores: Record<RiskCategory, number>;
  matchedRules: MatchedRule[];
}

export interface Post {
  id: number;
  platform: Platform;
  contentType: ContentType;
  author: string | null;
  url: string | null;
  title: string | null;
  body: string;
  postedAt: string | null;
  notes: string | null;
  createdAt: string;
  overallScore: number;
  riskLevel: "low" | "medium" | "high";
  scamScore: number;
  clickbaitScore: number;
  spamScore: number;
  matchedRules: MatchedRule[];
}

export interface PostInput {
  platform: Platform;
  contentType: ContentType;
  author?: string;
  url?: string;
  title?: string;
  body: string;
  postedAt?: string;
  notes?: string;
}
