import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [GitHub],
  callbacks: {
    // Only the GitHub account named in ALLOWED_GITHUB_USERNAME may sign in
    async signIn({ profile }) {
      const allowedGitHubUsername = process.env.ALLOWED_GITHUB_USERNAME
      if (!allowedGitHubUsername) return false

      return profile?.login?.toString() === allowedGitHubUsername
    },
  },
})
