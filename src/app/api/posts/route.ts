import { NextRequest, NextResponse } from "next/server";
import { createPost, listPosts } from "@/lib/db";
import { CONTENT_TYPES, PLATFORMS, PostInput } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const platform = searchParams.get("platform") ?? undefined;
  const riskLevel = searchParams.get("riskLevel") ?? undefined;

  const posts = listPosts({ platform, riskLevel });
  return NextResponse.json({ posts });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (typeof body.body !== "string" || body.body.trim().length === 0) {
    return NextResponse.json(
      { error: "本文(body)は必須です。" },
      { status: 400 }
    );
  }
  if (!PLATFORMS.includes(body.platform)) {
    return NextResponse.json(
      { error: "platformが不正です。" },
      { status: 400 }
    );
  }
  if (!CONTENT_TYPES.includes(body.contentType)) {
    return NextResponse.json(
      { error: "contentTypeが不正です。" },
      { status: 400 }
    );
  }

  const input: PostInput = {
    platform: body.platform,
    contentType: body.contentType,
    author: body.author || undefined,
    url: body.url || undefined,
    title: body.title || undefined,
    body: body.body,
    postedAt: body.postedAt || undefined,
    notes: body.notes || undefined,
  };

  const post = createPost(input);
  return NextResponse.json({ post }, { status: 201 });
}
