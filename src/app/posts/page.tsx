"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PLATFORM_LABELS, CONTENT_TYPE_LABELS } from "@/lib/constants";
import { Platform, PLATFORMS, Post } from "@/lib/types";
import RiskBadge from "@/components/RiskBadge";

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState<Platform | "all">("all");
  const [riskFilter, setRiskFilter] = useState<"all" | "low" | "medium" | "high">(
    "all"
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      const params = new URLSearchParams();
      if (platformFilter !== "all") params.set("platform", platformFilter);
      if (riskFilter !== "all") params.set("riskLevel", riskFilter);
      const res = await fetch(`/api/posts?${params.toString()}`);
      const data = await res.json();
      setPosts(data.posts);
      setLoading(false);
    }
    load();
  }, [platformFilter, riskFilter]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">投稿一覧</h1>
        <Link
          href="/posts/new"
          className="rounded-md bg-black text-white dark:bg-white dark:text-black px-3 py-1.5 text-sm"
        >
          + 投稿を登録
        </Link>
      </div>

      <div className="flex gap-3 mb-4 text-sm">
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value as Platform | "all")}
          className="rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2 py-1"
        >
          <option value="all">全プラットフォーム</option>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {PLATFORM_LABELS[p]}
            </option>
          ))}
        </select>

        <select
          value={riskFilter}
          onChange={(e) =>
            setRiskFilter(e.target.value as "all" | "low" | "medium" | "high")
          }
          className="rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2 py-1"
        >
          <option value="all">全リスク</option>
          <option value="high">高リスクのみ</option>
          <option value="medium">中リスクのみ</option>
          <option value="low">低リスクのみ</option>
        </select>
      </div>

      {loading ? (
        <p className="text-sm opacity-70">読み込み中...</p>
      ) : posts.length === 0 ? (
        <p className="text-sm opacity-70">該当する投稿がありません。</p>
      ) : (
        <ul className="space-y-2">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                href={`/posts/${post.id}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-black/10 dark:border-white/10 p-3 hover:bg-black/5 dark:hover:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="text-xs opacity-60">
                    {PLATFORM_LABELS[post.platform]} ・{" "}
                    {CONTENT_TYPE_LABELS[post.contentType]} ・{" "}
                    {new Date(post.createdAt).toLocaleString("ja-JP")}
                  </p>
                  <p className="truncate text-sm">{post.title || post.body}</p>
                </div>
                <RiskBadge level={post.riskLevel} score={post.overallScore} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
