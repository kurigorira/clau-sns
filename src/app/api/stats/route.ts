import { NextResponse } from "next/server";
import { listPosts } from "@/lib/db";
import { PLATFORMS } from "@/lib/types";

export async function GET() {
  const posts = listPosts();

  const byPlatform = PLATFORMS.map((platform) => {
    const platformPosts = posts.filter((p) => p.platform === platform);
    const highRisk = platformPosts.filter((p) => p.riskLevel === "high").length;
    return {
      platform,
      count: platformPosts.length,
      highRisk,
      avgScore:
        platformPosts.length === 0
          ? 0
          : Math.round(
              platformPosts.reduce((sum, p) => sum + p.overallScore, 0) /
                platformPosts.length
            ),
    };
  });

  const byHour = Array.from({ length: 24 }, (_, hour) => {
    const hourPosts = posts.filter((p) => {
      const source = p.postedAt ?? p.createdAt;
      return new Date(source).getHours() === hour;
    });
    return {
      hour,
      count: hourPosts.length,
      highRisk: hourPosts.filter((p) => p.riskLevel === "high").length,
    };
  });

  const riskCounts = {
    low: posts.filter((p) => p.riskLevel === "low").length,
    medium: posts.filter((p) => p.riskLevel === "medium").length,
    high: posts.filter((p) => p.riskLevel === "high").length,
  };

  const categoryTotals = {
    scam: posts.reduce((sum, p) => sum + p.scamScore, 0),
    clickbait: posts.reduce((sum, p) => sum + p.clickbaitScore, 0),
    spam: posts.reduce((sum, p) => sum + p.spamScore, 0),
  };

  return NextResponse.json({
    total: posts.length,
    byPlatform,
    byHour,
    riskCounts,
    categoryTotals,
  });
}
