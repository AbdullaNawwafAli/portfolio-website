import { createHash, timingSafeEqual } from "node:crypto"
import { loginSchema } from "./login/schemas"

/** Gives values of any length the same length, which timingSafeEqual needs. */
const hash = (value: string) => createHash("sha256").update(value).digest()

/** Compares in constant time, so that the response time gives nothing away */
const isSame = (a: string, b: string) => timingSafeEqual(hash(a), hash(b))

/**
 * Whether the login matches ADMIN_NAME and ADMIN_PASSWORD. Nobody can sign in while
 * either of them is unset.
 */
export const isAdminLogin = (credentials: unknown) => {
  const adminName = process.env.ADMIN_NAME
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminName || !adminPassword) return false

  const login = loginSchema.safeParse(credentials)
  if (!login.success) return false

  const isNameRight = isSame(login.data.name, adminName)
  const isPasswordRight = isSame(login.data.password, adminPassword)
  return isNameRight && isPasswordRight
}
