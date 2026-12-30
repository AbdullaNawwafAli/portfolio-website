import { redirect } from "next/navigation"
import { auth } from "./config"

/**
 * Whether the request comes from the signed-in Admin. Only for the server: what
 * it returns may be passed to components to decide what they show, but anything
 * that changes content has to ask again.
 */
export async function isAdmin() {
  const session = await auth()
  return !!session?.user
}

/** Guards a page that is only for the Admin, by sending others to the login. */
export async function requireAdminPage() {
  if (!(await isAdmin())) redirect("/admin-login")
}
