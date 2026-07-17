"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CATEGORY_LABELS,
  PLATFORM_COLORS,
  PLATFORM_LABELS,
  RISK_LEVEL_COLORS,
} from "@/lib/constants";
import { Post } from "@/lib/types";
import RiskBadge from "@/components/RiskBadge";

interface StatsResponse {
  total: number;
  byPlatform: { platform: string; count: number; highRisk: number; avgScore: number }[];
  byHour: { hour: number; count: number; highRisk: number }[];
  riskCounts: { low: number; medium: number; high: number };
  categoryTotals: { scam: number; clickbait: number; spam: number };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [recentHighRisk, setRecentHighRisk] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [statsRes, postsRes] = await Promise.all([
        fetch("/api/stats"),
        fetch("/api/posts?riskLevel=high"),
      ]);
      const statsData = await statsRes.json();
      const postsData = await postsRes.json();
      setStats(statsData);
      setRecentHighRisk((postsData.posts as Post[]).slice(0, 5));
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return <p className="text-sm opacity-70">読み込み中...</p>;
  }

  if (!stats || stats.total === 0) {
    return (
      <div className="text-center py-20">
        <p className="mb-4 opacity-70">
          まだ投稿が登録されていません。気になった投稿を登録して分析を始めましょう。
        </p>
        <Link
          href="/posts/new"
          className="inline-block rounded-md bg-black text-white dark:bg-white dark:text-black px-4 py-2 text-sm"
        >
          最初の投稿を登録する
        </Link>
      </div>
    );
  }

  const platformChartData = stats.byPlatform
    .filter((p) => p.count > 0)
    .map((p) => ({
      name: PLATFORM_LABELS[p.platform as keyof typeof PLATFORM_LABELS],
      platform: p.platform,
      件数: p.count,
      高リスク件数: p.highRisk,
      平均スコア: p.avgScore,
    }));

  const hourChartData = stats.byHour.map((h) => ({
    hour: `${h.hour}時`,
    件数: h.count,
    高リスク件数: h.highRisk,
  }));

  const riskPieData = [
    { name: "低", value: stats.riskCounts.low, level: "low" },
    { name: "中", value: stats.riskCounts.medium, level: "medium" },
    { name: "高", value: stats.riskCounts.high, level: "high" },
  ].filter((d) => d.value > 0);

  const categoryEntries = Object.entries(stats.categoryTotals) as [
    keyof typeof CATEGORY_LABELS,
    number
  ][];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatTile label="総登録数" value={stats.total} />
        <StatTile
          label="高リスク件数"
          value={stats.riskCounts.high}
          accent={RISK_LEVEL_COLORS.high}
        />
        <StatTile
          label="中リスク件数"
          value={stats.riskCounts.medium}
          accent={RISK_LEVEL_COLORS.medium}
        />
        <StatTile
          label="低リスク件数"
          value={stats.riskCounts.low}
          accent={RISK_LEVEL_COLORS.low}
        />
      </div>

      <section>
        <h2 className="text-sm font-semibold mb-3 opacity-80">
          カテゴリ別 疑わしさの合計スコア
        </h2>
        <div className="flex gap-3 flex-wrap">
          {categoryEntries.map(([key, value]) => (
            <div
              key={key}
              className="flex-1 min-w-[160px] rounded-lg border border-black/10 dark:border-white/10 p-4"
            >
              <p className="text-xs opacity-70">{CATEGORY_LABELS[key]}</p>
              <p className="text-2xl font-semibold mt-1">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        <section>
          <h2 className="text-sm font-semibold mb-3 opacity-80">
            プラットフォーム別 件数・高リスク件数
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="件数" radius={[4, 4, 0, 0]}>
                  {platformChartData.map((d) => (
                    <Cell
                      key={d.platform}
                      fill={PLATFORM_COLORS[d.platform as keyof typeof PLATFORM_COLORS]}
                    />
                  ))}
                </Bar>
                <Bar dataKey="高リスク件数" fill={RISK_LEVEL_COLORS.high} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold mb-3 opacity-80">リスク分布</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskPieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {riskPieData.map((d) => (
                    <Cell
                      key={d.level}
                      fill={RISK_LEVEL_COLORS[d.level as keyof typeof RISK_LEVEL_COLORS]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section>
        <h2 className="text-sm font-semibold mb-3 opacity-80">
          時間帯別の流入傾向(登録時刻ベース)
        </h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourChartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="hour" fontSize={11} interval={1} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="件数" fill="#6366F1" radius={[3, 3, 0, 0]} />
              <Bar dataKey="高リスク件数" fill={RISK_LEVEL_COLORS.high} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {recentHighRisk.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold mb-3 opacity-80">
            直近の高リスク投稿
          </h2>
          <ul className="space-y-2">
            {recentHighRisk.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/posts/${post.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-black/10 dark:border-white/10 p-3 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <div className="min-w-0">
                    <p className="text-xs opacity-60">
                      {PLATFORM_LABELS[post.platform]} ・{" "}
                      {new Date(post.createdAt).toLocaleString("ja-JP")}
                    </p>
                    <p className="truncate text-sm">
                      {post.title || post.body}
                    </p>
                  </div>
                  <RiskBadge level={post.riskLevel} score={post.overallScore} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="rounded-lg border border-black/10 dark:border-white/10 p-4">
      <p className="text-xs opacity-70">{label}</p>
      <p
        className="text-3xl font-semibold mt-1"
        style={accent ? { color: accent } : undefined}
      >
        {value}
      </p>
    </div>
  );
}
