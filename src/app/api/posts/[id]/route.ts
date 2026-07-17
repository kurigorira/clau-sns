import { NextRequest, NextResponse } from "next/server";
import { deletePost, getPostById } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const post = getPostById(Number(id));
  if (!post) {
    return NextResponse.json({ error: "見つかりません。" }, { status: 404 });
  }
  return NextResponse.json({ post });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  deletePost(Number(id));
  return NextResponse.json({ ok: true });
}
