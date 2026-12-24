"use client"
import { Button } from "@/ui/shadcn/button"
import { logout } from "@/features/AdminLogin/server/actions/auth"

const GithubLogoutButton = () => {
  return (
    <Button variant="ghost" className="book-logout" onClick={() => logout()}>
      Logout
    </Button>
  )
}

export default GithubLogoutButton
