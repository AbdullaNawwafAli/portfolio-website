import { GithubIcon, InstagramIcon, LinkedinIcon } from "@/ui/icons/SocialIcons"

/** The Bio's links to other sites, in the order they are shown */
export const socialLinks = [
  { field: "githubUrl", name: "GitHub", Icon: GithubIcon },
  { field: "linkedInUrl", name: "LinkedIn", Icon: LinkedinIcon },
  { field: "instagramUrl", name: "Instagram", Icon: InstagramIcon },
] as const
