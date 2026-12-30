import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPeerDetailForViewer, incrementProfileViews } from "@/lib/queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const peer = await getPeerDetailForViewer(user, id);
  if (!peer) {
    return NextResponse.json({ error: "Student profile not found." }, { status: 404 });
  }

  if (peer.id !== user.id) {
    await incrementProfileViews(peer.id, user.id);
  }

  return NextResponse.json({ peer });
}
