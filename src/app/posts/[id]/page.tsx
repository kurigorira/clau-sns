"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CATEGORY_LABELS,
  CONTENT_TYPE_LABELS,
  PLATFORM_LABELS,
} from "@/lib/constants";
import { Post, RiskCategory } from "@/lib/types";
import RiskBadge from "@/components/RiskBadge";

export default function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/posts/${id}`);
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setPost(data.post);
      setLoading(false);
    }
    load();
  }, [id]);

  async function handleDelete() {
    if (!confirm("この投稿を削除しますか?")) return;
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    router.push("/posts");
  }

  if (loading) return <p className="text-sm opacity-70">読み込み中...</p>;
  if (notFound || !post)
    return <p className="text-sm opacity-70">投稿が見つかりませんでした。</p>;

  const categoryScores: Record<RiskCategory, number> = {
    scam: post.scamScore,
    clickbait: post.clickbaitScore,
    spam: post.spamScore,
  };

  return (
    <div className="max-w-2xl">
      <Link href="/posts" className="text-sm opacity-70 hover:underline">
        ← 一覧に戻る
      </Link>

      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs opacity-60">
            {PLATFORM_LABELS[post.platform]} ・{" "}
            {CONTENT_TYPE_LABELS[post.contentType]}
            {post.author && ` ・ ${post.author}`}
          </p>
          {post.title && (
            <h1 className="text-lg font-semibold mt-1">{post.title}</h1>
          )}
        </div>
        <RiskBadge level={post.riskLevel} score={post.overallScore} />
      </div>

      <div className="mt-4 whitespace-pre-wrap rounded-lg border border-black/10 dark:border-white/10 p-4 text-sm">
        {post.body}
      </div>

      {post.url && (
        <p className="mt-2 text-xs">
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="opacity-70 hover:underline break-all"
          >
            {post.url}
          </a>
        </p>
      )}

      {post.notes && (
        <div className="mt-4">
          <h2 className="text-xs font-semibold opacity-70 mb-1">メモ</h2>
          <p className="text-sm whitespace-pre-wrap">{post.notes}</p>
        </div>
      )}

      <div className="mt-6">
        <h2 className="text-sm font-semibold mb-2">カテゴリ別スコア</h2>
        <div className="grid grid-cols-3 gap-3">
          {(Object.keys(categoryScores) as RiskCategory[]).map((cat) => (
            <div
              key={cat}
              className="rounded-lg border border-black/10 dark:border-white/10 p-3"
            >
              <p className="text-xs opacity-70">{CATEGORY_LABELS[cat]}</p>
              <p className="text-xl font-semibold mt-1">
                {categoryScores[cat]}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-semibold mb-2">
          検知されたパターン ({post.matchedRules.length}件)
        </h2>
        {post.matchedRules.length === 0 ? (
          <p className="text-sm opacity-70">
            怪しいパターンは検知されませんでした。
          </p>
        ) : (
          <ul className="space-y-2">
            {post.matchedRules.map((rule) => (
              <li
                key={rule.id}
                className="rounded-lg border border-black/10 dark:border-white/10 p-3"
              >
                <p className="text-sm font-medium">
                  {rule.label}{" "}
                  <span className="text-xs opacity-60">
                    ({CATEGORY_LABELS[rule.category]} / weight {rule.weight})
                  </span>
                </p>
                <p className="text-xs opacity-70 mt-1">{rule.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        onClick={handleDelete}
        className="mt-8 text-xs text-red-600 hover:underline"
      >
        この投稿を削除する
      </button>
    </div>
  );
}
