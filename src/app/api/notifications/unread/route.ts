import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { notificationsFor } from "@/lib/store";

export const dynamic = "force-dynamic";

// Unread count for the signed-in user, polled by the notification bell.
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ count: 0 }, { status: 401 });
  const count = notificationsFor(user.id).filter((n) => !n.read).length;
  return NextResponse.json({ count }, { headers: { "Cache-Control": "no-store" } });
}
