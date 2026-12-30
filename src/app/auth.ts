import { isAdminLogin } from "@/features/AdminLogin/server/utils/isAdminLogin"
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"

export const { auth, handlers, signIn, signOut } = NextAuth({
  pages: { signIn: "/admin-login" },
  providers: [
    Credentials({
      credentials: { name: {}, password: { type: "password" } },
      authorize: (credentials) =>
        isAdminLogin(credentials)
          ? { id: "admin", name: process.env.ADMIN_NAME }
          : null,
    }),
  ],
})
