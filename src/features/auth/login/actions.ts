"use server"
import { signIn, signOut } from "@/features/auth/config"
import { AuthError } from "next-auth"
import type { LoginData } from "./schemas"

/**
 * Goes to the home page, or returns the message to show when the login is
 * refused. The redirect of a successful login is thrown too, so everything but
 * an AuthError has to pass through.
 */
export const login = async ({ name, password }: LoginData) => {
  try {
    await signIn("credentials", { name, password, redirectTo: "/" })
  } catch (error) {
    if (!(error instanceof AuthError)) throw error
    return error.type === "CredentialsSignin"
      ? "Wrong name or password."
      : "Couldn't log in. Please try again."
  }
}

/** Signs the Admin out and goes to the public home page. */
export const logout = async () => {
  await signOut({ redirectTo: "/" })
}
