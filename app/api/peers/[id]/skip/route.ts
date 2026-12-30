import { NextResponse } from "next/server";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { query } from "@/lib/db";

const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!UUID_RE.test(id) || id === user.id) {
    return NextResponse.json({ error: "Invalid profile ID." }, { status: 400 });
  }

  const target = await query<{ id: string }>(
    `SELECT id FROM users WHERE id = $1 AND profile_completed = TRUE LIMIT 1`,
    [id],
  );
  if (target.rows.length === 0) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  await query(
    `INSERT INTO skipped_profiles (user_id, target_user_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, target_user_id) DO NOTHING`,
    [user.id, id],
  );
  return NextResponse.json({ ok: true, skipped: true });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Invalid profile ID." }, { status: 400 });
  }

  await query(
    `DELETE FROM skipped_profiles WHERE user_id = $1 AND target_user_id = $2`,
    [user.id, id],
  );
  return NextResponse.json({ ok: true, skipped: false });
}
