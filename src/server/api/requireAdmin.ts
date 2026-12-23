import { auth } from "@/app/auth"
import { NextResponse } from "next/server"

/**
 * Guards API writes. Returns a 401 response to send back, or null when the
 * request comes from the signed-in admin.
 */
export async function requireAdmin() {
  const session = await auth()
  if (session?.user) return null

  return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
}
