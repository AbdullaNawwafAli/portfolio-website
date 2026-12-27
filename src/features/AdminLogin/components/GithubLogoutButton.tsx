"use client"
import { Button } from "@/ui/shadcn/button"
import { logout } from "@/features/AdminLogin/server/actions/auth"

const GithubLogoutButton = () => {
  return (
    <Button
      variant="ghost"
      className="-mx-1 self-start px-1 md:-mx-2 md:px-2 text-base font-normal"
      onClick={() => logout()}
    >
      Logout
    </Button>
  )
}

export default GithubLogoutButton
