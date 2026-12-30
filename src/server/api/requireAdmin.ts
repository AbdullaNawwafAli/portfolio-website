import { isAdmin } from "@/features/auth/isAdmin"
import { NextResponse } from "next/server"

/**
 * Guards API writes. Returns a 401 response to send back, or null when the
 * request comes from the signed-in admin.
 */
export async function requireAdmin() {
  if (await isAdmin()) return null

  return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
}
