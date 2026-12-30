import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin-auth";
import { sql } from "@/lib/db";
import { moderationAuthorized } from "@/lib/moderation";
import { getProviderSession } from "@/lib/provider";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await sql<{ listing_id: string; mime: string; bytes_base64: string; status: string }>(
    "select listing_id, mime, bytes_base64, status from provider_images where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (row.status !== "approved") {
    const session = await getProviderSession(request);
    const admin = await getAdminAccess(request.headers);
    if (!admin.ok && !(await moderationAuthorized(request)) && session?.listing.id !== row.listing_id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  }
  return new NextResponse(Buffer.from(row.bytes_base64, "base64"), {
    headers: { "content-type": row.mime, "cache-control": "private, max-age: 300" },
  });
}
