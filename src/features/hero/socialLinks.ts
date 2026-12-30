import GithubIcon from "@/ui/icons/GithubIcon"
import InstagramIcon from "@/ui/icons/InstagramIcon"
import LinkedinIcon from "@/ui/icons/LinkedinIcon"

/** The Bio's links to other sites, in the order they are shown */
export const socialLinks = [
  { field: "githubUrl", name: "GitHub", Icon: GithubIcon },
  { field: "linkedInUrl", name: "LinkedIn", Icon: LinkedinIcon },
  { field: "instagramUrl", name: "Instagram", Icon: InstagramIcon },
] as const
