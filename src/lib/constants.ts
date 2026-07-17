import { ContentType, Platform } from "./types";

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  line: "LINE",
  x: "X",
  youtube: "YouTube",
  messenger: "Messenger",
};

export const PLATFORM_COLORS: Record<Platform, string> = {
  instagram: "#E1306C",
  facebook: "#1877F2",
  line: "#06C755",
  x: "#111111",
  youtube: "#FF0000",
  messenger: "#8B5CF6",
};

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  post: "投稿",
  short_video: "ショート動画",
  story: "ストーリー",
  message: "メッセージ",
  ad: "広告",
};

export const RISK_LEVEL_LABELS: Record<"low" | "medium" | "high", string> = {
  low: "低",
  medium: "中",
  high: "高",
};

export const RISK_LEVEL_COLORS: Record<"low" | "medium" | "high", string> = {
  low: "#16A34A",
  medium: "#D97706",
  high: "#DC2626",
};

export const CATEGORY_LABELS: Record<"scam" | "clickbait" | "spam", string> = {
  scam: "詐欺/フィッシング疑い",
  clickbait: "扇動的・釣り",
  spam: "スパム/ボット的",
};
