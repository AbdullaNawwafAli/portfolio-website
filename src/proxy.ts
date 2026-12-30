import { auth } from "@/features/auth/config"
import { NextResponse } from "next/server"

/** Sends anyone who isn't signed in from the pages for the Admin to the login page. */
export default auth((req) => {
  const isLoggedIn = !!req.auth

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/admin-login", req.url))
  }
})

export const config = {
  matcher: ["/projects/new", "/projects/:projectId/edit"],
}
