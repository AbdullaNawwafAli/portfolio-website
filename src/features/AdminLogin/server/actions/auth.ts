"use server"

import { signIn, signOut } from "@/app/auth"
import { AuthError } from "next-auth"
import type { LoginData } from "../../schemas/loginSchema"

/** Goes to the admin home, or returns the message to show when the login is refused */
export const login = async ({ name, password }: LoginData) => {
  try {
    await signIn("credentials", { name, password, redirectTo: "/admin-home" })
  } catch (error) {
    // The redirect of a successful login is thrown too, and has to pass through
    if (!(error instanceof AuthError)) throw error
    return error.type === "CredentialsSignin"
      ? "Wrong name or password."
      : "Couldn't log in. Please try again."
  }
}

export const logout = async () => {
  await signOut({ redirectTo: "/" })
}
