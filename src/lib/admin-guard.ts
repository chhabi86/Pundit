import { NextResponse } from "next/server";
import { getAdminAccess, requestIsSameOrigin } from "./admin-auth";

export async function requireAdminPage(): Promise<boolean> {
  const access = await getAdminAccess();
  return access.ok;
}

export async function requireAdminRequest(request: Request, mutate = false) {
  if (mutate && !requestIsSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const access = await getAdminAccess(request.headers);
  if (!access.ok) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }
  return null;
}
