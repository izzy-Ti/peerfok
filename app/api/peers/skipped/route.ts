import { NextResponse } from "next/server";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { query } from "@/lib/db";

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await query(
    `DELETE FROM skipped_profiles WHERE user_id = $1`,
    [user.id],
  );

  return NextResponse.json({ ok: true, cleared: result.rowCount ?? 0 });
}
