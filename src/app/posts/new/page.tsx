"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CONTENT_TYPE_LABELS,
  PLATFORM_LABELS,
} from "@/lib/constants";
import { CONTENT_TYPES, PLATFORMS } from "@/lib/types";

export default function NewPostPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      platform: form.get("platform"),
      contentType: form.get("contentType"),
      author: form.get("author"),
      url: form.get("url"),
      title: form.get("title"),
      body: form.get("body"),
      postedAt: form.get("postedAt"),
      notes: form.get("notes"),
    };

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "登録に失敗しました。");
      return;
    }

    const { post } = await res.json();
    router.push(`/posts/${post.id}`);
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-lg font-semibold mb-1">投稿を登録</h1>
      <p className="text-sm opacity-70 mb-6">
        気になった投稿・ショート動画の内容をコピペして登録すると、詐欺/釣り/スパムの観点で自動的にスコアリングされます。
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="プラットフォーム" required>
            <select
              name="platform"
              required
              defaultValue="instagram"
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {PLATFORM_LABELS[p]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="種類" required>
            <select
              name="contentType"
              required
              defaultValue="post"
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
            >
              {CONTENT_TYPES.map((c) => (
                <option key={c} value={c}>
                  {CONTENT_TYPE_LABELS[c]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="投稿者・アカウント名">
          <input
            name="author"
            type="text"
            placeholder="例: @example_account"
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          />
        </Field>

        <Field label="URL">
          <input
            name="url"
            type="url"
            placeholder="https://..."
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          />
        </Field>

        <Field label="タイトル・見出し">
          <input
            name="title"
            type="text"
            placeholder="動画タイトルなど(あれば)"
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          />
        </Field>

        <Field label="本文・字幕・説明文" required>
          <textarea
            name="body"
            required
            rows={6}
            placeholder="投稿の本文やキャプション、動画のテロップ内容などをそのまま貼り付けてください。"
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          />
        </Field>

        <Field label="投稿された日時(わかれば)">
          <input
            name="postedAt"
            type="datetime-local"
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          />
        </Field>

        <Field label="メモ">
          <textarea
            name="notes"
            rows={2}
            placeholder="気になった点など"
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
          />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-black text-white dark:bg-white dark:text-black px-4 py-2 text-sm disabled:opacity-50"
        >
          {submitting ? "分析中..." : "登録して分析する"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium opacity-80 mb-1">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
    </label>
  );
}
